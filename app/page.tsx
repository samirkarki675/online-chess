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
    setError("");
    setBusy(true);
    try {
      router.push(`/room/${await fn()}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main>
      <div className="stack">
        <h1>Play chess</h1>
        <p className="sub">
          Challenge a friend online or practice against the computer.
        </p>
      </div>

      <section className="section">
        <h2>Play a friend</h2>
        <p>
          Create a room and share the 4-digit key, or enter a key you were
          given. Online games are rated.
        </p>
        <div className="row">
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              run(async () => (await game<{ pin: string }>("create")).pin)
            }
          >
            Create room
          </button>
          <span className="status">or</span>
          <input
            className="pin-input"
            inputMode="numeric"
            maxLength={4}
            placeholder="0000"
            value={pin}
            aria-label="Room key"
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          />
          <button
            disabled={pin.length !== 4 || busy}
            onClick={() =>
              run(async () => {
                await game("join", { pin });
                return pin;
              })
            }
          >
            Join
          </button>
        </div>
        {error && <p className="status">{error}</p>}
      </section>

      <section className="section">
        <h2>Play the computer</h2>
        <p>
          Stockfish, from level 1 for beginners to level 5 for a real fight.
        </p>
        <div className="row">
          <Link href="/computer">
            <button>Start a game</button>
          </Link>
        </div>
      </section>
    </main>
  );
}
