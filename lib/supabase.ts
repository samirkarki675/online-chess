import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Profile = {
  id: string; username: string; rating: number;
  games: number; wins: number; losses: number; draws: number;
};

// Anonymous Supabase user: a real, verifiable identity without a sign-up form.
export async function ensureUser() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user.id;
  const { data: d, error } = await supabase.auth.signInAnonymously();
  if (error || !d.user) throw new Error("Couldn't start a session.");
  return d.user.id;
}

export async function getProfile(id: string) {
  const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  return data as Profile | null;
}

export async function myProfile() {
  return getProfile(await ensureUser());
}

export async function game<T = any>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  await ensureUser();
  const { data, error } = await supabase.functions.invoke("game", { body: { action, ...payload } });
  if (error) {
    let msg = "Something went wrong.";
    try { msg = (await (error as any).context.json()).error ?? msg; } catch {}
    throw new Error(msg);
  }
  return data;
}
