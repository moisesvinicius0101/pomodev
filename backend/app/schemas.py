from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


EMAIL_PATTERN = r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"


def validar_senha_forte(senha: str) -> str:
    if not 8 <= len(senha) <= 72:
        raise ValueError("A senha deve ter entre 8 e 72 caracteres.")
    if senha.isspace() or any(c.isspace() for c in senha):
        raise ValueError("A senha não pode conter espaços.")
    if not any(c.islower() for c in senha):
        raise ValueError("A senha deve conter uma letra minúscula.")
    if not any(c.isupper() for c in senha):
        raise ValueError("A senha deve conter uma letra maiúscula.")
    if not any(c.isdigit() for c in senha):
        raise ValueError("A senha deve conter um número.")
    if not any(not c.isalnum() for c in senha):
        raise ValueError("A senha deve conter um caractere especial.")
    return senha


class RegisterIn(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr = Field(pattern=EMAIL_PATTERN)
    senha: str = Field(min_length=8, max_length=72)

    @field_validator("nome")
    @classmethod
    def nome_valido(cls, valor: str) -> str:
        valor = valor.strip()
        if not valor or not any(c.isalpha() for c in valor):
            raise ValueError("Informe um nome válido.")
        if any(not (c.isalpha() or c in " '-.") for c in valor):
            raise ValueError("O nome contém caracteres inválidos.")
        return valor

    @field_validator("senha")
    @classmethod
    def senha_forte(cls, valor: str) -> str:
        return validar_senha_forte(valor)


class LoginIn(BaseModel):
    email: EmailStr = Field(pattern=EMAIL_PATTERN)
    senha: str = Field(min_length=8, max_length=72)

    @field_validator("senha")
    @classmethod
    def senha_forte(cls, valor: str) -> str:
        return validar_senha_forte(valor)


class UsuarioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    nome: str
    email: str


class LoginOut(BaseModel):
    token: str
    usuario: UsuarioOut


class PomodoroIn(BaseModel):
    minutos: int = Field(ge=1, le=180)
    data: date


class ChatIn(BaseModel):
    pergunta: str = Field(min_length=1, max_length=2000)
    modo: Literal["dica", "exemplo", "senior"]
    data: date | None = None


class ChatOut(BaseModel):
    resposta: str


class DiaOut(BaseModel):
    data: date
    minutos: int


class ResumoOut(BaseModel):
    texto: str
    topicos: list[str]


class DashboardOut(BaseModel):
    dias: list[DiaOut]
    resumo: ResumoOut | None
