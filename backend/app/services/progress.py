"""
Бизнес-логика прогресса: загрузка снимка, завершение уровня, покупки.

Экономика:
- первое прохождение: stars * 10 + coins_total * 10
  (coins_total — монеты уровня; все они обязательны для победы);
- улучшение звёзд: (stars - previous_stars) * 5;
- повтор без улучшения: 0.

Сервер — источник истины: клиентские значения только проверяются, не принимаются.
"""
from datetime import datetime, timezone

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from .. import errors
from ..catalog import get_level, get_shop_item, previous_level_id
from ..models import User, UserInventory, UserLevel, UserLevelHint, UserUpgrade
from ..schemas import CompleteOut, CompleteResultOut, HintOut, LevelProgressOut, ProgressOut, PurchaseOut

MIN_STARS = 1
MAX_STARS = 3
MIN_BLOCKS = 1
MAX_BLOCKS = 200

# Товар «Набор подсказок»: расходник, из которого списывается по одной
HINT_ITEM_ID = "hint-pack"

COINS_PER_STAR_FIRST = 10
COINS_PER_IMPROVED_STAR = 5
COINS_PER_PICKUP = 10


def _now() -> datetime:
    return datetime.now(timezone.utc)


def build_progress(db: Session, user: User) -> ProgressOut:
    """Снимок прогресса пользователя: уровни, кошелёк, покупки."""
    level_rows = db.scalars(
        select(UserLevel).where(UserLevel.user_id == user.id)
    ).all()
    upgrade_rows = db.scalars(
        select(UserUpgrade).where(UserUpgrade.user_id == user.id)
    ).all()
    inventory_rows = db.scalars(
        select(UserInventory).where(UserInventory.user_id == user.id)
    ).all()
    hint_rows = db.scalars(
        select(UserLevelHint).where(UserLevelHint.user_id == user.id)
    ).all()
    hint_levels = sorted(row.level_id for row in hint_rows)

    level_entries = [
        LevelProgressOut(level_id=row.level_id, stars=row.stars,
                         best_blocks=row.best_blocks)
        for row in level_rows
    ]

    return ProgressOut(
        levels=level_entries,
        coins=user.coins,
        coins_earned=user.coins_earned,
        upgrades={row.item_id: row.level for row in upgrade_rows},
        inventory={row.item_id: row.quantity for row in inventory_rows},
        hint_levels=hint_levels,
        hints_used=len(hint_levels),
        total_stars=sum(entry.stars for entry in level_entries),
        completed_levels=len(level_entries),
    )


def complete_level(
    db: Session,
    user: User,
    level_id: int,
    stars: int,
    block_count: int,
) -> CompleteOut:
    """Победа на уровне: валидация, разблокировка, начисление звёзд и монет."""
    level = get_level(level_id)
    if level is None:
        raise errors.api_error(404, "LEVEL_NOT_FOUND")
    if not MIN_STARS <= stars <= MAX_STARS:
        raise errors.api_error(422, "STARS_INVALID")
    if not MIN_BLOCKS <= block_count <= MAX_BLOCKS:
        raise errors.api_error(422, "BLOCK_COUNT_INVALID")

    # Последовательная разблокировка: предыдущий уровень должен быть пройден
    previous_id = previous_level_id(level_id)
    if previous_id is not None:
        previous = db.get(UserLevel, (user.id, previous_id))
        if previous is None:
            raise errors.api_error(403, "LEVEL_LOCKED")

    existing = db.get(UserLevel, (user.id, level_id))
    is_first = existing is None
    previous_stars = existing.stars if existing else 0
    improved = stars > previous_stars

    if is_first:
        # Звёзды + бонус за монеты уровня (все монеты обязательны для победы)
        coins_awarded = stars * COINS_PER_STAR_FIRST + \
            level["coins_total"] * COINS_PER_PICKUP
        best_stars = stars
        db.add(UserLevel(
            user_id=user.id,
            level_id=level_id,
            stars=stars,
            best_blocks=block_count,
            completed_at=_now(),
            updated_at=_now(),
        ))
    elif improved:
        coins_awarded = (stars - previous_stars) * COINS_PER_IMPROVED_STAR
        best_stars = stars
        existing.stars = best_stars
        # Улучшение звёзд — блоки нового лучшего результата
        existing.best_blocks = block_count
        existing.updated_at = _now()
    else:
        coins_awarded = 0
        best_stars = previous_stars
        if stars == previous_stars:
            # Равные звёзды: запоминаем минимум блоков, худший результат не трогаем
            existing.best_blocks = min(existing.best_blocks, block_count)
        existing.updated_at = _now()

    user.coins += coins_awarded
    user.coins_earned += coins_awarded
    db.commit()

    return CompleteOut(
        result=CompleteResultOut(
            stars=best_stars,
            previous_stars=previous_stars,
            is_first=is_first,
            improved=improved,
            coins_awarded=coins_awarded,
        ),
        progress=build_progress(db, user),
    )


def purchase_item(db: Session, user: User, item_id: str) -> PurchaseOut:
    """Покупка товара: атомарное списание монет + запись улучшения или расходника."""
    item = get_shop_item(item_id)
    if item is None:
        raise errors.api_error(404, "UNKNOWN_ITEM")

    is_consumable = item["category"] == "consumable"
    upgrade = db.get(UserUpgrade, (user.id, item_id))

    if not is_consumable and upgrade is not None and upgrade.level >= (item["max_level"] or 1):
        raise errors.api_error(409, "ALREADY_OWNED")

    price = item["price"]
    # Атомарное списание: условие в UPDATE защищает от гонки и отрицательного баланса
    spend = db.execute(
        update(User)
        .where(User.id == user.id, User.coins >= price)
        .values(coins=User.coins - price)
    )
    if spend.rowcount == 0:
        db.rollback()
        raise errors.api_error(409, "INSUFFICIENT_COINS")

    if is_consumable:
        pack_size = item["pack_size"] or 1
        inventory_item = db.get(UserInventory, (user.id, item_id))
        if inventory_item is None:
            db.add(UserInventory(user_id=user.id,
                   item_id=item_id, quantity=pack_size))
        else:
            inventory_item.quantity += pack_size
    elif upgrade is None:
        db.add(UserUpgrade(user_id=user.id, item_id=item_id, level=1))
    else:
        upgrade.level += 1

    db.commit()
    db.refresh(user)

    return PurchaseOut(item_id=item_id, progress=build_progress(db, user))


def use_hint(db: Session, user: User, level_id: int) -> HintOut:
    """Использовать подсказку уровня: списать 1 из инвентаря и запомнить открытие.

    Подсказка открывается один раз за уровень: повторный запрос не списывает
    ещё одну из инвентаря.
    """
    if get_level(level_id) is None:
        raise errors.api_error(404, "LEVEL_NOT_FOUND")

    # Подсказку нельзя потратить на заблокированный уровень
    previous_id = previous_level_id(level_id)
    if previous_id is not None:
        previous = db.get(UserLevel, (user.id, previous_id))
        if previous is None:
            raise errors.api_error(403, "LEVEL_LOCKED")

    # Уже открытая подсказка: прогресс отдаём без списания
    existing = db.get(UserLevelHint, (user.id, level_id))
    if existing is not None:
        return HintOut(progress=build_progress(db, user))

    # Атомарное списание: условие в UPDATE защищает от гонки и отрицательного запаса
    spend = db.execute(
        update(UserInventory)
        .where(
            UserInventory.user_id == user.id,
            UserInventory.item_id == HINT_ITEM_ID,
            UserInventory.quantity > 0,
        )
        .values(quantity=UserInventory.quantity - 1)
    )
    if spend.rowcount == 0:
        db.rollback()
        raise errors.api_error(409, "NO_HINTS")

    db.add(UserLevelHint(user_id=user.id, level_id=level_id, used_at=_now()))
    db.commit()

    return HintOut(progress=build_progress(db, user))
