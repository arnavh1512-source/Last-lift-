"use client";

import { useRef, useState } from "react";
import { release as r } from "@/content/release";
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

function Credits({indices}: {indices: number[]}) {
  return <dl>{indices.map(i => {
    const c = r.credits[i];
    return <div key={c.role}><dt>{c.role}</dt><dd>{c.name}</dd></div>;
  })}</dl>;
}

export default function Journey() {
  const sound = useRef<HTMLAudioElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [filmError, setFilmError] = useState("");
  const [frame, setFrame] = useState(0);
  const stills = r.credits.slice(0,5);
  const current = stills[frame];
  const nav = <><a href="#listen">Music</a><a href="#watch">Film</a><a href="#story">Story</a><a href="#premiere">Premiere</a></>;

  function toggle() {
    const audio = sound.current!;
    setError("");
    if (audio.paused) audio.play().catch(() => {
      if (audio.paused && !viewer.current?.open) setError("Audio unavailable. Try the preview in the music section.");
    });
    else audio.pause();
  }

  function watch() {
    sound.current?.pause();
    setFilmError("");
    viewer.current?.showModal();
    setOpen(true);
    if (!r.trailer.youtubeId && film.current) {
      film.current.currentTime = 0;
      film.current.play().catch(() => setFilmError("Use the video controls to start playback."));
    }
  }

  return <>
    <a className="skip" href="#listen">Skip to music</a>
    <main id="main">
      <section className="hero" aria-label="Last Lift">
        <img className="scene" fetchPriority="high" alt="A glowing orange cable car suspended above a snowy alpine valley at dusk" src="/media/alpine.webp"/>
        <header>
          <Mark/>
          <nav aria-label="Main">{nav}</nav>
          <button className="sound" onClick={toggle} aria-label={playing ? "Pause audio preview" : "Play audio preview"}>
            <span className={playing ? "bars active" : "bars"} aria-hidden="true"><i/><i/><i/><i/><i/></span>
            Sound {playing ? "on" : "off"}
          </button>
        </header>
        <div className="opening">
          <small>A single &amp; short film by {r.artist}</small>
          <h1>{r.title}</h1>
          <p>One final ride down the mountain.</p>
          <div className="actions">
            <button className="primary" onClick={toggle}><Play pause={playing}/>{playing ? "Pause" : "Listen now"}</button>
            <button className="secondary" onClick={watch}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path fill="currentColor" stroke="none" d="M10 7.7v8.6l6.5-4.3z"/></svg>
              Watch trailer
            </button>
          </div>
          {error && <span role="alert">{error}</span>}
        </div>
        <div className="base">
          <a href="#listen"><span aria-hidden="true">↓</span> Scroll to explore</a>
          <div className="altitude">
            <svg width="72" height="30" viewBox="0 0 72 30" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="m1 25 12-10 4 2L27 7l6 6L43 2l7 10 3-2 8 9 3-1 7 7M18 25l15-12 7 8 5-4 9 8M35 11l7-2 3 3 3-3"/>
            </svg>
            2,350 m <b/> Top station
          </div>
        </div>
      </section>
      <section className="spread" id="listen">
        <img loading="lazy" className="cover" src={r.cover.src} alt={r.cover.alt} width="1600" height="1600"/>
        <div>
          <small>The single · {r.facts[1].value}</small>
          <h2>{r.title}</h2>
          <p>{r.artist} recorded the song in a single night at the top station, with two microphones and the hum of the wheel.</p>
          <span id="preview-label" className="preview-label">Audio preview · {r.audio.seconds} seconds</span>
          <audio aria-labelledby="preview-label" id="preview" ref={sound} controls preload="none" src={r.audio.src}
            onPlay={()=> {setPlaying(true);setError("");}} onPause={()=>setPlaying(false)}
            onError={()=>{setPlaying(false);setError("Preview unavailable.");}}/>
          {error && <a href={r.audio.src}>Open audio file</a>}
          {r.listen.filter(l=>l.url.startsWith("https://")).map(l=><a className="stream" href={l.url} key={l.name}>{l.name} ↗</a>)}
          <Credits indices={[0,1,5]}/>
        </div>
      </section>
      <section id="watch">
        <div className="spread">
          <div>
            <small>The short film · {r.facts[2].value}</small>
            <h2>Last Lift</h2>
            <p>On the night the lifts close for winter, the operator takes the last cabin down alone. The camera rides with them.</p>
            <a className="note" href="#letter">Read the director’s note ↓</a>
          </div>
          <div id="credits"><Credits indices={[2,3,4]}/></div>
        </div>
        <button className="poster" onClick={watch}>
          <img loading="lazy" alt="" src={r.trailer.poster}/>
          <span><Play/> Watch trailer</span>
        </button>
      </section>
      <section id="story">
        <div className="spread">
          <div><small>Behind the scenes</small><h2>{r.intro.heading}</h2></div>
          <p>{r.intro.note}</p>
        </div>
        <figure>
          <img loading="lazy" src={current.still} alt={current.stillAlt}/>
          <figcaption>
            <button aria-label="Previous still" onClick={()=>setFrame((frame+stills.length-1)%stills.length)}>←</button>
            <span aria-live="polite">0{frame+1} / 05 &nbsp; · &nbsp; {current.note}</span>
            <button aria-label="Next still" onClick={()=>setFrame((frame+1)%stills.length)}>→</button>
          </figcaption>
        </figure>
        <article id="letter"><small>Director’s note</small>
          {r.letter.paragraphs.map(p=><p key={p}>{p}</p>)}
          <strong>{r.letter.name}</strong> &nbsp; / &nbsp; {r.letter.role}
        </article>
      </section>
      <Premiere/>
    </main>
    <footer><Mark/><nav aria-label="Footer">{nav}<a href="#credits">Credits</a><a href="#main">Back to top ↑</a></nav>
      <p>{r.footer.imprint}</p>
    </footer>
    <dialog ref={viewer} aria-label="Last Lift trailer" onClose={()=>{film.current?.pause();setOpen(false);}}>
      <button onClick={()=>viewer.current?.close()}>Close ×</button>
      {r.trailer.youtubeId ? open && <iframe title="Last Lift trailer" src={`https://www.youtube-nocookie.com/embed/${r.trailer.youtubeId}?autoplay=1`} allow="autoplay" allowFullScreen/> :
        <video ref={film} src={r.trailer.src} poster={r.trailer.poster} playsInline controls preload="none" aria-label="Silent trailer showing a cable car descending through falling snow" onError={()=>setFilmError("Trailer unavailable.")}/>}
      {filmError && <p role="alert">{filmError} <a href={r.trailer.src}>Open trailer</a></p>}
    </dialog>
  </>;
}
