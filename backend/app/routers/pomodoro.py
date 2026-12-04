from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import PomodoroSession, User
from app.schemas import PomodoroIn
from app.security import get_current_user, validar_janela_data

router = APIRouter(prefix="/pomodoro", tags=["pomodoro"])


@router.post("", status_code=201)
def salvar(dados: PomodoroIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not validar_janela_data(dados.data):
        raise HTTPException(status_code=400, detail="Data inválida.")
    db.add(PomodoroSession(user_id=user.id, data=dados.data, minutos=dados.minutos))
    db.commit()
    return {"ok": True}
