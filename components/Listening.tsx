"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { release as r } from "@/content/release";
import "./listening.css";

type Props = {
  audio: RefObject<HTMLAudioElement | null>;
  playing: boolean;
  viewing: boolean;
  toggle: () => void;
  error: string;
  onPlay: () => void;
  onPause: () => void;
  onError: () => void;
};

// last-lift-preview.mp3 decoded with FFmpeg to mono PCM at 44.1 kHz.
// Mean absolute amplitude per 17,640 samples, normalized to the loudest window.
const amplitudes = [
  3,5,14,27,74,59,61,68,89,69,72,77,69,81,71,65,75,89,70,57,
  66,98,82,62,63,95,74,71,70,58,91,54,51,60,87,62,69,65,93,71,
  68,65,79,97,73,50,64,89,68,66,69,100,67,70,69,91,67,82,81,51,
  90,51,44,51,84,52,68,64,91,77,61,71,83,82,74,66,54,94,80,59,
  62,99,70,75,61,97,71,67,75,58,87,53,49,53,85,58,65,64,95,69,
  63,70,100,67,62,65,67,93,71,66,62,82,51,39,45,47,20,16,9,4,
];
const bars = amplitudes.map((v,i) => `M${i*4+2} ${50-v/2}v${v}`).join("");

function clock(t: number) {
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2,"0")}`;
}

export default function Listening({ audio, playing, viewing, toggle, error, onPlay, onPause, onError }: Props) {
  const controls = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState<number>(r.audio.seconds);
  const [muted, setMuted] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [away, setAway] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!controls.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      setAway(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(controls.current);
    // Instant anchor jumps can skip the observed area entirely.
    const syncPosition = () => {
      if (controls.current) setAway(controls.current.getBoundingClientRect().bottom <= 0);
    };
    window.addEventListener("hashchange", syncPosition);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", syncPosition);
    };
  }, []);

  useEffect(() => {
    if (viewing) setStarted(false);
  }, [viewing]);

  const percent = Math.min(100, time / duration * 100);
  const playButton = (
    <button className="ll-play" onClick={toggle} aria-label={playing ? "Pause preview" : "Play preview"}>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 2L18 10L5 18Z"}/>
      </svg>
    </button>
  );

  return (
    <section className="spread" id="listen" aria-labelledby="single-title">
      <div className="sleeve"><img loading="lazy" fetchPriority="low" className="cover" srcSet="/media/ride/sleeve.webp 480w, /media/ride/departure-tall.webp 941w" sizes="(max-width:760px) 30vw, 45vw" src="/media/ride/departure-tall.webp" alt="A cabin leaves the lamp-lit platform above the valley" width="1600" height="1600" /><span aria-hidden="true">Last <em>Lift</em></span></div>
      <div>
        <small>{r.title} · {r.facts[1].value}</small>
        <h2 id="single-title">The <em>single</em></h2>
        <p>{r.artist} recorded the song in a single night at the top station, with two microphones and the hum of the wheel.</p>
        <audio id="preview" ref={audio} preload="metadata" src={r.audio.src}
          onLoadedMetadata={e => {
            const length = e.currentTarget.duration;
            if (Number.isFinite(length) && length > 0) setDuration(length);
          }}
          onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
          onVolumeChange={e => setMuted(e.currentTarget.muted)}
          onPlay={() => { setStarted(true); onPlay(); }}
          onPlaying={() => setWaiting(false)}
          onWaiting={() => setWaiting(true)}
          onPause={() => { setWaiting(false); onPause(); }}
          onEnded={() => { setStarted(false); onPause(); }}
          onError={() => { setWaiting(false); setStarted(false); onError(); }}
        />
        <div ref={controls} className="ll-controls" id="preview-controls" tabIndex={-1}>
          <div className="ll-status">
            <span className="preview-label" role="status">{waiting && playing ? "Buffering…" : "Sample audio"}</span>
            <span>{clock(time)} / {clock(duration)}</span>
          </div>
          <div className="ll-strip">
            {playButton}
            <div className="ll-wave">
              <svg viewBox="0 0 480 100" preserveAspectRatio="none" strokeWidth="2.5" aria-hidden="true">
                <path d={bars} stroke="currentColor"/>
                <path d={bars} stroke="var(--orange)" style={{clipPath:`inset(0 ${100-percent}% 0 0)`}}/>
              </svg>
              <i style={{left: `${percent}%`}}/>
              <input aria-label="Seek audio preview" type="range" value={time} min="0" max={duration} step="0.1" onKeyDown={e => {
                  if (!audio.current || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
                  e.preventDefault();
                  audio.current.currentTime = Math.min(duration, Math.max(0, time + (["ArrowRight","ArrowUp"].includes(e.key) ? 1 : -1)));
                  setTime(audio.current.currentTime);
                }}
                aria-valuetext={`${Math.floor(time)} seconds of ${Math.floor(duration)}`}
                onChange={e => {
                  const t = e.currentTarget.valueAsNumber;
                  if (audio.current) {
                    audio.current.currentTime = t;
                  }
                  setTime(t);
                }}
              />
            </div>
            <button className="ll-mute" aria-label={muted ? "Unmute preview" : "Mute preview"}
              onClick={() => { if (audio.current) audio.current.muted = !audio.current.muted; }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d="M3 9h4l5-4v14l-5-4H3z"/>
                <path d={muted ? "M16 10l5 5m0-5-5 5" : "M16 8q4 4 0 8m3-11q7 7 0 14"}/>
              </svg>
            </button>
          </div>
        </div>
        {error && <div className="ll-error" role="alert">{error} <a className="stream" href={r.audio.src}>Open audio file</a></div>}
        {r.listen.filter(l => l.url.startsWith("https://")).map(l => <a className="stream" href={l.url} key={l.name}>{l.name} ↗</a>)}
        <dl>{[0,1,5].map(i => {
          const c = r.credits[i];
          return <div key={c.role}><dt>{c.role}</dt><dd>{c.name}</dd></div>;
        })}</dl>
      </div>
      {started && away && !viewing && !error && (
        <aside className="ll-dock" aria-label="Sample audio">
          <a href="#preview-controls" aria-label={r.title + " – return to the full audio player"}>
            <img src="/media/ride/sleeve.webp" width="44" height="44" alt="" />
            <span>{r.title}<br/><span>{clock(time)} / {clock(duration)}</span></span>
          </a>
          {muted && <button className="dock-unmute" onClick={() => {
            if (audio.current) audio.current.muted = false;
          }}>Unmute</button>}
          {playButton}
          <button aria-label="Stop preview and close player" onClick={() => {
            audio.current?.pause();
            if (audio.current) audio.current.currentTime = 0;
            setStarted(false);
          }}>×</button>
        </aside>
      )}
    </section>
  );
}
