"""Прогресс игрока: загрузка снимка и завершение уровней."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import CompleteIn, CompleteOut, ProgressOut
from ..services.progress import build_progress, complete_level

router = APIRouter()


@router.get("/progress", response_model=ProgressOut)
def get_progress(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProgressOut:
    return build_progress(db, user)


@router.post("/levels/{level_id}/complete", response_model=CompleteOut)
def complete_level_route(
    level_id: int,
    payload: CompleteIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CompleteOut:
    return complete_level(db, user, level_id, payload.stars, payload.block_count)
