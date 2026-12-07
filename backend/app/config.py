from pathlib import Path

# Корень backend/ — путь к базе не зависит от того, откуда запущен uvicorn
BASE_DIR = Path(__file__).resolve().parent.parent

DATABASE_URL = f"sqlite:///{BASE_DIR / 'robot_game.db'}"

# Dev-секрет для подписи JWT. В учебном проекте достаточно константы,
# в реальном проекте он берётся из переменной окружения и не коммитится.
SECRET_KEY = "dev-secret-change-me-before-any-real-deploy"
JWT_ALGORITHM = "HS256"

# Срок жизни access-токена
ACCESS_TOKEN_EXPIRE_DAYS = 7

# Dev-окружение: разрешаем любой порт, но только на localhost
CORS_ORIGIN_REGEX = r"^http://localhost:\d+$"
