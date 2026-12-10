"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase, Profile } from "@/lib/supabase";

type Game = {
  id: string; result: string; reason: string; finished_at: string;
  white_id: string; black_id: string; white_delta: number;
  white: { username: string } | null; black: { username: string } | null;
};

export default function UserPage() {
  const { username } = useParams<{ username: string }>();
  const [p, setP] = useState<Profile | null | undefined>(undefined);
  const [games, setGames] = useState<Game[]>([]);

  useEffect(() => {
    (async () => {
      const { data: prof } = await supabase.from("profiles").select("*").ilike("username", username).maybeSingle();
      setP(prof);
      if (!prof) return;
      const { data } = await supabase.from("games")
        .select("*, white:profiles!games_white_id_fkey(username), black:profiles!games_black_id_fkey(username)")
        .or(`white_id.eq.${prof.id},black_id.eq.${prof.id}`)
        .order("finished_at", { ascending: false }).limit(20);
      setGames((data as Game[]) ?? []);
    })();
  }, [username]);

  if (p === undefined) return <main><p className="status">Loading</p></main>;
  if (!p) return <main><p>No player named {username}.</p><Link href="/">Back</Link></main>;

  return (
    <main>
      <Link href="/leaderboard">Leaderboard</Link>
      <h1>{p.username}</h1>
      <p className="sub">Rating {p.rating}. {p.wins} wins, {p.losses} losses, {p.draws} draws.</p>
      {games.length === 0 ? <p className="status">No rated games yet.</p> : (
        <table>
          <thead><tr><th>Opponent</th><th>Result</th><th>Rating</th><th>Date</th></tr></thead>
          <tbody>
            {games.map((g) => {
              const white = g.white_id === p.id;
              const opp = white ? g.black?.username : g.white?.username;
              const delta = white ? g.white_delta : -g.white_delta;
              const won = g.result === (white ? "1-0" : "0-1");
              const outcome = g.result === "1/2-1/2" ? "Draw" : won ? "Win" : "Loss";
              return (
                <tr key={g.id}>
                  <td>{opp ? <Link href={`/u/${opp}`}>{opp}</Link> : "Deleted player"}</td>
                  <td>{outcome} by {g.reason}</td>
                  <td>{delta > 0 ? `+${delta}` : delta}</td>
                  <td>{new Date(g.finished_at).toLocaleDateString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </main>
  );
}
