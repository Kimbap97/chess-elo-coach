import { Chessboard } from 'react-chessboard';

type BoardArrow = { from: string; to: string; color?: string };

type InteractiveBoardProps = {
  fen: string;
  onMove?: (from: string, to: string) => boolean;
  arrows?: BoardArrow[];
};

export function InteractiveBoard({ fen, onMove, arrows = [] }: InteractiveBoardProps) {
  return (
    <Chessboard
      position={fen}
      onPieceDrop={(sourceSquare, targetSquare) =>
        Boolean(targetSquare && onMove?.(sourceSquare, targetSquare))
      }
      customArrows={arrows.map(({ from, to, color }) => [
        from,
        to,
        color ?? '#72c66b',
      ])}
    />
  );
}