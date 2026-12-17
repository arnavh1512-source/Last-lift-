import type { CSSProperties } from "react";
import { release as r } from "@/content/release";
import HomeEffects from "./HomeEffects";

// The ride frames reused by the credits, in credit order, and a short line under each card.
const frames = ["departure", "halfway", "snowline", "window", "valley", "arrival"];
const alts = ["The top station: the last cabin leaves the lamp-lit platform", "The cabin halfway down over a sea of mist", "Snowy pines and the cabin at the snowline", "The view through the cabin window", "The cabin above the valley’s lit chalets", "The cabin hanging above the valley platform"];
const feet = ["The single, 3:52", "Recorded at 2,350 m", "The film, 4:10", "Shot from the operator’s window", "One continuous descent", "The last chorus meets the valley"];

function Marked({ text, phrase }: { text: string; phrase: string }) {
  const at = text.indexOf(phrase);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<span className="mark">{phrase}</span>{text.slice(at + phrase.length)}</>;
}

export default function Home() {
  return <>

<a className="skip" href="#main">Skip to content</a>

<header className="hero" id="top">
  <div className="sky">
  <picture>
    <source media="(max-width: 640px)" srcSet="/media/site/alpine-phone.webp" />
    <img src="/media/site/alpine.webp" width="1600" height="900" alt="A glowing orange cable car above a snowy alpine valley at night" fetchPriority="high" />
  </picture>
  <canvas className="snow" aria-hidden="true"></canvas>
  <div className="topbar">
    <a className="wordmark" href="#top" aria-label="Halden, back to top">
      <svg width="34" height="22" viewBox="0 0 49 31" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M1 27 16 6l5 7M10 27 27 2l20 25H20l8-12 5 7"/></svg>Halden
    </a>
    <a className="text-link" href="#premiere">Premiere<span>: to be announced</span></a>
  </div>

  <div className="masthead">
    <h1><span className="mask-line"><span>{r.title}</span></span></h1>
    <p>{r.summary}</p>
  </div>
  </div>

  <nav className="folders" aria-label="Sections">
    <a className="folder f-premiere" href="#premiere" style={{"--n": "0"} as CSSProperties}><span className="tab">Premiere</span></a>
    <a className="folder f-letter" href="#letter" style={{"--n": "1"} as CSSProperties}><span className="tab">Director’s letter</span></a>
    <a className="folder f-ride" href="#ride" style={{"--n": "2"} as CSSProperties}><span className="tab">The ride</span></a>
    <a className="folder f-music" href="#music" style={{"--n": "3"} as CSSProperties}><span className="tab">The single</span></a>
    <div className="folder f-film" id="film" style={{"--n": "4"} as CSSProperties}>
      <span className="tab">The film</span>
      <div className="ticket">
        <figure className="ticket-media">
          <video muted loop playsInline autoPlay preload="metadata" poster="/media/site/loop-poster.jpg" aria-label="Looping clip from the trailer: the lit cabin leaves the top station over a snowy valley">
            <source src="/media/site/loop.mp4" type="video/mp4" />
          </video>
          <figcaption>From the trailer</figcaption>
        </figure>
        <div className="ticket-body">
          <h2>One ride, single journey</h2>
          <dl className="route">
            <dt>From</dt><dd>Top station, 2,350 m</dd>
            <dt>To</dt><dd>The valley, 840 m</dd>
            <dt>Ride</dt><dd>4 min 10 s, the length of the film</dd>
            <dt>Last run</dt><dd>Second Sunday of November</dd>
          </dl>
          <div className="ticket-actions">
            <button className="btn btn-cabin" type="button" data-play>
              <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path className="ico" d="M4 2.8q0-1.4 1.3-.7L18 9.3q1 .7 0 1.4L5.3 18Q4 18.7 4 17.3z"/></svg>
              <span data-play-label>Play the single</span>
            </button>
            <button className="btn btn-ink" type="button" data-trailer aria-haspopup="dialog">Watch trailer · 0:24</button>
          </div>
        </div>
        <div className="stub-col">
          <div><b>Admit one</b><span>Last run of the season</span></div>
          <span className="hole-punch" aria-hidden="true"></span>
          <span className="valid" data-valid>Punched when you press play</span>
        </div>
      </div>
    </div>
  </nav>
</header>

<main id="main">

  <section className="window-scene" id="window" aria-labelledby="window-title">
    <div className="window-stage">
      <div className="window-box">
        <div className="glass">
          <video muted loop playsInline preload="metadata" poster="/media/site/trailer-poster.jpg" data-scene-video aria-label="The trailer, playing silently through the cabin window: the lit cabin descends over the snowy valley">
            <source src="/media/site/trailer.mp4" type="video/mp4" />
          </video>
        </div>
        <img className="frame" src="/media/site/window-frame.webp" width="1600" height="682" alt="" aria-hidden="true" />
      </div>
      <p className="window-hint" aria-hidden="true">Keep scrolling to go through the window.</p>
      <div className="window-copy">
        <div className="say">
          <h2 id="window-title">Shot from this window</h2>
          <p>The whole film was made from inside the cabin, at the speed it really travels. Four minutes and ten seconds, top to bottom.</p>
        </div>
        <button className="btn btn-cabin" type="button" data-trailer aria-haspopup="dialog">Watch the trailer with sound</button>
      </div>
    </div>
  </section>

  <section className="music reveal" id="music" aria-labelledby="music-title">
    <div className="plate">
      <figure className="record reveal-part" style={{"--i": "0"} as CSSProperties}>
        <img src="/media/site/cover.webp" width="1000" height="1000" alt="Cover of Last Lift: a lit cable car crossing snowy ridges at dusk" loading="lazy" />
        <span className="hole" aria-hidden="true"></span>
      </figure>
    </div>
    <div className="music-text">
      <div className="tabs reveal-part" style={{"--i": "1"} as CSSProperties} role="tablist" aria-label="About the single">
        <button role="tab" id="t-single" aria-controls="p-single" aria-selected="true">The single</button>
        <button role="tab" id="t-preview" aria-controls="p-preview" aria-selected="false" tabIndex={-1}>The recording</button>
        <button role="tab" id="t-listen" aria-controls="p-listen" aria-selected="false" tabIndex={-1}>Where to listen</button>
      </div>

      <div className="reveal-part" style={{"--i": "2"} as CSSProperties}>
        <div className="panel" role="tabpanel" id="p-single" aria-labelledby="t-single">
          <h2 id="music-title">Last Lift, 3:52</h2>
          <p>Recorded in a single night in the staff room of the top station, with two microphones and the hum of the cable wheel underneath.</p>
        </div>
        <div className="panel" role="tabpanel" id="p-preview" aria-labelledby="t-preview" hidden>
          <h2>Two microphones, one night</h2>
          <p>Mira Sato set one microphone by the piano and one by the drive wheel, so the hum of the cable runs under the whole song. Mastered by Jules Arden to stay as quiet as the mountain.</p>
        </div>
        <div className="panel" role="tabpanel" id="p-listen" aria-labelledby="t-listen" hidden>
          <h2>Out on release day</h2>
          <ul className="stream-list">
            {r.listen.map(l => <li key={l.name}>{l.url ? <a className="text-link" href={l.url}>{l.name}</a> : l.name} <span>{l.url ? "Listen" : "Link on release"}</span></li>)}
          </ul>
        </div>
      </div>

      <div className="player reveal-part" style={{"--i": "3"} as CSSProperties}>
        <div className="wave">
          <canvas data-wave aria-hidden="true"></canvas>
          <input type="range" min="0" max="48" step="0.1" defaultValue="0" aria-label="Seek the 48-second preview" data-seek />
        </div>
        <div className="times"><span data-elapsed>0:00</span><span>0:48 preview of 3:52</span></div>
      </div>
      <div className="cells reveal-part" style={{"--i": "4"} as CSSProperties}>
        <button className="cell btn-ink" type="button" data-play><span data-play-label>Play the single</span> <small>0:48 preview</small></button>
        <a className="cell btn-tone" href="/media/site/preview.mp3" download="last-lift-preview.mp3">Download preview <small>MP3</small></a>
      </div>
    </div>
  </section>

  <section className="intro reveal" id="story" aria-labelledby="story-title">
    <div className="wrap">
      <div className="intro-row">
        <h2 id="story-title"><span className="mask-line reveal-line"><span>One night, one line</span></span></h2>
        <p className="reveal-part" style={{"--i": "1"} as CSSProperties}>The song was recorded in a single night at the top station. The film was shot on the same cable a week later, from the operator’s window on the way down.</p>
      </div>
      <div className="facts reveal-part" style={{"--i": "2"} as CSSProperties}>
        <div className="fact"><b>To be announced</b><span>Release date</span></div>
        <div className="fact"><b data-count="232" data-clock>3:52</b><span>The single</span></div>
        <div className="fact"><b data-count="250" data-clock>4:10</b><span>The short film</span></div>
        <div className="fact"><b data-count="2350" data-suffix=" m">2,350 m</b><span>The top station, where it was recorded</span></div>
      </div>
      <div className="intro-picture">
        <p className="aside reveal-part" style={{"--i": "3"} as CSSProperties}>Every shot was taken from inside the cabin, by the warm light of its ceiling lamps.</p>
        <figure className="reveal-part" style={{"--i": "4"} as CSSProperties}>
          <img src="/media/site/window.webp" width="1400" height="597" alt="The view through the cabin's orange window frame: snowy pines and the lit road in the valley" loading="lazy" />
          <figcaption>The operator’s window, halfway down.</figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section className="ride section reveal" id="ride" aria-labelledby="ride-title">
    <div className="wrap">
      <div className="ride-head">
        <h2 id="ride-title"><span className="mask-line reveal-line"><span>Ride the line down</span></span></h2>
        <p className="reveal-part" style={{"--i": "1"} as CSSProperties}>Drag the cabin from the top station to the valley, or let the preview carry it down. The real ride takes as long as the film: four minutes and ten seconds.</p>
      </div>

      <div className="viewer reveal-part" style={{"--i": "2"} as CSSProperties}>
        <figure className="screen drift" aria-live="off">
          <img data-a data-frame="departure" src="/media/site/departure.webp" width="1400" height="597" alt="The top station: the last cabin leaves the lamp-lit platform" />
          <img data-b className="out" width="1400" height="597" alt="" aria-hidden="true" />
        </figure>
        <div className="readout">
          <div>
            <p className="sr-only" aria-live="polite" data-announce></p>
            <div className="alt" aria-hidden="true"><span data-alt>2,350</span><small>m</small></div>
            <h3 data-place>The top station</h3>
            <p data-caption>The last cabin leaves the lamp-lit platform.</p>
          </div>
          <p>Altitude above sea level, falling 1,510 m along the cable.</p>
        </div>
      </div>
      <div className="ride-controls">
        <button className="btn btn-cabin ride-play" type="button" data-ride aria-pressed="false">Ride it down with the song</button>
        <input type="range" min="0" max="250" step="1" defaultValue="0" data-ride-range aria-label="Position on the ride, in seconds" aria-valuetext="0:00, top station, 2,350 metres" />
        <output data-ride-time>0:00 / 4:10</output>
      </div>

      <div className="tiles" role="group" aria-label="Five frames from the ride">
        <button className="tile reveal-part" style={{"--i": "3"} as CSSProperties} type="button" data-t="0" aria-pressed="true">
          <img src="/media/site/departure-tall.webp" width="720" height="1279" alt="" loading="lazy" />
          <span className="strip"><span className="row"><span>2,350 m</span><span>0:00</span></span><span className="name">The top station</span></span>
        </button>
        <button className="tile reveal-part" style={{"--i": "4"} as CSSProperties} type="button" data-t="60" aria-pressed="false">
          <img src="/media/site/halfway-tall.webp" width="720" height="1279" alt="" loading="lazy" />
          <span className="strip"><span className="row"><span>1,988 m</span><span>1:00</span></span><span className="name">Halfway down</span></span>
        </button>
        <button className="tile reveal-part" style={{"--i": "5"} as CSSProperties} type="button" data-t="120" aria-pressed="false">
          <img src="/media/site/snowline-tall.webp" width="720" height="1281" alt="" loading="lazy" />
          <span className="strip"><span className="row"><span>1,625 m</span><span>2:00</span></span><span className="name">The snowline</span></span>
        </button>
        <button className="tile reveal-part" style={{"--i": "6"} as CSSProperties} type="button" data-t="190" aria-pressed="false">
          <img src="/media/site/valley-tall.webp" width="720" height="1279" alt="" loading="lazy" />
          <span className="strip"><span className="row"><span>1,202 m</span><span>3:10</span></span><span className="name">Above the valley</span></span>
        </button>
        <button className="tile reveal-part" style={{"--i": "7"} as CSSProperties} type="button" data-t="250" aria-pressed="false">
          <img src="/media/site/arrival-tall.webp" width="720" height="1279" alt="" loading="lazy" />
          <span className="strip"><span className="row"><span>840 m</span><span>4:10</span></span><span className="name">Arrival</span></span>
        </button>
      </div>
    </div>
  </section>

  <section className="letter reveal" id="letter" aria-labelledby="letter-title">
    <article className="sheet reveal-part" style={{"--i": "0"} as CSSProperties}>
      <h2 id="letter-title">A note from the director</h2>
      {r.letter.paragraphs.map((p, i) => <p key={i}>{i === 2 ? <Marked text={p} phrase="Four minutes and ten seconds is how long the ride takes" /> : p}</p>)}
      <div className="sign"><em>{r.letter.name}</em><span>{r.letter.role}</span></div>
    </article>
        <div className="stub reveal-part" style={{"--i": "1"} as CSSProperties}>
      <span>Keep this stub for the premiere.</span>
      <a className="btn btn-ink" href="#premiere">See the premiere</a>
    </div>
  </section>

  <section className="credits section" id="credits" aria-labelledby="credits-title">
    <div className="pin">
      <div className="stage wrap">
        <div className="credits-head"><h2 id="credits-title"><span className="mask-line reveal-line"><span>Who made it</span></span></h2></div>
        <div className="deck" data-deck>
          {r.credits.map((c, i) => <article className="card" key={c.role}><div className="card-text"><h3>{c.name}</h3><p>{c.role}. {c.note}.</p><span className="foot">{feet[i]}</span></div><img data-frame={frames[i]} src={`/media/site/${frames[i]}.webp`} width={1400} height={597} alt={alts[i]} loading="lazy" /></article>)}
        </div>
        <p className="deck-note">{r.credits.length} credits for one single and one short film. <a className="text-link" href="#premiere">Go to the premiere</a></p>
      </div>
    </div>
  </section>

  <section className="premiere reveal" id="premiere" aria-labelledby="premiere-title">
    <div className="say reveal-part" style={{"--i": "0"} as CSSProperties}>
      <h2 id="premiere-title">The premiere</h2>
      <p>The film and the single arrive together. The date will be posted here once the line is ready for the season.</p>
    </div>
    <div className="reply reveal-part" style={{"--i": "1"} as CSSProperties}>
      <h3>Last Lift, a film by Teo Lindqvist</h3>
      <p className="when">Date to be announced</p>
      <p>4 minutes 10 seconds, with the single by Halden. Watch the 24-second trailer while you wait.</p>
      <button className="btn btn-ink" type="button" data-trailer aria-haspopup="dialog">Watch the trailer</button>
    </div>
  </section>
</main>

<footer className="footer">
  <div className="back">
    <div className="msg">
      <h2>{r.footer.signoff}</h2>
      <p>The line stays still until spring. Until then, the song and the film carry the last ride down.</p>
    </div>
    <div className="addr" aria-label="Footer">
      <a href="#music">The single</a>
      <a href="#film">The film</a>
      <a href="#ride">The ride</a>
      <a href="#credits">Film credits</a>
      <a href="/release-kit">Release kit</a>
    </div>
    <figure className="stamp" aria-hidden="true"><img src="/media/site/cover.webp" width="1000" height="1000" alt="" loading="lazy" /></figure>
    <p className="imprint">{r.footer.imprint} Set in Literata (SIL Open Font Licence).</p>
  </div>
  <p className="big-name" aria-hidden="true">Last Lift</p>
</footer>

<dialog className="dialog" aria-labelledby="dialog-title" data-dialog>
  <div className="dialog-bar">
    <h2 id="dialog-title">Last Lift, trailer · 0:24</h2>
    <button className="close" type="button" data-close>Close</button>
  </div>
  <video controls playsInline preload="none" poster="/media/site/trailer-poster.jpg" data-trailer-video></video>
  <p>A 24-second sample with instrumental audio. The cabin leaves the top station and drops toward the lit valley road.</p>
</dialog>

<audio preload="none" data-audio><source src="/media/site/preview.mp3" type="audio/mpeg" /></audio>
    <HomeEffects />
  </>;
}
