"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, Profile } from "@/lib/supabase";

export default function Leaderboard() {
  const [rows, setRows] = useState<Profile[] | null>(null);
  useEffect(() => {
    supabase.from("profiles").select("*").gt("games", 0)
      .order("rating", { ascending: false }).limit(50)
      .then(({ data }) => setRows((data as Profile[]) ?? []));
  }, []);

  return (
    <main>
      <Link href="/">Back</Link>
      <h1>Leaderboard</h1>
      {!rows ? <p className="status">Loading</p> : rows.length === 0 ? (
        <p className="status">No rated games yet. Finish an online game to get ranked.</p>
      ) : (
        <table>
          <thead><tr><th>Rank</th><th>Player</th><th>Rating</th><th>Games</th></tr></thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.id}>
                <td>{i + 1}</td>
                <td><Link href={`/u/${p.username}`}>{p.username}</Link></td>
                <td>{p.rating}</td>
                <td>{p.games}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
