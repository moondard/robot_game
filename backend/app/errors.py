"""
Единый реестр ошибок API: машинный код + русский текст для интерфейса.

Фронтенд читает detail.code для логики и detail.message для показа.
"""
from typing import Optional

from fastapi import HTTPException

ERROR_MESSAGES = {
    # Аккаунты
    "EMAIL_INVALID": "Введите корректный адрес почты",
    "EMAIL_DOMAIN": "Такой домен почты не поддерживается. Используйте gmail.com, mail.ru, icloud.com и т.п.",
    "EMAIL_TAKEN": "Эта почта уже зарегистрирована",
    "NICKNAME_INVALID": "Никнейм: от 3 до 20 символов — буквы, цифры, дефис и подчёркивание",
    "NICKNAME_TAKEN": "Такой никнейм уже занят",
    "PASSWORD_WEAK": "Пароль: от 8 до 64 символов, без пробелов, хотя бы одна буква и одна цифра",
    "INVALID_CREDENTIALS": "Неверная почта или пароль",
    "UNAUTHORIZED": "Требуется авторизация",
    # Прогресс и уровни
    "LEVEL_NOT_FOUND": "Уровень не найден",
    "LEVEL_LOCKED": "Уровень ещё заблокирован — сначала пройди предыдущий",
    "STARS_INVALID": "Некорректное число звёзд",
    "BLOCK_COUNT_INVALID": "Некорректное число блоков",
    # Магазин
    "UNKNOWN_ITEM": "Товар не найден",
    "ALREADY_OWNED": "Улучшение уже куплено",
    "INSUFFICIENT_COINS": "Недостаточно монет",
    # Подсказки
    "NO_HINTS": "Подсказки закончились — купи набор в магазине",
}


def api_error(status_code: int, code: str, headers: Optional[dict] = None) -> HTTPException:
    """HTTPException с машинным кодом и русским текстом из реестра."""
    if code not in ERROR_MESSAGES:
        raise ValueError(f"Unknown error code: {code}")
    return HTTPException(
        status_code=status_code,
        detail={"code": code, "message": ERROR_MESSAGES[code]},
        headers=headers,
    )
