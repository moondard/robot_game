# Robot Programmer

Учебная игра: программируешь робота блоками, ведёшь его к выходу, собираешь монеты
и покупаешь улучшения в магазине.

- **Фронтенд:** React + TypeScript + Vite + Zustand (папка `src/`)
- **Бэкенд:** FastAPI + SQLAlchemy + Alembic + SQLite (папка `backend/`)
- Прогресс, монеты и покупки хранятся на сервере, аккаунты — с JWT-сессией.

## Запуск

Требования: Node.js 20+, Python 3.12+.

```bash
npm install   # зависимости фронтенда
npm run dev   # фронтенд + бэкенд одной командой
```

- Фронтенд: http://localhost:5173
- API: http://localhost:8000/api (проверка: `/api/health`)
- Документация API: http://localhost:8000/docs

Первый запуск сам создаст `backend/.venv` и установит Python-зависимости,
затем применит миграции и поднимет сервер.

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | Фронтенд + бэкенд вместе (Vite и API в одном терминале) |
| `npm run dev:web` | Только фронтенд |
| `npm run dev:backend` | Только бэкенд (при отсутствии `backend/.venv` создаст его сам) |
| `npm run setup:backend` | Создать/обновить venv и зависимости бэкенда |
| `npm run build` | Сборка фронтенда (typecheck + vite build) |
| `npm run lint` | ESLint |

## Полезно знать

- `backend/.venv` и `backend/robot_game.db` не коммитятся: база создаётся миграциями,
  окружение — командой `setup:backend`.
- Запуск бэкенда вручную: `backend\.venv\Scripts\python.exe backend\run.py`
  (миграции + `uvicorn app.main:app --reload --port 8000`).
- После изменения `backend/requirements.txt` выполни `npm run setup:backend`.
