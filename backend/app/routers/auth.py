"""
Эндпоинты аккаунтов: регистрация, вход, выход, текущий пользователь.

Токены — stateless JWT: сервер ничего не хранит, выход выполняется
на клиенте удалением токена (эндпоинт оставлен для симметрии API).
"""
from typing import Callable, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import get_current_user
from ..errors import api_error
from ..models import User
from ..schemas import LoginIn, MeOut, RegisterIn, TokenOut, UserOut
from ..security import create_access_token, hash_password, verify_password
from ..validators import normalize_email, normalize_nickname
from ..validators import validate_email, validate_nickname, validate_password

router = APIRouter()

# 422 числом: имя константы менялось между версиями Starlette
HTTP_422 = 422


def _ensure(check: Callable[[str], Optional[str]], value: str) -> None:
    """Проверяет значение; при ошибке возвращает 422 с кодом из validators."""
    error = check(value)
    if error:
        raise api_error(HTTP_422, error)


def _user_from_db(db: Session, user: User) -> TokenOut:
    """Собирает ответ с токеном после записи пользователя в БД."""
    db.refresh(user)
    return TokenOut(access_token=create_access_token(user.id), user=UserOut.model_validate(user))


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterIn, db: Session = Depends(get_db)) -> TokenOut:
    email = normalize_email(payload.email)
    nickname = normalize_nickname(payload.nickname)
    nickname_key = nickname.casefold()

    _ensure(validate_email, email)
    _ensure(validate_nickname, nickname)
    _ensure(validate_password, payload.password)

    # Предварительные проверки для точных кодов ошибок,
    # IntegrityError ниже ловит редкую гонку между проверкой и вставкой
    if db.scalar(select(User.id).where(User.email == email)):
        raise api_error(status.HTTP_409_CONFLICT, "EMAIL_TAKEN")
    if db.scalar(select(User.id).where(User.nickname_key == nickname_key)):
        raise api_error(status.HTTP_409_CONFLICT, "NICKNAME_TAKEN")

    user = User(
        nickname=nickname,
        nickname_key=nickname_key,
        email=email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        constraint = "users.email" if "users.email" in str(exc) else "users.nickname_key"
        code = "EMAIL_TAKEN" if constraint == "users.email" else "NICKNAME_TAKEN"
        raise api_error(status.HTTP_409_CONFLICT, code) from exc

    return _user_from_db(db, user)


@router.post("/login", response_model=TokenOut)
def login(payload: LoginIn, db: Session = Depends(get_db)) -> TokenOut:
    email = normalize_email(payload.email)
    user = db.scalar(select(User).where(User.email == email))

    # Одинаковая ошибка для «нет такой почты» и «неверный пароль»,
    # чтобы не раскрывать, кто зарегистрирован
    if user is None or not verify_password(payload.password, user.password_hash):
        raise api_error(status.HTTP_401_UNAUTHORIZED, "INVALID_CREDENTIALS")

    return _user_from_db(db, user)


@router.get("/me", response_model=MeOut)
def me(current_user: User = Depends(get_current_user)) -> MeOut:
    return MeOut(user=UserOut.model_validate(current_user))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(current_user: User = Depends(get_current_user)) -> None:
    """JWT stateless: отзыв токена выполняется на клиенте."""
    return None
