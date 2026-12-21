# Backend

API inicial construida con FastAPI.

## Ejecutar localmente

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Documentación interactiva: http://localhost:8000/docs

## Integraciones públicas iniciales

- Chess.com: perfil, archivos mensuales y partidas PGN/JSON de archivo público.
- Lichess: perfil y exportación de partidas del usuario en NDJSON.

Estas rutas consultan datos públicos. La vinculación de cuentas privadas/autorizadas mediante OAuth o tokens se implementará en una etapa posterior; nunca se deben pedir ni almacenar contraseñas de Chess.com o Lichess.
