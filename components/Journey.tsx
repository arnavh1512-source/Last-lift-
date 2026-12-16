"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { release as r } from "@/content/release";
import Listening from "./Listening";
import Screening from "./Screening";
import FieldNotes from "./FieldNotes";
import Premiere from "./Premiere";

function Mark() {
  return <a href="#main" className="brand" aria-label="Halden home">
    <svg width="49" height="31" viewBox="0 0 49 31" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M1 27 16 6l5 7M10 27 27 2l20 25H20l8-12 5 7"/>
    </svg>{r.artist}
  </a>;
}

function Play({pause = false}) {
  return <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d={pause ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M4 2.8q0-1.4 1.3-.7L18 9.3q1 .7 0 1.4L5.3 18Q4 18.7 4 17.3z"}/>
  </svg>;
}

function PreviewStatus({sound}: {sound: RefObject<HTMLAudioElement | null>}) {
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const player = sound.current!;
    const update = () => {
      setMuted(player.muted);
      setElapsed(Math.floor(player.currentTime));
      setActive(!player.paused);
      setLoading(!player.paused && player.readyState < 3);
    };
    const events = ["play","playing","pause","waiting","timeupdate","volumechange","error"];
    events.forEach(event => player.addEventListener(event,update));
    return () => events.forEach(event => player.removeEventListener(event,update));
  }, [sound]);
  const stamp = (seconds:number) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2,"0");
  return <div className="sound">
    <a href="#preview-controls" ><span className="sr-only">Audio preview controls </span>
      <span className={active && !loading && !muted ? "bars active" : "bars"} aria-hidden="true"><i/><i/><i/><i/><i/></span>
      {loading ? "Loading…" : active || elapsed ? stamp(elapsed) + " / " + stamp(r.audio.seconds) : "Sample · " + stamp(r.audio.seconds)}
    </a>
    {(active || muted || elapsed > 0) && <button onClick={() => {
      if (sound.current) sound.current.muted = !muted;
    }}>{muted ? "Unmute" : "Mute"}</button>}
  </div>;
}

export default function Journey() {
  const sound = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const nav = <><a href="#listen">Music</a><a href="#watch">Film</a><a href="#story">Story</a><a href="#premiere">Premiere</a></>;

  function toggle() {
    const audio = sound.current;
    if (!audio) return;
    setError("");
    if (!audio.paused) return audio.pause();
    audio.play().catch(reason => {
      if (reason.name !== "AbortError") setError("Unable to play the preview. Try the audio file below.");
    });
  }

  function watch() {
    sound.current?.pause();
    setOpen(true);
  }

  return <>
    <a className="skip" href="#preview-controls">Skip to music</a>
    <main id="main">
      <section className="hero" aria-label="Last Lift">
        <picture className="hero-photo"><source media="(max-aspect-ratio: 3/5)" srcSet="/media/ride/alpine-phone.webp"/><img className="scene" fetchPriority="high" alt="A glowing orange cable car suspended above a snowy alpine valley at dusk" src="/media/alpine.webp"/></picture>
        <div className="flurries" aria-hidden="true"/>
        <header>
          <Mark/>
          <nav aria-label="Main">{nav}</nav>
          <PreviewStatus sound={sound}/>
        </header>
        <div className="opening">
          <small>A single &amp; short film by {r.artist}</small>
          <h1>{r.title.split(" ")[0]} <em>{r.title.split(" ").slice(1).join(" ")}</em></h1>
          <p>One final ride down the mountain.</p>
          <div className="actions">
            <button className="primary" onClick={toggle}><Play pause={playing}/>{playing ? "Pause" : "Play preview"}</button>
            <button className="secondary" aria-haspopup="dialog" aria-description={r.trailer.youtubeId ? undefined : `Sample trailer · ${r.trailer.duration}`} onClick={watch}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M10 7.7v8.6l6.5-4.3z"/></svg>
              Watch trailer
            </button>
          </div>
          {error && <span className="audio-fallback"><a href={r.audio.src}>Open audio file ↗</a></span>}
        </div>
        <div className="base">
          <a href="#listen"><span className="down" aria-hidden="true">↓</span> <span className="explore">Explore</span></a>
          <div className="cable" aria-hidden="true">
            <svg viewBox="0 0 32 36" width="27" height="31" fill="none">
              <path d="M10 3h12M16 3v11" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="13" width="26" height="20" rx="4" fill="currentColor"/>
              <path d="M6 16h5v9H6zm7 0h6v9h-6zm8 0h5v9h-5z" fill="#071421"/>
            </svg>
          </div>
          <div className="altitude">
            <svg width="72" height="30" viewBox="0 0 72 30" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="m1 25 12-10 4 2L27 7l6 6L43 2l7 10 3-2 8 9 3-1 7 7M18 25l15-12 7 8 5-4 9 8M35 11l7-2 3 3 3-3"/>
            </svg>
            {r.descent.top.toLocaleString("en-US")} m <b/> Top station
          </div>
        </div>
      </section>
      <Listening audio={sound} playing={playing} toggle={toggle} error={error} viewing={open}
        onPlay={() => {setPlaying(true);setError("");}} onPause={() => setPlaying(false)}
        onError={() => {setPlaying(false);setError("Preview unavailable.");}}/>
      <Screening open={open} watch={watch} close={() => setOpen(false)}/>
      <FieldNotes/>
      <Premiere watchTrailer={watch}/>
    </main>
    <footer>
      <a href="#main" className="signoff" aria-label={r.footer.signoff + " – back to top"}>
        {r.footer.signoff} <span aria-hidden="true">↑</span>
      </a>
      <div className="colophon">
        <Mark/>
        <nav aria-label="Footer">{nav}<a href="#credits">Film credits</a></nav>
      </div>
      <p>{r.footer.imprint}</p>
      <p><a className="stream" href="/release-kit">Release kit</a></p>
    </footer>
  </>;
}
