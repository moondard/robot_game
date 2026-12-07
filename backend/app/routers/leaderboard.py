"""Лидерборд: общий зачёт по сумме звёзд."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import LeaderboardOut
from ..services.leaderboard import global_leaderboard

router = APIRouter()


@router.get("", response_model=LeaderboardOut)
def leaderboard(
    limit: int = Query(default=20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LeaderboardOut:
    return global_leaderboard(db, limit)
