"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Chess } from "chess.js";
import Board from "@/components/Board";
import { supabase, ensureUser, game } from "@/lib/supabase";
import { statusText } from "@/lib/status";
import PlayerTag from "@/components/PlayerTag";

type Room = {
  pin: string;
  fen: string;
  pgn: string;
  white_id: string;
  black_id: string | null;
  status: "waiting" | "active" | "finished";
  result: string | null;
  reason: string | null;
  draw_offer: "w" | "b" | null;
};

export default function RoomPage() {
  const { pin } = useParams<{ pin: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [me, setMe] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    ensureUser().then(setMe);
    supabase
      .from("rooms")
      .select("*")
      .eq("pin", pin)
      .single()
      .then(({ data }) => setRoom(data));
    const ch = supabase
      .channel(`room-${pin}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rooms",
          filter: `pin=eq.${pin}`,
        },
        (p) => setRoom(p.new as Room),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [pin]);

  if (!room)
    return (
      <main>
        <p className="status">Loading room</p>
      </main>
    );

  const color = room.white_id === me ? "w" : room.black_id === me ? "b" : null;
  const g = new Chess();
  if (room.pgn) g.loadPgn(room.pgn);
  const active = room.status === "active";
  const theirOffer = room.draw_offer && room.draw_offer !== color;

  async function act(action: string, payload = {}) {
    setError("");
    try {
      const { room: r } = await game<{ room: Room }>(action, {
        pin,
        ...payload,
      });
      setRoom(r);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function onMove(from: string, to: string, promotion?: string) {
    if (!color || !active || g.turn() !== color) return false;
    // Show the move right away; the server's answer replaces it.
    const local = new Chess();
    if (room!.pgn) local.loadPgn(room!.pgn);
    try {
      local.move({ from, to, promotion: promotion ?? "q" });
    } catch {
      return false;
    }
    setRoom({ ...room!, fen: local.fen(), pgn: local.pgn() });
    act("move", { from, to, promotion });
    return true;
  }

  const ended = room.status === "finished" && `${room.result}, ${room.reason}`;
  const history = g.history();

  return (
    <main>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Link href="/">Leave</Link>
        <span className="status">
          {color ? `You play ${color === "w" ? "white" : "black"}` : "Watching"}
        </span>
      </div>

      {room.status === "waiting" && (
        <div>
          <p className="status">Share this key with your opponent</p>
          <p className="pin">{pin}</p>
        </div>
      )}

      <PlayerTag
        id={color === "b" ? room.white_id : room.black_id}
        refresh={room.status}
      />
      <Board
        fen={room.fen}
        orientation={color === "b" ? "black" : "white"}
        onMove={onMove}
        disabled={!active || !color}
      />
      <PlayerTag
        id={color === "b" ? room.black_id : room.white_id}
        refresh={room.status}
      />

      <p className="status">
        {room.status === "waiting"
          ? "Waiting for opponent"
          : ended || statusText(g)}
      </p>
      {error && <p className="status">{error}</p>}

      {active && color && (
        <div className="row">
          {theirOffer ? (
            <>
              <span className="status">Your opponent offers a draw.</span>
              <button onClick={() => act("offer_draw")}>Accept draw</button>
              <button onClick={() => act("decline_draw")}>Decline</button>
            </>
          ) : (
            <button
              disabled={room.draw_offer === color}
              onClick={() => act("offer_draw")}
            >
              {room.draw_offer === color ? "Draw offered" : "Offer draw"}
            </button>
          )}
          <button onClick={() => act("resign")}>Resign</button>
        </div>
      )}

      {history.length > 0 && (
        <ol className="moves">
          {history
            .filter((_, i) => i % 2 === 0)
            .map((w, i) => (
              <li key={i}>
                {w} {history[i * 2 + 1] ?? ""}
              </li>
            ))}
        </ol>
      )}
    </main>
  );
}
