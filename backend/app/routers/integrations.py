from datetime import date, datetime, time, timezone
from typing import Literal

import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(prefix="/integrations", tags=["integrations"])

CHESSCOM_BASE = "https://api.chess.com/pub"
LICHESS_BASE = "https://lichess.org/api"


def normalize_username(username: str) -> str:
    value = username.strip()
    if not value or len(value) > 50:
        raise HTTPException(status_code=422, detail="Nombre de usuario no válido.")
    return value


@router.get("/chesscom/{username}/profile")
async def chesscom_profile(username: str):
    username = normalize_username(username)
    async with httpx.AsyncClient(timeout=15.0, headers={"User-Agent": "ChessEloCoach/0.1"}) as client:
        response = await client.get(f"{CHESSCOM_BASE}/player/{username}")
    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="No se encontró ese perfil de Chess.com.")
    if response.status_code == 429:
        raise HTTPException(status_code=429, detail="Chess.com limitó temporalmente las consultas.")
    if response.is_error:
        raise HTTPException(status_code=502, detail="No fue posible consultar Chess.com.")
    data = response.json()
    return {
        "platform": "chess.com",
        "username": data.get("username", username),
        "profile_url": data.get("url"),
        "avatar": data.get("avatar"),
        "name": data.get("name"),
        "title": data.get("title"),
        "country": data.get("country"),
        "joined": data.get("joined"),
        "status": data.get("status"),
    }


@router.get("/chesscom/{username}/archives")
async def chesscom_archives(username: str):
    username = normalize_username(username)
    async with httpx.AsyncClient(timeout=15.0, headers={"User-Agent": "ChessEloCoach/0.1"}) as client:
        response = await client.get(f"{CHESSCOM_BASE}/player/{username}/games/archives")
    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="No se encontraron partidas para ese perfil.")
    if response.is_error:
        raise HTTPException(status_code=502, detail="No fue posible consultar el historial de Chess.com.")
    return {"platform": "chess.com", "username": username, "archives": response.json().get("archives", [])}


@router.get("/chesscom/{username}/games")
async def chesscom_games(
    username: str,
    year: int = Query(ge=2007, le=2100),
    month: int = Query(ge=1, le=12),
):
    username = normalize_username(username)
    async with httpx.AsyncClient(timeout=20.0, headers={"User-Agent": "ChessEloCoach/0.1"}) as client:
        response = await client.get(f"{CHESSCOM_BASE}/player/{username}/games/{year:04d}/{month:02d}")
    if response.status_code == 404:
        return {"platform": "chess.com", "username": username, "games": []}
    if response.is_error:
        raise HTTPException(status_code=502, detail="No fue posible importar las partidas de Chess.com.")
    return {"platform": "chess.com", "username": username, "games": response.json().get("games", [])}


@router.get("/lichess/{username}/profile")
async def lichess_profile(username: str):
    username = normalize_username(username)
    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(f"{LICHESS_BASE}/user/{username}")
    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="No se encontró ese perfil de Lichess.")
    if response.is_error:
        raise HTTPException(status_code=502, detail="No fue posible consultar Lichess.")
    data = response.json()
    perfs = data.get("perfs", {})
    return {
        "platform": "lichess",
        "username": data.get("username", username),
        "profile_url": f"https://lichess.org/@/{data.get('username', username)}",
        "title": data.get("title"),
        "country": data.get("profile", {}).get("country"),
        "created_at": data.get("createdAt"),
        "ratings": {
            key: {"rating": value.get("rating"), "games": value.get("games")}
            for key, value in perfs.items()
            if isinstance(value, dict) and "rating" in value
        },
    }


@router.get("/lichess/{username}/games")
async def lichess_games(
    username: str,
    since: date | None = None,
    until: date | None = None,
    rated: bool | None = None,
    perf_type: Literal["bullet", "blitz", "rapid", "classical", "correspondence"] | None = None,
    max_games: int = Query(default=50, ge=1, le=200),
):
    username = normalize_username(username)
    params: dict[str, str | int] = {"max": max_games, "clocks": "true", "opening": "true"}
    if since:
        params["since"] = int(datetime.combine(since, time.min, tzinfo=timezone.utc).timestamp() * 1000)
    if until:
        params["until"] = int(datetime.combine(until, time.max, tzinfo=timezone.utc).timestamp() * 1000)
    if rated is not None:
        params["rated"] = str(rated).lower()
    if perf_type:
        params["perfType"] = perf_type

    headers = {"Accept": "application/x-ndjson"}
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.get(f"{LICHESS_BASE}/games/user/{username}", params=params, headers=headers)
    if response.status_code == 404:
        return {"platform": "lichess", "username": username, "games": []}
    if response.is_error:
        raise HTTPException(status_code=502, detail="No fue posible importar las partidas de Lichess.")
    games = []
    for line in response.text.splitlines():
        if line.strip():
            import json
            games.append(json.loads(line))
    return {"platform": "lichess", "username": username, "games": games}
