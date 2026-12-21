# Chess Elo Coach

Entrenador personal de ajedrez. Esta rama incorpora la fundación PWA, tablero, workers y almacenamiento local.

## Instalación
Requiere Node.js 22+. En PowerShell:
```powershell
cd frontend
npm install
npm run dev
npm run build
```
La API FastAPI existente es opcional para las consultas de perfiles e historiales: inicia el backend en `http://localhost:8000`.

## PWA móvil
Despliega el contenido de `frontend/dist` en hosting estático HTTPS. En Android/Chrome usa “Instalar aplicación”; en iOS/Safari usa Compartir → Añadir a pantalla de inicio. El service worker cachea el shell; las APIs externas necesitan conexión. Antes de publicar añade iconos `public/pwa-192.png` y `public/pwa-512.png`.

## Lichess
El servicio `src/services/lichessStream.ts` consume el endpoint oficial NDJSON de streaming de partida. Pasa un token opcional solo en memoria durante la sesión, con los permisos mínimos de lectura. Nunca lo guardes en IndexedDB, localStorage, repositorio ni logs. Uso destinado a estudio, análisis post-partida o partidas de entrenamiento no puntuadas; no uses asistencia externa en partidas competitivas en curso.

## Límites honestos de esta base
El modelo ONNX no se incluye. El worker espera entrada [1,8,8,12], pero cada modelo Maia requiere un adaptador de codificación y vocabulario de movimientos; el fallback heurístico no es una red neuronal ni predice con precisión humana. El escáner recupera partidas pero aún no calcula aperturas/tasas/fases completas. La detección automática de blunders y repetición espaciada requiere conectar el pipeline de análisis. Stockfish WASM y los assets del paquete deben verificarse en build y navegador. No hay servidor de análisis: motor, IndexedDB y ONNX corren en el dispositivo; integraciones externas siguen dependiendo de internet.
