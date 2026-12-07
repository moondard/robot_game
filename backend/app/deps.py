from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .database import get_db
from .errors import api_error
from .models import User
from .schemas import UserOut
from .security import decode_access_token

bearer_scheme = HTTPBearer(auto_error=False)


def _unauthorized() -> HTTPException:
    exception = api_error(401, "UNAUTHORIZED")
    exception.headers = {"WWW-Authenticate": "Bearer"}
    return exception


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Зависимость: пользователь из Bearer-токена или 401."""
    if credentials is None:
        raise _unauthorized()

    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        raise _unauthorized()

    user = db.get(User, user_id)
    if user is None:
        raise _unauthorized()

    return user


def get_current_user_out(user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(user)
