"use client";
import { useState } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, Square } from "chess.js";

type Props = {
  fen: string;
  orientation: "white" | "black";
  onMove: (from: string, to: string) => boolean;
  disabled?: boolean;
};

export default function Board({ fen, orientation, onMove, disabled }: Props) {
  const [selected, setSelected] = useState<Square | null>(null);
  const game = new Chess(fen);
  const myColor = orientation === "white" ? "w" : "b";

  const targets = selected
    ? game.moves({ square: selected, verbose: true }).map((m) => m.to)
    : [];

  function select(sq: Square) {
    const piece = game.get(sq);
    if (piece && piece.color === myColor && piece.color === game.turn()) {
      setSelected(sq);
      return true;
    }
    return false;
  }

  function onSquareClick(sq: Square) {
    if (disabled) return;
    if (selected && targets.includes(sq)) {
      onMove(selected, sq);
      setSelected(null);
      return;
    }
    if (!select(sq)) setSelected(null);
  }

  const styles: Record<string, React.CSSProperties> = {};
  if (selected) styles[selected] = { background: "rgba(141,179,219,.55)" };
  targets.forEach((t) => {
    styles[t] = game.get(t)
      ? {
          background:
            "radial-gradient(circle, transparent 58%, rgba(0,0,0,.28) 60%)",
        }
      : {
          background:
            "radial-gradient(circle, rgba(0,0,0,.28) 22%, transparent 24%)",
        };
  });

  return (
    <div className="board">
      <Chessboard
        position={fen}
        boardOrientation={orientation}
        arePiecesDraggable={!disabled}
        onPieceDragBegin={(_, sq) => select(sq as Square)}
        onPieceDrop={(from, to) => {
          setSelected(null);
          return onMove(from, to);
        }}
        onSquareClick={onSquareClick}
        customSquareStyles={styles}
        customDarkSquareStyle={{ backgroundColor: "var(--dark)" }}
        customLightSquareStyle={{ backgroundColor: "var(--light)" }}
        customBoardStyle={{ borderRadius: 6 }}
        animationDuration={150}
      />
    </div>
  );
}
