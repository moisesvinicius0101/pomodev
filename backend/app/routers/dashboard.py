from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Chat, Message, PomodoroSession, Resumo, User
from app.schemas import DashboardOut
from app.security import get_current_user
from app.services import gemini

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

DIAS_LISTA = 60
DIAS_RESUMO = 14
MAX_PERGUNTAS = 60
INTERVALO_RESUMO = timedelta(hours=1)


def _resumo(db: Session, user: User) -> Resumo | None:
    cache = db.get(Resumo, user.id)
    desde = date.today() - timedelta(days=DIAS_RESUMO)
    perguntas = db.execute(
        select(Message.id, Message.texto).join(Chat)
        .where(Chat.user_id == user.id, Message.de == "eu", Chat.data >= desde)
        .order_by(Message.id.desc()).limit(MAX_PERGUNTAS)
    ).all()
    if not perguntas:
        return cache
    ultima_id = perguntas[0][0]
    if cache:
        gerado = cache.gerado_em if cache.gerado_em.tzinfo else cache.gerado_em.replace(tzinfo=timezone.utc)
        sem_novidade = (cache.ultima_mensagem_id or 0) >= ultima_id
        recente = datetime.now(timezone.utc) - gerado < INTERVALO_RESUMO
        if sem_novidade or recente:
            return cache
    try:
        novo = gemini.gerar_resumo([t for _, t in reversed(perguntas)])
    except gemini.GeminiErro:
        return cache  # IA falhou: mantém o resumo anterior (ou nenhum)
    if cache is None:
        cache = Resumo(user_id=user.id)
        db.add(cache)
    cache.texto, cache.topicos = novo["texto"], novo["topicos"]
    cache.ultima_mensagem_id = ultima_id
    cache.gerado_em = datetime.now(timezone.utc)
    db.commit()
    return cache


@router.get("", response_model=DashboardOut)
def dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    desde = date.today() - timedelta(days=DIAS_LISTA)
    linhas = db.execute(
        select(PomodoroSession.data, func.sum(PomodoroSession.minutos))
        .where(PomodoroSession.user_id == user.id, PomodoroSession.data >= desde)
        .group_by(PomodoroSession.data).order_by(PomodoroSession.data.desc())
    ).all()
    dias = [{"data": d, "minutos": int(m)} for d, m in linhas]
    r = _resumo(db, user)
    resumo = {"texto": r.texto, "topicos": list(r.topicos or [])} if r else None
    return {"dias": dias, "resumo": resumo}
