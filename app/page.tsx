"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Chess } from "chess.js";
import { supabase, playerId } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  async function create() {
    setError("");
    for (let i = 0; i < 5; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const { error } = await supabase.from("rooms").insert({
        pin: code, fen: new Chess().fen(), white_id: playerId(),
      });
      if (!error) return router.push(`/room/${code}`);
    }
    setError("Couldn't create a room. Try again.");
  }

  async function join() {
    setError("");
    const { data } = await supabase.from("rooms").select("*").eq("pin", pin).single();
    if (!data) return setError("No room with that key.");
    const me = playerId();
    if (!data.black_id && data.white_id !== me) {
      await supabase.from("rooms").update({ black_id: me }).eq("pin", pin);
    } else if (data.white_id !== me && data.black_id !== me) {
      return setError("That room is full.");
    }
    router.push(`/room/${pin}`);
  }

  return (
    <main>
      <h1>Chess</h1>
      <p className="sub">Play a friend with a 4-digit key, or play the computer.</p>
      <div className="row">
        <button className="primary" onClick={create}>Create room</button>
      </div>
      <div className="row">
        <input inputMode="numeric" maxLength={4} placeholder="0000" value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} aria-label="Room key" />
        <button onClick={join} disabled={pin.length !== 4}>Join room</button>
      </div>
      {error && <p className="status">{error}</p>}
      <Link href="/computer">Play the computer</Link>
    </main>
  );
}
