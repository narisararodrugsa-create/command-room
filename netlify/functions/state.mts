import type { Context, Config } from "@netlify/functions";

const headers = () => {
  const url = Netlify.env.get("SUPABASE_URL");
  const key = Netlify.env.get("SUPABASE_KEY");
  if (!url || !key) return null;
  return { url, h: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" } };
};

export default async (req: Request, context: Context) => {
  const cfg = headers();
  if (!cfg) return Response.json({ error: "Supabase env vars not configured" }, { status: 500 });
  const rest = `${cfg.url}/rest/v1/command_room_state`;

  if (req.method === "GET") {
    const r = await fetch(`${rest}?id=eq.main&select=data,updated_at`, { headers: cfg.h });
    if (!r.ok) return Response.json({ error: `Supabase ${r.status}` }, { status: 502 });
    const rows = await r.json();
    return Response.json({ data: rows[0]?.data ?? null, updated_at: rows[0]?.updated_at ?? null });
  }

  if (req.method === "PUT") {
    let body: { data?: unknown };
    try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
    if (!body.data) return Response.json({ error: "Missing data" }, { status: 400 });
    const r = await fetch(rest, {
      method: "POST",
      headers: { ...cfg.h, Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify([{ id: "main", data: body.data, updated_at: new Date().toISOString() }]),
    });
    if (!r.ok) {
      const detail = await r.text();
      return Response.json({ error: `Supabase ${r.status}`, detail: detail.slice(0, 300) }, { status: 502 });
    }
    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: "/api/state" };
