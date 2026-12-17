from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)

    # Никнейм так, как его ввёл пользователь (для отображения)
    nickname: Mapped[str] = mapped_column(String(20), nullable=False)
    # casefold() в Python: COLLATE NOCASE в SQLite не работает с кириллицей,
    # поэтому уникальность без учёта регистра делаем отдельной колонкой
    nickname_key: Mapped[str] = mapped_column(
        String(64), unique=True, index=True, nullable=False)

    email: Mapped[str] = mapped_column(
        String(254), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Кошелёк: coins тратится в магазине, coins_earned только растёт (для достижений)
    coins: Mapped[int] = mapped_column(default=0, nullable=False)
    coins_earned: Mapped[int] = mapped_column(default=0, nullable=False)


class UserLevel(Base):
    """Лучший результат пользователя на уровне."""

    __tablename__ = "user_levels"

    user_id: Mapped[int] = mapped_column(ForeignKey(
        "users.id", ondelete="CASCADE"), primary_key=True)
    level_id: Mapped[int] = mapped_column(primary_key=True)

    stars: Mapped[int] = mapped_column(default=0, nullable=False)
    # Минимальное число блоков среди прогонов с лучшим результатом по звёздам
    best_blocks: Mapped[Optional[int]] = mapped_column(nullable=True)

    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True)
    updated_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True)


class UserUpgrade(Base):
    """Купленное улучшение: item_id -> купленный уровень (для расходников не используется)."""

    __tablename__ = "user_upgrades"

    user_id: Mapped[int] = mapped_column(ForeignKey(
        "users.id", ondelete="CASCADE"), primary_key=True)
    item_id: Mapped[str] = mapped_column(String(64), primary_key=True)

    level: Mapped[int] = mapped_column(default=1, nullable=False)


class UserInventory(Base):
    """Запас расходников: item_id -> количество."""

    __tablename__ = "user_inventory"

    user_id: Mapped[int] = mapped_column(ForeignKey(
        "users.id", ondelete="CASCADE"), primary_key=True)
    item_id: Mapped[str] = mapped_column(String(64), primary_key=True)

    quantity: Mapped[int] = mapped_column(default=0, nullable=False)


class UserLevelHint(Base):
    """Открытая подсказка уровня: однажды потрачена — остаётся открытой."""

    __tablename__ = "user_level_hints"

    user_id: Mapped[int] = mapped_column(ForeignKey(
        "users.id", ondelete="CASCADE"), primary_key=True)
    level_id: Mapped[int] = mapped_column(primary_key=True)

    used_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True)
