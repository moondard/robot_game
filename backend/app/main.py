from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGIN_REGEX
from .routers import auth, leaderboard, progress, shop

app = FastAPI(title="Robot Programmer API", version="0.1.0")

# Dev-окружение: фронт на localhost (Vite), бэкенд на localhost:8000.
# Регулярка допускает любой порт localhost — Vite иногда занимает соседний.
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(progress.router, prefix="/api", tags=["progress"])
app.include_router(shop.router, prefix="/api/shop", tags=["shop"])
app.include_router(leaderboard.router, prefix="/api/leaderboard", tags=["leaderboard"])


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}
