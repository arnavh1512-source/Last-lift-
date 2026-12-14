import { NextResponse } from "next/server";
import { buildPrompt, demoKit, parseKit, FORMATS, TONES, LIMITS, type Kit, type KitRequest } from "@/lib/launchKit";
import { release } from "@/content/release";

// Keys live only in server environment variables:
//   ANTHROPIC_API_KEY  (model: LAUNCH_KIT_MODEL, default claude-haiku-5-5)
//   OPENAI_API_KEY     (model: LAUNCH_KIT_OPENAI_MODEL, default gpt-4.1-mini)
// With neither set, the route answers in demo mode so the live page always works.

export const runtime = "nodejs";

// A small per-instance limit so a public link can't burn through the key.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

export async function POST(req: Request) {
  let body: Partial<KitRequest>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }

  const topic = String(body.topic || "").trim().slice(0, LIMITS.topic);
  const format = FORMATS.some((f) => f.value === body.format) ? body.format! : "both";
  const tone = TONES.some((t) => t.value === body.tone) ? body.tone! : "quiet";
  if (topic.length < 3) {
    return NextResponse.json({ error: "Describe the release in a few words first." }, { status: 400 });
  }

  // Artist, title and credits always come from the release file, never from the browser.
  const request: KitRequest = {
    topic,
    format,
    tone,
    artist: release.artist,
    title: release.title,
    releaseDate: release.releaseDateLabel,
    credits: release.credits.map(({ role, name }) => ({ role, name })),
  };

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ ...demoKit(request), note: "Too many requests in a minute, so this one is from the templates." });
  }

  const prompt = buildPrompt(request);
  try {
    const text = await callModel(prompt);
    if (text) {
      const kit = parseKit(text);
      if (kit) return NextResponse.json({ ...kit, mode: "ai" } satisfies Kit);
      return NextResponse.json({ ...demoKit(request), note: "The AI reply could not be read, so this one is from the templates." });
    }
  } catch (err) {
    console.error("launch-kit:", err instanceof Error ? err.message : err);
    return NextResponse.json({ ...demoKit(request), note: "The AI service did not answer, so this one is from the templates." });
  }
  return NextResponse.json(demoKit(request));
}

async function callModel(prompt: string): Promise<string | null> {
  const anthropic = process.env.ANTHROPIC_API_KEY;
  const openai = process.env.OPENAI_API_KEY;
  const signal = AbortSignal.timeout(25_000);

  if (anthropic) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": anthropic,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.LAUNCH_KIT_MODEL || "claude-haiku-5-5",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic ${res.status}`);
    const data = await res.json();
    return (data.content || []).map((b: { type: string; text?: string }) => (b.type === "text" ? b.text : "")).join("");
  }

  if (openai) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${openai}` },
      body: JSON.stringify({
        model: process.env.LAUNCH_KIT_OPENAI_MODEL || "gpt-4.1-mini",
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? null;
  }

  return null;
}
