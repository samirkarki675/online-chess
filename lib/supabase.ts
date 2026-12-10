import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function playerId() {
  let id = localStorage.getItem("chess-player-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("chess-player-id", id);
  }
  return id;
}
