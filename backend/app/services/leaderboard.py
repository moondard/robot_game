"""
Общий лидерборд: сумма звёзд по всем уровням.

Учебный рейтинг: звёзды приходят от клиента, сервер их не проверяет.
Никнейм — единственные публичные данные, email не отдаётся никогда.
"""
from sqlalchemy import asc, desc, func, select
from sqlalchemy.orm import Session

from ..models import User, UserLevel
from ..schemas import LeaderboardEntryOut, LeaderboardOut


def global_leaderboard(db: Session, limit: int) -> LeaderboardOut:
    """Топ игроков: звёзды, затем число пройденных уровней, затем кто раньше начал."""
    rows = db.execute(
        select(
            User.id,
            User.nickname,
            func.coalesce(func.sum(UserLevel.stars), 0).label("total_stars"),
            func.count(UserLevel.level_id).label("completed_levels"),
        )
        .join(UserLevel, UserLevel.user_id == User.id)
        .group_by(User.id)
        .order_by(
            desc("total_stars"),
            desc("completed_levels"),
            asc(User.created_at),
            asc(User.id),
        )
        .limit(limit)
    ).all()

    entries = [
        LeaderboardEntryOut(
            rank=index + 1,
            user_id=row.id,
            nickname=row.nickname,
            total_stars=row.total_stars,
            completed_levels=row.completed_levels,
        )
        for index, row in enumerate(rows)
    ]

    return LeaderboardOut(entries=entries)
