from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from .models import User


class RegisterIn(BaseModel):
    nickname: str
    email: str
    password: str


class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nickname: str
    email: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class MeOut(BaseModel):
    user: UserOut


def to_user_out(user: User) -> UserOut:
    return UserOut.model_validate(user)


# --- Прогресс ---


class LevelProgressOut(BaseModel):
    level_id: int
    stars: int
    best_blocks: Optional[int] = None


class ProgressOut(BaseModel):
    """Снимок прогресса: возвращается целиком после победы и покупки."""

    levels: list[LevelProgressOut]
    coins: int
    coins_earned: int
    upgrades: dict[str, int]
    inventory: dict[str, int]
    # Уровни, для которых открыта подсказка, и всего потрачено подсказок
    hint_levels: list[int] = Field(default_factory=list)
    hints_used: int = 0
    total_stars: int
    completed_levels: int


class CompleteIn(BaseModel):
    stars: int
    block_count: int


class CompleteResultOut(BaseModel):
    stars: int
    previous_stars: int
    is_first: bool
    improved: bool
    coins_awarded: int


class CompleteOut(BaseModel):
    result: CompleteResultOut
    progress: ProgressOut


class PurchaseIn(BaseModel):
    item_id: str


class PurchaseOut(BaseModel):
    item_id: str
    progress: ProgressOut


class HintOut(BaseModel):
    """Результат использования подсказки: новый снимок прогресса."""

    progress: ProgressOut


class LeaderboardEntryOut(BaseModel):
    rank: int
    user_id: int
    nickname: str
    total_stars: int
    completed_levels: int


class LeaderboardOut(BaseModel):
    entries: list[LeaderboardEntryOut]
