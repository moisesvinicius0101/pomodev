import json
import re

from app.config import settings
from app.services.prompts import PROMPT_RESUMO, SISTEMA_MENTOR


class GeminiErro(Exception):
    """Qualquer falha ao falar com a IA (sem chave, limite, timeout, resposta vazia)."""


_client = None


def _cliente():
    global _client
    if not settings.GEMINI_API_KEY:
        raise GeminiErro("GEMINI_API_KEY não configurada")
    if _client is None:
        _client = genai.Client(
            api_key=settings.GEMINI_API_KEY,
            http_options=types.HttpOptions(timeout=30_000),  # 30 s
        )
    return _client


def _gerar(contents, config) -> str:
    try:
        resp = _cliente().models.generate_content(
            model=settings.GEMINI_MODEL, contents=contents, config=config
        )
        texto = (resp.text or "").strip()
    except GeminiErro:
        raise
    except Exception as e:  # 429, timeout, rede...
        raise GeminiErro(str(e)) from e
    if not texto:
        raise GeminiErro("resposta vazia")
    return texto


def responder(historico: list[tuple[str, str, str | None]], pergunta: str, modo: str) -> str:
    """historico: [(de, texto, modo)] do chat de hoje, em ordem."""
    contents = []
    for de, texto, m in historico:
        if de == "eu":
            contents.append(types.Content(role="user", parts=[types.Part(text=f"[MODO: {m or 'dica'}]\n{texto}")]))
        else:
            contents.append(types.Content(role="model", parts=[types.Part(text=texto)]))
    contents.append(types.Content(role="user", parts=[types.Part(text=f"[MODO: {modo}]\n{pergunta}")]))
    config = types.GenerateContentConfig(
        system_instruction=SISTEMA_MENTOR, temperature=0.6, max_output_tokens=1200
    )
    return _gerar(contents, config)



import json

from groq import Groq

from app.config import settings
from app.services.prompts import PROMPT_RESUMO, SISTEMA_MENTOR


class IAErro(Exception):
    """Falhas na comunicação com o provedor de IA."""


_client = None


def _cliente():
    global _client

    if not settings.GROQ_API_KEY:
        raise IAErro("GROQ_API_KEY não configurada")

    if _client is None:
        _client = Groq(
            api_key=settings.GROQ_API_KEY,
            timeout=30.0,
        )

    return _client


def _gerar(messages: list[dict], json_mode: bool = False) -> str:
    try:
        kwargs = {
            "model": settings.GROQ_MODEL,
            "messages": messages,
            "temperature": 0.6,
            "max_completion_tokens": 1200,
        }

        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}

        response = _cliente().chat.completions.create(**kwargs)

        texto = response.choices[0].message.content

    except IAErro:
        raise
    except Exception as e:
        raise IAErro(f"Erro ao comunicar com a Groq: {e}") from e

    if not texto or not texto.strip():
        raise IAErro("A IA retornou uma resposta vazia")

    return texto.strip()


def responder(
    historico: list[tuple[str, str, str | None]],
    pergunta: str,
    modo: str,
) -> str:
    """historico: [(de, texto, modo)] do chat de hoje, em ordem."""

    messages = [
        {
            "role": "system",
            "content": SISTEMA_MENTOR,
        }
    ]

    for de, texto, m in historico:
        if de == "eu":
            messages.append({
                "role": "user",
                "content": f"[MODO: {m or 'dica'}]\n{texto}",
            })
        else:
            messages.append({
                "role": "assistant",
                "content": texto,
            })

    messages.append({
        "role": "user",
        "content": f"[MODO: {modo}]\n{pergunta}",
    })

    return _gerar(messages)


def gerar_resumo(perguntas: list[str]) -> dict:
    prompt = (
        PROMPT_RESUMO
        + "\n".join(f"- {p}" for p in perguntas)
        + "\n\nRetorne exclusivamente um JSON válido com "
          'as propriedades "texto" e "topicos".'
    )

    messages = [
        {
            "role": "user",
            "content": prompt,
        }
    ]

    bruto = _gerar(messages, json_mode=True)

    try:
        dados = json.loads(bruto)

        texto = str(dados["texto"]).strip()

        topicos = [
            str(t).strip().upper()
            for t in dados.get("topicos", [])
        ][:5]

    except (ValueError, KeyError, TypeError) as e:
        raise IAErro("JSON inválido no resumo") from e

    if not texto:
        raise IAErro("Resumo vazio")

    return {
        "texto": texto,
        "topicos": topicos,
    }
