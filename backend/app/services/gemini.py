import json
import re

from google import genai
from google.genai import types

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


def gerar_resumo(perguntas: list[str]) -> dict:
    prompt = PROMPT_RESUMO + "\n".join(f"- {p}" for p in perguntas)
    config = types.GenerateContentConfig(
        temperature=0.3, max_output_tokens=600, response_mime_type="application/json"
    )
    bruto = _gerar(prompt, config)
    bruto = re.sub(r"^```(?:json)?|```$", "", bruto.strip(), flags=re.MULTILINE).strip()
    try:
        dados = json.loads(bruto)
        texto = str(dados["texto"]).strip()
        topicos = [str(t).strip().upper() for t in dados.get("topicos", [])][:5]
    except (ValueError, KeyError, TypeError) as e:
        raise GeminiErro("JSON inválido no resumo") from e
    if not texto:
        raise GeminiErro("resumo vazio")
    return {"texto": texto, "topicos": topicos}
