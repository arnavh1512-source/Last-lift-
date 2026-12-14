// The Launch kit: YouTube titles, a description and hashtags for one release.
// Shared by the API route (AI mode) and the browser (demo mode when no key is set).
//
// The writing rules follow the SEO playbook in claude-youtube
// (https://github.com/AgriciDaniel/claude-youtube, MIT): titles under 100 characters
// with the keyword in the first 40-50, a description whose first ~150 characters
// work as the hook, and 3 to 5 hashtags (YouTube ignores all of them past 15).

export type Format = "song" | "film" | "both";
export type Tone = "quiet" | "cinematic" | "warm" | "bold";

export type KitRequest = {
  topic: string;
  format: Format;
  tone: Tone;
  artist: string;
  title: string;
  releaseDate: string;
  credits: { role: string; name: string }[];
};

export type Kit = {
  titles: string[];
  description: string;
  hashtags: string[];
  mode: "ai" | "demo";
  note?: string;
};

export const FORMATS: { value: Format; label: string }[] = [
  { value: "both", label: "Song and film" },
  { value: "song", label: "Song" },
  { value: "film", label: "Short film" },
];

export const TONES: { value: Tone; label: string }[] = [
  { value: "quiet", label: "Quiet" },
  { value: "cinematic", label: "Cinematic" },
  { value: "warm", label: "Warm" },
  { value: "bold", label: "Bold" },
];

export const LIMITS = { topic: 400, title: 100, description: 5000, hashtags: 5 };

const formatWord: Record<Format, string> = {
  song: "Official Audio",
  film: "Short Film",
  both: "Official Short Film",
};

export function buildPrompt(r: KitRequest): string {
  const credits = r.credits.map((c) => `${c.role}: ${c.name}`).join("\n");
  return `You write YouTube launch copy for an AI film and music studio.

Release: "${r.title}" by ${r.artist}
What it is: ${formatWord[r.format]}
Release date: ${r.releaseDate}
Tone: ${r.tone}
Topic, in the team's words: ${r.topic}
Credits:
${credits}

Write:
1. Five YouTube titles. Each under 100 characters, with "${r.artist}" and "${r.title}" inside the first 50 characters. Mix the shapes: one plain "Artist - Title (Format)", one that names what the viewer will see, one with a number or a time, one question or promise, one short. No clickbait: every title must be true to the topic.
2. One description of 120 to 220 words. The first 150 characters must work alone as the hook, with the artist and title in the first 25 words. Then a short paragraph about the release, a credits block (one line per credit), one line asking viewers to subscribe or comment, and nothing else. No hashtags in the description. No links.
3. Four hashtags without spaces, most specific first. No more than five.

Write in plain, specific language. No emoji, no hype words and no stock marketing phrases.

Reply with JSON only, in this shape:
{"titles": ["..."], "description": "...", "hashtags": ["#..."]}`;
}

// Pull the JSON object out of a model reply and clean it up.
export function parseKit(text: string): Omit<Kit, "mode"> | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const raw = JSON.parse(text.slice(start, end + 1));
    const titles = Array.isArray(raw.titles) ? raw.titles.map(String).map(clean).filter(Boolean) : [];
    const description = typeof raw.description === "string" ? raw.description.trim().slice(0, LIMITS.description) : "";
    const hashtags = Array.isArray(raw.hashtags) ? raw.hashtags.map(tag).filter(Boolean) : [];
    if (!titles.length || !description) return null;
    return {
      titles: titles.map((t: string) => t.slice(0, LIMITS.title)).slice(0, 5),
      description,
      hashtags: hashtags.slice(0, LIMITS.hashtags),
    };
  } catch {
    return null;
  }
}

function clean(s: string) {
  return s.replace(/\s+/g, " ").trim();
}

export function tag(s: unknown): string {
  const body = String(s).replace(/^#+/, "").replace(/[^\p{L}\p{N}_]/gu, "");
  return body ? `#${body}` : "";
}

// ---------- demo mode: written from templates, no AI call ----------

const toneWords: Record<Tone, { adj: string; verb: string; close: string }> = {
  quiet: { adj: "quiet", verb: "listen closely", close: "Put it on late, with the lights low." },
  cinematic: { adj: "cinematic", verb: "watch it full screen", close: "Watch it full screen, with headphones." },
  warm: { adj: "warm", verb: "share it with someone", close: "Send it to someone you would ride down with." },
  bold: { adj: "bold", verb: "turn it up", close: "Turn it up and tell us where you were when you heard it." },
};

function firstClause(topic: string) {
  const t = clean(topic).replace(/[.!?]+$/, "");
  return t.length > 70 ? t.slice(0, 70).replace(/\s+\S*$/, "") : t;
}

export function demoKit(r: KitRequest): Kit {
  const tw = toneWords[r.tone];
  const what = firstClause(r.topic) || "a new release";
  const year = (r.releaseDate.match(/\d{4}/) || [""])[0];
  const f = formatWord[r.format];
  const film = r.format !== "song";

  const titles = [
    `${r.artist} - ${r.title} (${f})`,
    film
      ? `${r.artist} - ${r.title} | ${capital(what)}`
      : `${r.artist} - ${r.title} | ${capital(what)} [${year}]`,
    `${r.title} by ${r.artist}: a ${tw.adj} ${film ? "music film" : "new single"}${year ? ` for ${year}` : ""}`,
    `${r.artist} - ${r.title} | ${film ? "Watch the film, then hear the song" : "Listen before it is everywhere"}`,
    `${r.title} - ${r.artist} [${f}]`,
  ].map((t) => (t.length > LIMITS.title ? t.slice(0, LIMITS.title - 1).replace(/\s+\S*$/, "") : t));

  const credits = r.credits.map((c) => `${c.role}: ${c.name}`).join("\n");
  const description = [
    `${r.artist} - ${r.title} (${f}). ${capital(what)}.`,
    "",
    film
      ? `${r.title} is a song and a short film that ${r.artist} made together, so ${tw.verb}. Out ${r.releaseDate}, everywhere.`
      : `${r.title} is the new single from ${r.artist}, so ${tw.verb}. Out ${r.releaseDate}, everywhere.`,
    "",
    "Credits",
    credits,
    "",
    `${tw.close} Subscribe for the next release, and tell us in the comments where you were listening.`,
  ].join("\n");

  const hashtags = [tag(`${r.artist}${r.title}`), tag(r.artist), film ? "#ShortFilm" : "#NewMusic", film ? "#MusicVideo" : "#OfficialAudio"];

  return { titles, description, hashtags, mode: "demo" };
}

function capital(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
