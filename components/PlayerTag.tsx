"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getProfile, Profile } from "@/lib/supabase";

// `refresh` changes when the game ends, so the new rating is fetched.
export default function PlayerTag({ id, refresh }: { id: string | null; refresh?: unknown }) {
  const [p, setP] = useState<Profile | null>(null);
  useEffect(() => { if (id) getProfile(id).then(setP); }, [id, refresh]);
  if (!id) return <div className="tag status">Waiting for opponent</div>;
  if (!p) return <div className="tag status">Loading</div>;
  return (
    <div className="tag">
      <Link href={`/u/${p.username}`}>{p.username}</Link>
      <span className="status">{p.rating}</span>
    </div>
  );
}
