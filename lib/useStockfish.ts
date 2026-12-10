"use client";
import { useEffect, useRef } from "react";

const SF = "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js";
// level 1..5 -> engine skill + search depth
const LEVELS = [
  { skill: 0, depth: 1 },
  { skill: 5, depth: 3 },
  { skill: 10, depth: 6 },
  { skill: 15, depth: 10 },
  { skill: 20, depth: 14 },
];

export function useStockfish(onMove: (uci: string) => void) {
  const worker = useRef<Worker | null>(null);
  const cb = useRef(onMove);
  cb.current = onMove;

  useEffect(() => {
    const blob = new Blob([`importScripts("${SF}");`], { type: "application/javascript" });
    const w = new Worker(URL.createObjectURL(blob));
    w.onmessage = (e) => {
      const line = String(e.data);
      if (line.startsWith("bestmove")) cb.current(line.split(" ")[1]);
    };
    w.postMessage("uci");
    worker.current = w;
    return () => w.terminate();
  }, []);

  return (fen: string, level: number) => {
    const { skill, depth } = LEVELS[level - 1];
    const w = worker.current!;
    w.postMessage(`setoption name Skill Level value ${skill}`);
    w.postMessage(`position fen ${fen}`);
    w.postMessage(`go depth ${depth}`);
  };
}
