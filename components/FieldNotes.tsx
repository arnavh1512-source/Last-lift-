"use client";

import { useEffect, useRef, useState } from "react";
import { release as r } from "@/content/release";
import RideImage from "./RideImage";
import "./field-notes.css";

const frames = [
  ["departure", "The top station", "The last cabin leaves the lamp-lit platform."],
  ["halfway", "Halfway down", "A single orange cabin hangs over a sea of mist."],
  ["snowline", "The snowline", "Fresh snow catches the light from the cabin windows."],
  ["valley", "Above the valley", "Street lamps trace a curve between snow-covered roofs."],
  ["arrival", "Arrival", "The cabin hangs just above the valley platform."],
] as const;

const last = frames.length - 1;
const { top, valley } = r.descent;
const metres = (n: number) => Math.round(n).toLocaleString("en-US") + " m";

export default function FieldNotes() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const altitude = useRef<HTMLSpanElement>(null);
  const start = useRef<{x:number; y:number} | null>(null);
  const [index, setIndex] = useState(0);
  const [near, setNear] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      observer.disconnect();
    }, {rootMargin: "100% 0px"});
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 540px)");
    const sync = () => setMoving(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!moving) return;
    const line = track.current!;
    const screen = stage.current!;
    const shots = screen.querySelectorAll<HTMLElement>(".shot");
    let pending = 0;
    function paint() {
      pending = 0;
      const distance = line.offsetHeight - screen.offsetHeight;
      const progress = Math.min(1, Math.max(0, -line.getBoundingClientRect().top / distance));
      const position = progress * last;
      setIndex(Math.round(position));
      altitude.current!.textContent = metres(top - (top - valley) * progress);
      // Only the incoming frame fades. Keep the outgoing shot opaque under it.
      shots.forEach((shot, i) => {
        const local = position - i;
        const opacity = local < -0.72 || local > 0.72 ? 0 : Math.min(1, (local + 0.72) / 0.44);
        shot.style.setProperty("--visibility", String(opacity));
        if (opacity) shot.style.setProperty("--zoom", String(1 + (local + .72) * .042));
      });
    }
    function schedule() { if (!pending) pending = requestAnimationFrame(paint); }
    paint();
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(pending);
    };
  }, [moving]);

  function go(i: number) {
    const line = track.current!;
    const span = line.offsetHeight - stage.current!.offsetHeight;
    window.scrollTo({top: window.scrollY + line.getBoundingClientRect().top + span * i / last, behavior:"instant"});
  }
  function move(step: number) { go((index + step + frames.length) % frames.length); }

  return <section id="story" aria-labelledby="story-heading">
    <div className="story-head">
      <div><h2 id="story-heading">The <em>descent</em></h2><div className="route">{metres(top)}<i/>{metres(valley)}</div></div>
      <p>A week after the recording, the crew returned to the same cable. From the platform, they could see the cabin’s amber glow through the curved row of windows.</p>
    </div>
    <div className={moving ? "ride moving" : "ride"} ref={track}>
      <div className="stage" ref={stage} role="group" aria-label="The descent in five stills"
        onKeyDown={e => {
          if (!moving || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
          e.preventDefault();
          const next = (index + (e.key === "ArrowLeft" ? -1 : 1) + frames.length) % frames.length;
          go(next);
          if ((e.target as HTMLElement).closest(".strip"))
            stage.current!.querySelectorAll<HTMLButtonElement>(".strip button")[next].focus({preventScroll:true});
        }}
        onTouchStart={e => {
          const t = e.touches[0];
          start.current = e.touches.length === 1 ? {x:t.clientX,y:t.clientY} : null;
        }}
        onTouchCancel={() => {start.current = null;}}
        onTouchEnd={e => {
          const point = start.current;
          start.current = null;
          if (!moving || !point || e.touches.length) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - point.x;
          if (Math.abs(dx) > Math.max(42, Math.abs(t.clientY-point.y)*1.5)) move(dx < 0 ? 1 : -1);
        }}>
        {frames.map(([shot,title,alt],i) => <div key={shot} className="shot" aria-hidden={moving && index!==i}>
          {near ? <RideImage shot={shot} alt={alt}/> : <div className="reserve"/>}
          {!moving && <div className="still-note">
            <h3>{title}</h3><p>{r.credits[i].note} · {r.credits[i].name}</p>
          </div>}
        </div>)}
        {moving && <>
          <div className="readout" aria-hidden="true"><span ref={altitude}/><i/>0{index+1} / 05</div>
          <div className="shot-info">
            <div aria-live="polite" aria-atomic="true">
              <h3>{frames[index][1]}</h3>
              <p>{r.credits[index].note} · {r.credits[index].name}</p>
            </div>
            <div className="transport">
              <button aria-label="Previous still" onClick={()=>move(-1)}>←</button>
              <div className="strip">
                {frames.map(([shot,title],i)=><button key={shot} aria-label={title} aria-pressed={index===i} onClick={()=>go(i)}>
                  {near && <img loading="lazy" alt="" src={`/media/ride/${shot}-thumb.webp`}/>}
                </button>)}
              </div>
              <button aria-label="Next still" onClick={()=>move(1)}>→</button>
            </div>
          </div>
        </>}
      </div>
    </div>
    <article id="letter">
      <div>
        <small>From the cabin</small>
        <h2>Director’s <em>note</em></h2>
        <p>{r.letter.name}</p>
      </div>
      <div>{r.letter.paragraphs.slice(0,-1).map(p=><p key={p}>{p}</p>)}</div>
      <blockquote>“{r.letter.paragraphs.at(-1)}”<cite>— {r.letter.name}, {r.letter.role}</cite></blockquote>
    </article>
  </section>;
}
