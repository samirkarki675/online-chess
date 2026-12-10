import { createClient } from "npm:@supabase/supabase-js@2";
import { Chess } from "npm:chess.js@1.0.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const URL = Deno.env.get("SUPABASE_URL")!;
const admin = createClient(URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function load(pgn: string) {
  const g = new Chess();
  if (pgn) g.loadPgn(pgn);
  return g;
}

function outcome(g: Chess) {
  if (g.isCheckmate()) return { result: g.turn() === "w" ? "0-1" : "1-0", reason: "checkmate" };
  if (g.isStalemate()) return { result: "1/2-1/2", reason: "stalemate" };
  if (g.isThreefoldRepetition()) return { result: "1/2-1/2", reason: "threefold repetition" };
  if (g.isInsufficientMaterial()) return { result: "1/2-1/2", reason: "insufficient material" };
  if (g.isDraw()) return { result: "1/2-1/2", reason: "50-move rule" };
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  // Who is calling? Verified from their JWT, never trusted from the body.
  const { data: { user } } = await createClient(URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  }).auth.getUser();
  if (!user) return json({ error: "Sign-in required" }, 401);
  const me = user.id;

  const { action, pin, from, to, promotion } = await req.json();

  if (action === "create") {
    // Free up keys from finished or abandoned rooms.
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const dayAgo = new Date(Date.now() - 86400_000).toISOString();
    await admin.from("rooms").delete().eq("status", "finished").eq("recorded", true).lt("updated_at", hourAgo);
    await admin.from("rooms").delete().lt("updated_at", dayAgo);

    for (let i = 0; i < 10; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      const { error } = await admin.from("rooms").insert({
        pin: code, fen: new Chess().fen(), white_id: me, status: "waiting",
      });
      if (!error) return json({ pin: code });
    }
    return json({ error: "No free room keys. Try again." }, 503);
  }

  const { data: room } = await admin.from("rooms").select("*").eq("pin", pin).single();
  if (!room) return json({ error: "No room with that key." }, 404);
  const color = room.white_id === me ? "w" : room.black_id === me ? "b" : null;

  const save = async (patch: Record<string, unknown>) => {
    // Optimistic lock: only write if nobody changed the game since we read it.
    const { data } = await admin.from("rooms")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("pin", pin).eq("fen", room.fen).eq("status", room.status).select().single();
    if (!data) return json({ error: "Game changed. Refresh." }, 409);
    if (data.status === "finished") await admin.rpc("record_game", { p_pin: pin });
    return json({ room: data });
  };

  if (action === "join") {
    if (color) return json({ room });
    if (room.black_id) return json({ error: "That room is full." }, 409);
    return save({ black_id: me, status: "active" });
  }

  if (!color) return json({ error: "You're not a player in this room." }, 403);
  if (room.status !== "active") return json({ error: "Game isn't in progress." }, 409);

  if (action === "move") {
    const g = load(room.pgn);
    if (g.turn() !== color) return json({ error: "Not your turn." }, 409);
    try { g.move({ from, to, promotion }); } catch { return json({ error: "Illegal move." }, 400); }
    const end = outcome(g);
    return save({
      fen: g.fen(), pgn: g.pgn(), draw_offer: null,
      ...(end ? { status: "finished", ...end } : {}),
    });
  }

  if (action === "resign") {
    return save({ status: "finished", result: color === "w" ? "0-1" : "1-0", reason: "resignation" });
  }

  if (action === "offer_draw") {
    if (room.draw_offer && room.draw_offer !== color) {
      return save({ status: "finished", result: "1/2-1/2", reason: "draw agreed", draw_offer: null });
    }
    return save({ draw_offer: color });
  }

  if (action === "decline_draw") return save({ draw_offer: null });

  return json({ error: "Unknown action." }, 400);
});
