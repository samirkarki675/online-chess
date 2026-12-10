"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Chess } from "chess.js";
import Board from "@/components/Board";
import { supabase, playerId } from "@/lib/supabase";
import { statusText } from "@/lib/status";

type Room = { pin: string; fen: string; white_id: string; black_id: string | null };

export default function RoomPage() {
  const { pin } = useParams<{ pin: string }>();
  const [room, setRoom] = useState<Room | null>(null);
  const [me, setMe] = useState("");

  useEffect(() => {
    setMe(playerId());
    supabase.from("rooms").select("*").eq("pin", pin).single().then(({ data }) => setRoom(data));
    const ch = supabase
      .channel(`room-${pin}`)
      .on("postgres_changes",
        { event: "UPDATE", schema: "public", table: "rooms", filter: `pin=eq.${pin}` },
        (p) => setRoom(p.new as Room))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [pin]);

  if (!room) return <main><p className="status">Loading room</p></main>;

  const game = new Chess(room.fen);
  const color = room.white_id === me ? "w" : room.black_id === me ? "b" : null;
  const waiting = !room.black_id;

  async function onMove(from: string, to: string) {
    if (!color || waiting || game.turn() !== color) return false;
    const next = new Chess(room!.fen);
    try { next.move({ from, to, promotion: "q" }); } catch { return false; }
    setRoom({ ...room!, fen: next.fen() });
    await supabase.from("rooms").update({ fen: next.fen() }).eq("pin", pin);
    return true;
  }

  return (
    <main>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <Link href="/">Leave</Link>
        <span className="status">You play {color === "b" ? "black" : color === "w" ? "white" : "as spectator"}</span>
      </div>
      {waiting && (
        <div>
          <p className="status">Share this key with your opponent</p>
          <p className="pin">{pin}</p>
        </div>
      )}
      <Board fen={room.fen} orientation={color === "b" ? "black" : "white"}
        onMove={(f, t) => { onMove(f, t); return true; }} disabled={waiting || !color} />
      <p className="status">{waiting ? "Waiting for opponent" : statusText(game)}</p>
    </main>
  );
}
