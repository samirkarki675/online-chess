"use client";
import { Chessboard } from "react-chessboard";

type Props = {
  fen: string;
  orientation: "white" | "black";
  onMove: (from: string, to: string) => boolean;
  disabled?: boolean;
};

export default function Board({ fen, orientation, onMove, disabled }: Props) {
  return (
    <div className="board">
      <Chessboard
        position={fen}
        boardOrientation={orientation}
        arePiecesDraggable={!disabled}
        onPieceDrop={(from, to) => onMove(from, to)}
        customDarkSquareStyle={{ backgroundColor: "var(--dark)" }}
        customLightSquareStyle={{ backgroundColor: "var(--light)" }}
        customBoardStyle={{ borderRadius: 6 }}
        animationDuration={150}
      />
    </div>
  );
}
