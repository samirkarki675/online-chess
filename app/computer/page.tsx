"use client";
import { useState } from "react";
import Link from "next/link";
import { Chess } from "chess.js";
import Board from "@/components/Board";
import { useStockfish } from "@/lib/useStockfish";
import { statusText } from "@/lib/status";

export default function Computer() {
  const [game, setGame] = useState(new Chess());
  const [level, setLevel] = useState(3);
  const [thinking, setThinking] = useState(false);

  const ask = useStockfish((uci) => {
    setGame((g) => {
      const next = new Chess(g.fen());
      next.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
      return next;
    });
    setThinking(false);
  });

  function onMove(from: string, to: string) {
    if (thinking || game.turn() !== "w") return false;
    const next = new Chess(game.fen());
    try { next.move({ from, to, promotion: "q" }); } catch { return false; }
    setGame(next);
    if (!next.isGameOver()) { setThinking(true); ask(next.fen(), level); }
    return true;
  }

  return (
    <main>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Link href="/">Back</Link>
        <button onClick={() => setGame(new Chess())}>New game</button>
      </div>
      <div className="row levels" role="group" aria-label="Computer level">
        {[1, 2, 3, 4, 5].map((l) => (
          <button key={l} aria-pressed={l === level} onClick={() => setLevel(l)}>Level {l}</button>
        ))}
      </div>
      <Board fen={game.fen()} orientation="white" onMove={onMove} disabled={thinking} />
      <p className="status">{thinking ? "Computer is thinking" : statusText(game)}</p>
    </main>
  );
}
