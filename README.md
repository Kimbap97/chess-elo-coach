# Chess Elo Coach

Entrenador personal de ajedrez para mejorar el rendimiento mediante análisis de partidas, detección de patrones y entrenamiento dirigido.

## Objetivo del producto

No limitarse a mostrar la mejor jugada: explicar errores, reconocer patrones recurrentes y convertirlos en ejercicios concretos.

## Integraciones previstas

- **Chess.com:** consulta de perfil público, archivos mensuales e importación de partidas.
- **Lichess:** consulta de perfil público y exportación de partidas.
- **PGN:** importación manual como alternativa y formato común.

La primera fase consulta información pública. No se solicitan contraseñas. La conexión autorizada a cuentas privadas y los permisos OAuth/tokens se definirán en una fase posterior, siguiendo los mecanismos oficiales de cada plataforma.

## Stack

- Frontend: React + TypeScript + Vite.
- Backend: Python + FastAPI.
- Análisis: python-chess y Stockfish (integración del motor pendiente).
- Persistencia prevista: PostgreSQL (pendiente).

## Estructura

```
backend/   API FastAPI e integraciones
frontend/  aplicación React
```

## Desarrollo local

### Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API: http://localhost:8000  
Swagger: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La interfaz usa `http://localhost:8000` por defecto. Puedes definir `VITE_API_URL` en un archivo `.env.local`.

## Estado

MVP foundation en desarrollo en `codex/mvp-foundation`. Aún faltan pruebas automatizadas, persistencia, análisis real con Stockfish, importación PGN unificada, sincronización y autenticación autorizada.
