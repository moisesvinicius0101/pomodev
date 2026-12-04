from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.limiter import limiter
from app.models import Chat, Message, User
from app.schemas import ChatIn, ChatOut
from app.security import get_current_user, validar_janela_data
from app.services import gemini

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("")
def historico(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    chats = db.scalars(
        select(Chat).where(Chat.user_id == user.id)
        .options(selectinload(Chat.messages)).order_by(Chat.data)
    ).all()
    return {
        c.data.isoformat(): [{"de": m.de, "texto": m.texto} for m in c.messages]
        for c in chats if c.messages
    }


def _chat_do_dia(db: Session, user_id: int, dia: date) -> Chat:
    q = select(Chat).where(Chat.user_id == user_id, Chat.data == dia)
    chat = db.scalar(q)
    if chat:
        return chat
    try:
        chat = Chat(user_id=user_id, data=dia)
        db.add(chat)
        db.commit()
        return chat
    except IntegrityError:  # duas requisições ao mesmo tempo: a chave única segura
        db.rollback()
        return db.scalar(q)


@router.post("", response_model=ChatOut)
@limiter.limit("20/minute")
def enviar(request: Request, dados: ChatIn, user: User = Depends(get_current_user),
           db: Session = Depends(get_db)):
    dia = dados.data or date.today()
    if not validar_janela_data(dia):
        raise HTTPException(status_code=403, detail="Só o chat de hoje aceita mensagens.")

    chat = _chat_do_dia(db, user.id, dia)
    recentes = db.scalars(
        select(Message).where(Message.chat_id == chat.id).order_by(Message.id.desc()).limit(10)
    ).all()
    historico_ctx = [(m.de, m.texto, m.modo) for m in reversed(recentes)]

    try:
        resposta = gemini.responder(historico_ctx, dados.pergunta, dados.modo)
    except gemini.GeminiErro:
        # não salva a pergunta sem resposta: a pessoa pode tentar de novo
        raise HTTPException(status_code=503, detail="O mentor está ocupado. Tente novamente em alguns minutos.")

    db.add(Message(chat_id=chat.id, de="eu", texto=dados.pergunta, modo=dados.modo))
    db.add(Message(chat_id=chat.id, de="ia", texto=resposta, modo=dados.modo))
    db.commit()
    return {"resposta": resposta}
