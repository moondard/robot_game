"""Запуск бэкенда для разработки: миграции + uvicorn с автоперезагрузкой.

Точка входа для npm-скрипта `dev:backend` (см. scripts/dev-backend.mjs),
но можно запустить и вручную из корня проекта:
    backend\\.venv\\Scripts\\python.exe backend\\run.py
"""
import subprocess
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
HOST = "127.0.0.1"
PORT = 8000


def main() -> int:
    # Миграции перед стартом: на актуальной базе это no-op,
    # на свежем клоне создают таблицы. cwd=backend обязателен —
    # иначе alembic/env.py не найдёт пакет app.
    try:
        subprocess.run(
            [sys.executable, "-m", "alembic", "upgrade", "head"],
            cwd=BACKEND_DIR,
            check=True,
        )
    except subprocess.CalledProcessError as exc:
        print(f"Миграции не применились (код {exc.returncode}).", file=sys.stderr)
        return exc.returncode or 1

    try:
        result = subprocess.run(
            [
                sys.executable, "-m", "uvicorn",
                "app.main:app",
                "--host", HOST,
                "--port", str(PORT),
                "--reload",
            ],
            cwd=BACKEND_DIR,
        )
    except KeyboardInterrupt:
        # Ctrl+C: uvicorn завершает дочерний процесс сам, родителю достаточно выйти
        return 0

    return result.returncode


if __name__ == "__main__":
    raise SystemExit(main())
