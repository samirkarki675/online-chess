"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase, myProfile, Profile } from "@/lib/supabase";

export default function Account() {
  const [p, setP] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    const prof = await myProfile();
    setP(prof); setName(prof?.username ?? "");
    const { data } = await supabase.auth.getUser();
    setSavedEmail(data.user?.is_anonymous ? null : data.user?.email ?? null);
  }
  useEffect(() => { load(); }, []);

  const redirect = () => `${location.origin}/account`;

  async function saveName() {
    const { error } = await supabase.from("profiles").update({ username: name }).eq("id", p!.id);
    setMsg(!error ? "Username saved."
      : error.code === "23505" ? "That username is taken."
      : "Use 3 to 20 letters, numbers, _ or -.");
    if (!error) load();
  }

  // Turns this guest account into a permanent one. Rating and games stay.
  async function saveEmail() {
    const { error } = await supabase.auth.updateUser({ email }, { emailRedirectTo: redirect() });
    setMsg(error ? error.message : "Check your email and click the link to confirm.");
  }

  // Signs in to an existing account on this device.
  async function signIn() {
    const { error } = await supabase.auth.signInWithOtp({
      email, options: { emailRedirectTo: redirect(), shouldCreateUser: false },
    });
    setMsg(error ? "No account with that email." : "Check your email for a sign-in link.");
  }

  async function signOut() {
    await supabase.auth.signOut(); setMsg("Signed out."); load();
  }

  if (!p) return <main><p className="status">Loading</p></main>;

  return (
    <main>
      <Link href="/">Back</Link>
      <h1>Your account</h1>
      <p className="sub">
        Rating {p.rating}. {p.wins} wins, {p.losses} losses, {p.draws} draws.{" "}
        <Link href={`/u/${p.username}`}>View profile</Link>
      </p>

      <section className="stack">
        <label htmlFor="name">Username</label>
        <div className="row">
          <input id="name" className="wide" value={name} onChange={(e) => setName(e.target.value)} />
          <button onClick={saveName} disabled={name === p.username}>Save username</button>
        </div>
      </section>

      {savedEmail ? (
        <section className="stack">
          <p>Signed in as {savedEmail}.</p>
          <div className="row"><button onClick={signOut}>Sign out</button></div>
        </section>
      ) : (
        <section className="stack">
          <label htmlFor="email">Email</label>
          <p className="status">You're playing as a guest. Add an email to keep your rating on any device.</p>
          <div className="row">
            <input id="email" className="wide" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="primary" onClick={saveEmail} disabled={!email}>Save account</button>
            <button onClick={signIn} disabled={!email}>Sign in instead</button>
          </div>
        </section>
      )}
      {msg && <p className="status">{msg}</p>}
    </main>
  );
}
