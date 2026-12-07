"""
Каталог контента: уровни и товары магазина.

Данные выгружаются один раз из JSON (backend/app/content/) и читаются
только в памяти — уровни проекта фиксированы, обновлять их на ходу не нужно.
"""
import json
from functools import lru_cache
from pathlib import Path
from typing import Any, Optional

CONTENT_DIR = Path(__file__).resolve().parent / "content"

Level = dict[str, Any]
ShopItem = dict[str, Any]


@lru_cache(maxsize=1)
def _load(filename: str) -> tuple[dict[str, Any], ...]:
    with (CONTENT_DIR / filename).open(encoding="utf-8") as file:
        return tuple(json.load(file))


@lru_cache(maxsize=1)
def levels() -> tuple[Level, ...]:
    """Уровни в порядке прохождения."""
    return _load("levels.json")


@lru_cache(maxsize=1)
def shop_items() -> tuple[ShopItem, ...]:
    return _load("shop_items.json")


def get_level(level_id: int) -> Optional[Level]:
    return next((level for level in levels() if level["id"] == level_id), None)


def get_level_index(level_id: int) -> Optional[int]:
    for index, level in enumerate(levels()):
        if level["id"] == level_id:
            return index
    return None


def previous_level_id(level_id: int) -> Optional[int]:
    """id предыдущего уровня по порядку; для первого уровня — None."""
    index = get_level_index(level_id)
    if index is None or index == 0:
        return None
    return levels()[index - 1]["id"]


def get_shop_item(item_id: str) -> Optional[ShopItem]:
    return next((item for item in shop_items() if item["id"] == item_id), None)
