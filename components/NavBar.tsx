"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { myProfile, Profile } from "@/lib/supabase";

export default function Nav() {
  const [p, setP] = useState<Profile | null>(null);
  useEffect(() => {
    myProfile()
      .then(setP)
      .catch(() => {});
  }, []);

  return (
    <nav className="nav">
      <Link href="/" className="brand">
        <span aria-hidden>♞</span> Chess
      </Link>
      <div className="links">
        <Link href="/leaderboard">Leaderboard</Link>
        <Link href="/account" className="me">
          {p ? (
            <>
              {p.username}
              <b>{p.rating}</b>
            </>
          ) : (
            "Account"
          )}
        </Link>
      </div>
    </nav>
  );
}
