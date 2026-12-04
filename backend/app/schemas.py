from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterIn(BaseModel):
    nome: str = Field(min_length=1, max_length=100)
    email: EmailStr
    senha: str = Field(min_length=6, max_length=72)


class LoginIn(BaseModel):
    email: EmailStr
    senha: str = Field(min_length=1, max_length=72)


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
