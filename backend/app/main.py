from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import models  # noqa: F401  (registra as tabelas)
from app.config import settings
from app.database import Base, engine
from app.limiter import limiter
from app.routers import auth, chat, dashboard, pomodoro


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)  # cria as tabelas se ainda não existirem
    yield


app = FastAPI(title="Pomodev API", lifespan=lifespan)
app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"https://pomodev.*\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Retry-After"],
)

MSGS = {
    "senha": "A senha deve ter 8 a 72 caracteres, com maiúscula, minúscula, número e caractere especial.",
    "email": "Informe um e-mail válido.",
    "nome": "Informe um nome válido.",
    "minutos": "Os minutos devem estar entre 1 e 180.",
    "pergunta": "A pergunta deve ter entre 1 e 2000 caracteres.",
    "modo": "Modo inválido. Use dica, exemplo ou senior.",
    "data": "Data inválida. Use o formato AAAA-MM-DD.",
}


# O front lê o campo "erro", então todos os erros saem nesse formato.
@app.exception_handler(StarletteHTTPException)
async def erro_http(request: Request, exc: StarletteHTTPException):
    return JSONResponse(status_code=exc.status_code, content={"erro": str(exc.detail)})


@app.exception_handler(RequestValidationError)
async def erro_validacao(request: Request, exc: RequestValidationError):
    e = exc.errors()[0]
    campo = str(e["loc"][-1]) if e.get("loc") else "dados"
    return JSONResponse(status_code=400, content={"erro": MSGS.get(campo, f"Dado inválido: {campo}.")})


@app.exception_handler(RateLimitExceeded)
async def erro_limite(request: Request, exc: RateLimitExceeded):
    retry_after = max(1, int(getattr(exc, "retry_after", None) or 900))
    return JSONResponse(
        status_code=429,
        headers={"Retry-After": str(retry_after)},
        content={
            "erro": "Muitas tentativas. Aguarde um pouco.",
            "retry_after": retry_after,
        },
    )


@app.get("/")
def saude():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(pomodoro.router)
app.include_router(chat.router)
app.include_router(dashboard.router)
