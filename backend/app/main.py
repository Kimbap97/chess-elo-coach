from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.integrations import router as integrations_router

app = FastAPI(
    title="Chess Elo Coach API",
    description="API para importar, analizar y convertir partidas en entrenamiento personalizado.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(integrations_router, prefix="/api/v1")


@app.get("/health", tags=["health"])
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "chess-elo-coach-api"}
