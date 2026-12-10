"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { game } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<string>) {
    setError(""); setBusy(true);
    try { router.push(`/room/${await fn()}`); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return (
    <main>
      <h1>Chess</h1>
      <p className="sub">Play a friend with a 4-digit key, or play the computer.</p>
      <div className="row">
        <button className="primary" disabled={busy}
          onClick={() => run(async () => (await game<{ pin: string }>("create")).pin)}>
          Create room
        </button>
      </div>
      <div className="row">
        <input inputMode="numeric" maxLength={4} placeholder="0000" value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} aria-label="Room key" />
        <button disabled={pin.length !== 4 || busy}
          onClick={() => run(async () => { await game("join", { pin }); return pin; })}>
          Join room
        </button>
      </div>
      {error && <p className="status">{error}</p>}
      <Link href="/computer">Play the computer</Link>
    </main>
  );
}
