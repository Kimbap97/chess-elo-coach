/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web';
import { fenToTensor } from '../utils/boardEncoder';

const scope = self as DedicatedWorkerGlobalScope;
let session: ort.InferenceSession | undefined;

scope.onmessage = async ({ data }: { data: { id: number; fen: string; elo?: number } }) => {
  try {
    const input = fenToTensor(data.fen);
    if (!session) {
      try {
        session = await ort.InferenceSession.create('/models/chess_model.onnx', {
          executionProviders: ['wasm'],
        });
      } catch {
        session = undefined;
      }
    }

    if (session) {
      const result = await session.run({
        [session.inputNames[0]]: new ort.Tensor('float32', input, [1, 8, 8, 12]),
      });
      const output = result[session.outputNames[0]];
      const values = Array.from(output.data as Float32Array);
      scope.postMessage({ id: data.id, type: 'onnx', output: values });
      return;
    }

    const { Chess } = await import('chess.js');
    const chess = new Chess(data.fen);
    const moves = chess.moves({ verbose: true })
      .map((move) => ({
        uci: move.from + move.to + (move.promotion ?? ''),
        score: (move.captured ? 2 : 0) + (move.san.includes('+') ? 1 : 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    const sum = moves.reduce((total, move) => total + Math.exp(move.score), 0) || 1;

    scope.postMessage({
      id: data.id,
      type: 'fallback',
      moves: moves.map((move) => ({
        uci: move.uci,
        probability: Math.exp(move.score) / sum,
      })),
      note: 'Heurística local, no modelo Maia. ELO objetivo: ' + (data.elo ?? 'no definido'),
    });
  } catch (error) {
    scope.postMessage({ id: data.id, type: 'error', message: String(error) });
  }
};