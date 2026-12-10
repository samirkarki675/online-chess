"use client";
import { useState } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, Square } from "chess.js";

type Props = {
  fen: string;
  orientation: "white" | "black";
  onMove: (from: string, to: string, promotion?: string) => boolean;
  disabled?: boolean;
};

const PROMOS = ["q", "r", "b", "n"] as const;
const NAMES = { q: "Queen", r: "Rook", b: "Bishop", n: "Knight" };

export default function Board({ fen, orientation, onMove, disabled }: Props) {
  const [selected, setSelected] = useState<Square | null>(null);
  const [pending, setPending] = useState<{ from: string; to: string } | null>(
    null,
  );
  const game = new Chess(fen);
  const myColor = orientation === "white" ? "w" : "b";

  const moves = selected ? game.moves({ square: selected, verbose: true }) : [];
  const targets = moves.map((m) => m.to);

  function select(sq: Square) {
    const p = game.get(sq);
    if (p && p.color === myColor && p.color === game.turn()) {
      setSelected(sq);
      return true;
    }
    return false;
  }

  function attempt(from: string, to: string) {
    setSelected(null);
    const legal = game
      .moves({ square: from as Square, verbose: true })
      .filter((m) => m.to === to);
    if (!legal.length) return false;
    if (legal.some((m) => m.promotion)) {
      setPending({ from, to });
      return false;
    }
    return onMove(from, to);
  }

  function onSquareClick(sq: Square) {
    if (disabled) return;
    if (selected && targets.includes(sq)) {
      attempt(selected, sq);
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
        autoPromoteToQueen
        onPieceDragBegin={(_, sq) => select(sq as Square)}
        onPieceDrop={(from, to) => attempt(from, to)}
        onSquareClick={onSquareClick}
        customSquareStyles={styles}
        customDarkSquareStyle={{ backgroundColor: "var(--dark)" }}
        customLightSquareStyle={{ backgroundColor: "var(--light)" }}
        customBoardStyle={{ borderRadius: 6 }}
        animationDuration={150}
      />
      {pending && (
        <div className="row promo" role="group" aria-label="Promote pawn to">
          {PROMOS.map((p) => (
            <button
              key={p}
              onClick={() => {
                onMove(pending.from, pending.to, p);
                setPending(null);
              }}
            >
              {NAMES[p]}
            </button>
          ))}
          <button onClick={() => setPending(null)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
