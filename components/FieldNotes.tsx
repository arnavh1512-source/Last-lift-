"use client";

import { useRef, useState } from "react";
import { release as r } from "@/content/release";
import "./field-notes.css";

const frames = [
  { title: "The top station", detail: r.credits[0].note },
  { title: "Halfway down", detail: r.credits[1].note },
  { title: "The snowline", detail: r.credits[2].note },
  { title: "Above the valley", detail: r.credits[3].note },
  { title: "First snow", detail: r.credits[4].note },
];

export default function FieldNotes() {
  const [index, setIndex] = useState(0);
  const start = useRef<{x:number; y:number} | null>(null);
  const credit = r.credits[index];
  function move(step: number) {
    setIndex(i => (i + step + frames.length) % frames.length);
  }
  return <section id="story" aria-labelledby="story-heading">
    <div className="spread">
      <div><small>Behind the scenes</small><h2 id="story-heading">{r.intro.heading}</h2></div>
      <p>A week after the recording, the crew returned to the same cable. They had one cabin, one week and only the light from its three windows.</p>
    </div>
    <figure aria-label="The descent in five illustrations" aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          const step = e.key === "ArrowLeft" ? -1 : 1;
          const strip = (e.target as HTMLElement).closest(".filmstrip");
          if (strip) {
            const buttons = Array.from(strip.querySelectorAll("button"));
            const from = buttons.indexOf(e.target as HTMLButtonElement);
            const next = (from + step + frames.length) % frames.length;
            buttons[next].focus();
            setIndex(next);
            return;
          }
          move(step);
        }
      }}>
      <div className="contact-sheet">
      <div className="frames"
        onTouchStart={e => {
          const t = e.touches[0];
          start.current = e.touches.length === 1 ? {x:t.clientX,y:t.clientY} : null;
        }}
        onTouchCancel={() => {start.current = null;}}
        onTouchEnd={e => {
          const point = start.current;
          start.current = null;
          if (!point || e.touches.length) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - point.x;
          if (Math.abs(dx) > Math.max(42, Math.abs(t.clientY-point.y)*1.5)) move(dx < 0 ? 1 : -1);
        }}>
        {frames.map((frame,i) => <img key={frame.title} loading="lazy" decoding="async"
          alt={r.credits[i].stillAlt} src={r.credits[i].still} aria-hidden={i!==index}/>)}
      </div>
      <div className="filmstrip" role="group" aria-label="Choose a still">
        {frames.map((frame,i) => <button key={frame.title} aria-label={frame.title}
          aria-pressed={index === i} onClick={() => setIndex(i)}>
          <img loading="lazy" alt="" src={r.credits[i].still}/>
        </button>)}
      </div>
      </div>
      <figcaption>
        <div className="flip">
          <button aria-label="Previous still" onClick={()=>move(-1)}>←</button>
          <span>0{index+1} / 0{frames.length}</span>
          <button aria-label="Next still" onClick={()=>move(1)}>→</button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <small>Production notes</small>
          <h3>{frames[index].title}</h3>
          <p>{frames[index].detail}.</p>
          <strong>{credit.name}</strong>
          <div>{credit.role}</div>
        </div>
      </figcaption>
    </figure>
    <article id="letter">
      <div>
        <small>From the cabin</small>
        <h2>Director’s note</h2>
        <p>{r.letter.name}</p>
      </div>
      <div>{r.letter.paragraphs.slice(0,-1).map(p=><p key={p}>{p}</p>)}</div>
      <blockquote>“{r.letter.paragraphs.at(-1)}”<cite>— {r.letter.name}, {r.letter.role}</cite></blockquote>
    </article>
  </section>;
}
