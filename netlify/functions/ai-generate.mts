import type { Context, Config } from "@netlify/functions";

export default async (req: Request, context: Context) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const key = Netlify.env.get("GEMINI_API_KEY");
  if (!key) return Response.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });

  let body: { prompt?: string; lang?: string };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const prompt = (body.prompt || "").slice(0, 24000);
  if (!prompt) return Response.json({ error: "Missing prompt" }, { status: 400 });

  const sys = body.lang === "th"
    ? "You are a senior corporate strategy advisor. Respond in Thai, concise executive consulting style."
    : "You are a senior corporate strategy advisor. Respond in English, concise executive consulting style.";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.6 },
      }),
    }
  );

  if (!res.ok) {
    const detail = await res.text();
    return Response.json({ error: `Gemini ${res.status}`, detail: detail.slice(0, 500) }, { status: 502 });
  }
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || [])
    .map((p: { text?: string }) => p.text || "")
    .join("")
    .trim();
  return Response.json({ text });
};

export const config: Config = { path: "/api/ai-generate" };
