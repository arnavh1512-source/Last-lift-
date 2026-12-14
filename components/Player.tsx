"use client";

import { useEffect, useRef, useState } from "react";
import SwapText from "./SwapText";
import Waveform from "./Waveform";

function time(s: number) {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

export default function Player({ src, title, artist, label, seconds }: { src: string; title: string; artist: string; label: string; seconds: number }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(0);
  const [length, setLength] = useState(seconds);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const onTime = () => setNow(a.currentTime);
    const onMeta = () => setLength(a.duration || seconds);
    const onEnd = () => setPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnd);
    };
  }, [seconds]);

  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  const pct = length ? (now / length) * 100 : 0;

  return (
    <div className="player">
      <audio ref={audio} src={src} preload="metadata" />
      <Waveform audio={audio} playing={playing} />
      <button type="button" className="player-button" onClick={toggle} aria-label={playing ? `Pause ${title}` : `Play ${title}`} aria-pressed={playing}>
        {/* Icon swap from transitions.dev: the two icons share one slot and cross-blur. */}
        <span className="t-icon-swap" data-state={playing ? "b" : "a"} aria-hidden="true">
          <svg className="t-icon" data-icon="a" viewBox="0 0 24 24" width="22" height="22">
            <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
          </svg>
          <svg className="t-icon" data-icon="b" viewBox="0 0 24 24" width="22" height="22">
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
          </svg>
        </span>
        <SwapText>{playing ? "Pause" : `Play the ${label.toLowerCase()}`}</SwapText>
      </button>
      <div className="player-track">
        <label className="visually-hidden" htmlFor="scrub">
          Position in the {label.toLowerCase()} of {title} by {artist}
        </label>
        <input
          id="scrub"
          type="range"
          min={0}
          max={Math.max(1, Math.round(length))}
          step={0.1}
          value={now}
          onChange={(e) => {
            const a = audio.current;
            if (a) a.currentTime = Number(e.target.value);
            setNow(Number(e.target.value));
          }}
          style={{ "--pct": `${pct}%` } as React.CSSProperties}
        />
        <p className="player-time">
          <span>{time(now)}</span>
          <span>{time(length)}</span>
        </p>
      </div>
    </div>
  );
}
