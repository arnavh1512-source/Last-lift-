"use client";

import { useState } from "react";
import SwapText from "./SwapText";
import DecryptedText from "./react-bits/DecryptedText";
import { demoKit, FORMATS, TONES, LIMITS, type Format, type Kit, type KitRequest, type Tone } from "@/lib/launchKit";

type Base = Omit<KitRequest, "topic" | "format" | "tone">;

function fit(t: string) {
  if (t.length <= 50) return "Shows in full on phones.";
  if (t.length <= 70) return "Shows in full on desktop.";
  return "Cut short in search results.";
}

export default function LaunchKit({ base, defaultTopic }: { base: Base; defaultTopic: string }) {
  const [topic, setTopic] = useState(defaultTopic);
  const [format, setFormat] = useState<Format>("both");
  const [tone, setTone] = useState<Tone>("quiet");
  const [kit, setKit] = useState<Kit>(() => demoKit({ ...base, topic: defaultTopic, format: "both", tone: "quiet" }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string>("");
  const [round, setRound] = useState(0);

  async function write(e: React.FormEvent) {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setError("Describe the release in a few words first.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/launch-kit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, format, tone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setKit(data as Kit);
    } catch {
      // No server (a static preview) or no network: write it from the templates instead.
      setKit({ ...demoKit({ ...base, topic, format, tone }), note: "Written from the templates, because the AI service could not be reached." });
    } finally {
      setBusy(false);
      setRound((r) => r + 1);
    }
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1600);
    } catch {
      setCopied("");
    }
  }

  const allText = [kit.titles[0], "", kit.description, "", kit.hashtags.join(" ")].join("\n");

  return (
    <>
      <form className="kit-form" onSubmit={write} aria-describedby="kit-mode">
        <label htmlFor="kit-topic">What is the release about?</label>
        <textarea
          id="kit-topic"
          value={topic}
          maxLength={LIMITS.topic}
          rows={3}
          onChange={(e) => setTopic(e.target.value)}
          aria-describedby="kit-topic-limit"
        />
        <p id="kit-topic-limit" className="kit-hint">
          {topic.length} of {LIMITS.topic} characters
        </p>
        <div className="kit-row">
          <fieldset>
            <legend>Upload</legend>
            <div className="chips">
              {FORMATS.map((f) => (
                <label key={f.value} className="chip">
                  <input type="radio" name="format" value={f.value} checked={format === f.value} onChange={() => setFormat(f.value)} />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Tone</legend>
            <div className="chips">
              {TONES.map((t) => (
                <label key={t.value} className="chip">
                  <input type="radio" name="tone" value={t.value} checked={tone === t.value} onChange={() => setTone(t.value)} />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="kit-actions">
          <button type="submit" className="button button-accent" disabled={busy}>
            <SwapText>{busy ? "Writing…" : "Write the launch copy"}</SwapText>
          </button>
          <button type="button" className="button button-light" onClick={() => copy("all", allText)}>
            <SwapText>{copied === "all" ? "Copied" : "Copy all"}</SwapText>
          </button>
        </div>
        <p id="kit-mode" className="kit-hint" role="status">
          <SwapText>
            {busy
              ? "Writing the titles, the description and the hashtags."
              : error ||
                kit.note ||
                (kit.mode === "ai" ? "Written by AI just now. Read it before you paste it." : "Demo copy from templates. Add an API key to have AI write it.")}
          </SwapText>
        </p>
      </form>

      <ul className="slips" key={round} aria-label="Launch copy">
        {kit.titles.slice(0, 3).map((t, i) => (
          <li key={`t${i}`} className="slip slip-title" style={{ "--h": `${30 + i * 4}svh` } as React.CSSProperties}>
            <p className="slip-head">Title</p>
            <p className="slip-dots" aria-hidden="true">
              · · · · · · · · · · · ·
            </p>
            <p className="slip-body">
              <DecryptedText text={t} animateOn="view" sequential revealDirection="start" speed={28} useOriginalCharsOnly encryptedClassName="slip-scramble" />
            </p>
            <p className="slip-meta">{t.length} characters. {fit(t)}</p>
            <button type="button" className="slip-copy" onClick={() => copy(`t${i}`, t)} aria-label={`Copy title ${i + 1}`}>
              <SwapText>{copied === `t${i}` ? "Copied" : "Copy"}</SwapText>
            </button>
          </li>
        ))}
        <li className="slip slip-desc" style={{ "--h": "44svh" } as React.CSSProperties}>
          <p className="slip-head">Description</p>
          <p className="slip-dots" aria-hidden="true">
            · · · · · · · · · · · ·
          </p>
          <p className="slip-body slip-pre">{kit.description}</p>
          <button type="button" className="slip-copy" onClick={() => copy("d", kit.description)} aria-label="Copy the description">
            <SwapText>{copied === "d" ? "Copied" : "Copy"}</SwapText>
          </button>
        </li>
        <li className="slip slip-tags" style={{ "--h": "28svh" } as React.CSSProperties}>
          <p className="slip-head">Hashtags</p>
          <p className="slip-dots" aria-hidden="true">
            · · · · · · · · · · · ·
          </p>
          <p className="slip-body">{kit.hashtags.join(" ")}</p>
          <p className="slip-meta">The first three show above the title</p>
          <button type="button" className="slip-copy" onClick={() => copy("h", kit.hashtags.join(" "))} aria-label="Copy the hashtags">
            <SwapText>{copied === "h" ? "Copied" : "Copy"}</SwapText>
          </button>
        </li>
        <li className="slip slip-more" style={{ "--h": "36svh" } as React.CSSProperties}>
          <p className="slip-head">More titles</p>
          <p className="slip-dots" aria-hidden="true">
            · · · · · · · · · · · ·
          </p>
          {kit.titles.slice(3).map((t, i) => (
            <p key={i} className="slip-body">
              {t}
            </p>
          ))}
        </li>
      </ul>
    </>
  );
}
