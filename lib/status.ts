import { Chess } from "chess.js";

export function statusText(g: Chess) {
  if (g.isCheckmate()) return `Checkmate. ${g.turn() === "w" ? "Black" : "White"} wins`;
  if (g.isDraw()) return "Draw";
  return `${g.turn() === "w" ? "White" : "Black"} to move${g.inCheck() ? ", check" : ""}`;
}
