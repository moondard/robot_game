"""
Правила валидации данных регистрации и входа.

Коды ошибок — стабильные машинные имена (их читает фронтенд),
тексты ошибок собраны в app/errors.py.
"""
import re

EMAIL_MAX_LENGTH = 254
EMAIL_LOCAL_MAX_LENGTH = 64
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 64

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
NICKNAME_RE = re.compile(r"^[A-Za-zА-Яа-яЁё0-9_-]{3,20}$")

# Белый список публичных почтовых провайдеров для учебного проекта.
# Настоящие письма не отправляются — проверяем только «похоже ли на реальную почту».
ALLOWED_EMAIL_DOMAINS = {
    "gmail.com", "googlemail.com",
    "mail.ru", "inbox.ru", "bk.ru", "list.ru", "internet.ru",
    "yandex.ru", "ya.ru", "yandex.com",
    "icloud.com", "me.com",
    "outlook.com", "hotmail.com", "live.com",
    "yahoo.com",
    "rambler.ru",
}


def normalize_email(email: str) -> str:
    return email.strip().lower()


def normalize_nickname(nickname: str) -> str:
    return nickname.strip()


def validate_email(email: str) -> str | None:
    """Возвращает код ошибки или None, если email корректен."""
    if not email or len(email) > EMAIL_MAX_LENGTH:
        return "EMAIL_INVALID"

    local, _, domain = email.partition("@")
    if not local or not domain or len(local) > EMAIL_LOCAL_MAX_LENGTH:
        return "EMAIL_INVALID"
    if not EMAIL_RE.fullmatch(email):
        return "EMAIL_INVALID"
    if domain not in ALLOWED_EMAIL_DOMAINS:
        return "EMAIL_DOMAIN"

    return None


def validate_nickname(nickname: str) -> str | None:
    if not nickname or not NICKNAME_RE.fullmatch(nickname):
        return "NICKNAME_INVALID"
    return None


def validate_password(password: str) -> str | None:
    if not (PASSWORD_MIN_LENGTH <= len(password) <= PASSWORD_MAX_LENGTH):
        return "PASSWORD_WEAK"
    if any(ch.isspace() for ch in password):
        return "PASSWORD_WEAK"
    if not any(ch.isalpha() for ch in password):
        return "PASSWORD_WEAK"
    if not any(ch.isdigit() for ch in password):
        return "PASSWORD_WEAK"

    return None
