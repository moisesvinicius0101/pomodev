from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.limiter import limiter
from app.models import User
from app.schemas import LoginIn, LoginOut, RegisterIn, UsuarioOut
from app.security import criar_token, hash_senha, verificar_senha

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UsuarioOut, status_code=201)
@limiter.limit("5/minute")
def register(request: Request, dados: RegisterIn, db: Session = Depends(get_db)):
    email = dados.email.lower().strip()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="Esse e-mail já está cadastrado.")
    user = User(nome=dados.nome.strip(), email=email, senha_hash=hash_senha(dados.senha))
    db.add(user)
    db.commit()
    return user


@router.post("/login", response_model=LoginOut)
@limiter.limit("15/15 minutes")
def login(request: Request, dados: LoginIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == dados.email.lower().strip()))
    if not user or not verificar_senha(dados.senha, user.senha_hash):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos.")
    return {"token": criar_token(user.id), "usuario": user}