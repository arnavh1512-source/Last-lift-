"use client";

import { useEffect, useRef, useState } from "react";
import { demoKit, FORMATS, TONES, LIMITS, type Format, type Kit, type KitRequest, type Tone } from "@/lib/launchKit";

type Props = {
  base: Omit<KitRequest, "topic" | "format" | "tone">;
  defaultTopic: string;
  background: string;
};

export default function LaunchKit({ base, defaultTopic, background }: Props) {
  const [topic, setTopic] = useState(defaultTopic);
  const [format, setFormat] = useState<Format>("both");
  const [tone, setTone] = useState<Tone>("quiet");
  const [draft, setDraft] = useState({ topic, format, tone });
  const [kit, setKit] = useState<Kit>(() => demoKit({ ...base, ...draft }));
  const [view, setView] = useState("All");
  const [busy, setBusy] = useState(false);
  const brief = useRef<HTMLTextAreaElement>(null);
  const [invalid, setInvalid] = useState(false);
  const [feedback, setFeedback] = useState<{label: string; success: boolean} | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), feedback.success ? 2200 : 10000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function write(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (topic.trim().length < 3) {
      setInvalid(true);
      brief.current?.focus?.();
      return;
    }
    const request = { topic: topic.trim(), format, tone };
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch("/api/launch-kit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(request),
      });
      if (!res.ok) throw new Error();
      setKit(await res.json());
    } catch {
      setKit({ ...demoKit({ ...base, ...request }), note: "Server unavailable. Using local templates." });
    } finally {
      setDraft(request);
      setBusy(false);
    }
  }

  async function copy(label: string, text: string) {
    if (busy) return;
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({label, success: true});
    } catch {
      setFeedback({label, success: false});
    }
  }

  const name = `${base.title} by ${base.artist}`;
  const kind = FORMATS.find(f => f.value === draft.format)!.label.toLowerCase();
  const hook = {
    quiet: "One last ride before winter.",
    warm: "Who would you take on the last ride down?",
    cinematic: "Snow on the ridge. A light in the cabin.",
    bold: "Last ride. Then the line closes until spring.",
  }[draft.tone];
  const tags = kit.hashtags.join(" ");
  const sections: [string, string][] = [
    ["Short caption", `${hook}\n${name} · ${kind}`],
    ["Social post", `${name} · ${kind}\n\n${draft.topic}\n\n${tags}`],
    ["YouTube description", kit.description],
    ["Hashtags", tags],
    ["Press copy", `${name} · ${kind}\n\n${draft.topic}\n\n${background}\n\nRelease date: ${base.releaseDate}`],
    ["Credits", base.credits.map(c => `${c.role}: ${c.name}`).join("\n")],
  ];
  const groups: Record<string,string> = {
    "Short caption":"Social", "Social post":"Social", "Hashtags":"Social",
    "YouTube description":"YouTube", "Press copy":"Press", "Credits":"Press",
  };
  const all = [["YouTube titles", kit.titles.join("\n")], ...sections]
    .map(([label, body]) => `${label}\n${body}`).join("\n\n");
  const copyButton = (label: string, text: string) => (
    <button type="button" className="kit-copy" aria-disabled={busy}
      onClick={() => copy(label, text)} aria-label={feedback?.label === label && feedback.success ? `Copied ${label}` : `Copy ${label}`}>
      {feedback?.label === label && feedback.success ? "Copied" : "Copy"}
    </button>
  );

  const fallback = (label: string) => feedback?.label === label && !feedback.success &&
    <p className="kit-error">Clipboard blocked. Select the text manually or download the TXT file.</p>;

  return (
    <div className="kit-grid">
      <form onSubmit={write}>
        <label htmlFor="kit-topic">Release brief</label>
        <textarea ref={brief} id="kit-topic" aria-invalid={invalid} value={topic} maxLength={LIMITS.topic} rows={5}
          onChange={e => { setTopic(e.target.value); setInvalid(false); }} disabled={busy}
          aria-describedby={invalid ? "kit-error kit-limit" : "kit-limit"} />
        {invalid && <p className="kit-error" id="kit-error" role="alert">Enter at least three characters for the release brief.</p>}
        <p id="kit-limit">{topic.length} / {LIMITS.topic} characters</p>
        <fieldset disabled={busy}>
          <legend>Format</legend>
          {FORMATS.map(f => (
            <label key={f.value}>
              <input type="radio" name="format" checked={format === f.value} onChange={() => setFormat(f.value)} />
              <span>{f.label}</span>
            </label>
          ))}
        </fieldset>
        <fieldset disabled={busy}>
          <legend>Tone</legend>
          {TONES.map(t => (
            <label key={t.value}>
              <input type="radio" name="tone" checked={tone === t.value} onChange={() => setTone(t.value)} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>
        <button aria-disabled={busy} type="submit">{busy ? "Writing…" : "Update copy"}</button>
        <p role="status">{busy ? "Preparing drafts…" : kit.note || (kit.mode === "ai"
          ? "AI-assisted YouTube copy. Review before publishing."
          : "Drafts use release templates.")}</p>
      </form>
      <section aria-label="Drafts" aria-busy={busy}>
        <div className="kit-row">
          <h2>Drafts</h2>
          <button className="kit-copy" aria-disabled={busy} aria-label={feedback?.label === "all drafts" && feedback.success ? "Copied all" : "Copy all"} onClick={() => copy("all drafts", all)}>
            {feedback?.label === "all drafts" && feedback.success ? "Copied" : "Copy all"}
          </button>
          <a aria-disabled={busy} onClick={e => { if (busy) e.preventDefault(); }} download="last-lift.txt" href={`data:text/plain;charset=utf-8,${encodeURIComponent(all)}`}>Download ↓ TXT</a>
        </div>
        {fallback("all drafts")}
        <div className="draft-index" role="group" aria-label="Filter drafts">
          {["All","YouTube","Social","Press"].map(group =>
            <button key={group} aria-pressed={group === view} onClick={() => setView(group)}>{group}</button>
          )}
        </div>
        {view !== "All" && <p className="scope">Copy all and TXT include every draft.</p>}
        <article hidden={view !== "All" && view !== "YouTube"}>
          <h3>YouTube titles</h3>
          {kit.titles.map((t, i) => (
            <div key={i}>
              <div className="kit-row">
                <p>{t}<span>{t.length} characters{t.length > 50 ? " · May truncate on small screens" : ""}</span></p>
                {copyButton(`title ${i + 1}`, t)}
              </div>
              {fallback(`title ${i + 1}`)}
            </div>
          ))}
        </article>
        {sections.map(([label, text]) => (
          <article key={label} hidden={view !== "All" && groups[label] !== view}>
            <div className="kit-row"><h3>{label}</h3>{copyButton(label, text)}</div>
            {fallback(label)}
            <p>{text}</p>
          </article>
        ))}
      </section>
      <div className="kit-feedback" role="status">
        {feedback && (feedback.success ? `Copied ${feedback.label.toLowerCase()}.`
          : "Clipboard blocked. Select the text manually or download the TXT file.")}
      </div>
    </div>
  );
}
