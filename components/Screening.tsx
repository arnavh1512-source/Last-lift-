"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { release } from "@/content/release";
import RideImage from "./RideImage";
import "./screening.css";

const { title, credits, facts, trailer } = release;
const clipLabel = trailer.youtubeId ? "Trailer" : `Sample trailer · ${trailer.duration}`;

type Props = { open: boolean; watch: () => void; close: () => void };

function Viewer({ close }: Pick<Props, "close">) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Loading trailer…");

  // Start during the opening interaction, while mobile browsers allow playback.
  useLayoutEffect(() => {
    const modal = dialog.current!;
    const player = video.current;
    let active = true;
    modal.showModal();
    player?.play().catch(() => {
      if (active && !player.error) setStatus("Press play to start the trailer.");
    });
    return () => {
      active = false;
      player?.pause();
      modal.close();
    };
  }, []);

  return (
    <dialog ref={dialog} className="screening-viewer" aria-labelledby="viewer-title"
      onClose={event => { if (!event.currentTarget.open) close(); }}>
      <div className="screening-bar">
        <span id="viewer-title">{title} &nbsp; / &nbsp; {clipLabel}</span>
        <button onClick={() => dialog.current?.close()} aria-label="Close trailer">
          Close <span aria-hidden="true">×</span>
        </button>
      </div>
      {trailer.youtubeId ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${trailer.youtubeId}?autoplay=1`}
          title={title + " trailer"} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
          onLoad={() => setStatus("")} />
      ) : (
        <video ref={video} controls playsInline poster={trailer.poster}
          aria-label={title + " · " + clipLabel} aria-describedby="clip-description"
          onWaiting={() => setStatus("Buffering trailer…")}
          onPlaying={() => setStatus("")}
          onPause={event => { if (!event.currentTarget.error) setStatus(""); }}
          onError={() => setStatus("Trailer unavailable.")}
          onEnded={() => setStatus("Trailer finished. Press play to replay.")}>
          <source src={trailer.webm} type="video/webm" />
          <source src={trailer.src} type="video/mp4" />
        </video>
      )}
      {!trailer.youtubeId && <span hidden id="clip-description">
        Instrumental music accompanies six animated stills. An orange gondola leaves the upper station
        and crosses a misty valley. Through the cabin window, a winding road glows below.
        The cabin passes snow-covered firs and village rooftops, then hangs just above the lower platform.
      </span>}
      <div className="screening-bar">
        <span role="status">{status}</span>
        <a href={trailer.youtubeId ? `https://www.youtube.com/watch?v=${trailer.youtubeId}` : trailer.src}>
          {trailer.youtubeId ? "Watch on YouTube" : "Open MP4"}
        </a>
      </div>
    </dialog>
  );
}

export default function Screening({ open, watch, close }: Props) {
  return (
    <section id="watch" className="screening" aria-labelledby="screening-title">
      <div className="screening-inner">
        <div className="screening-intro">
          <div>
            <small>{title} · {facts[2].value}</small>
            <h2 id="screening-title">The short <em>film</em></h2>
          </div>
          <p>On the night the lifts close for winter, the operator takes the last cabin down alone.
            Filmed from the cabin, the short lasts exactly as long as the ride.</p>
        </div>
        <button className="screening-poster" onClick={watch} aria-haspopup="dialog"
          aria-label={trailer.youtubeId ? "Watch trailer" : undefined}>
          <RideImage shot="window" alt="" />
          <span className="screening-play">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z" fill="currentColor"/></svg>
            Watch trailer
          </span>
          {!trailer.youtubeId && <span className="screening-duration">Sample · {trailer.duration}</span>}
        </button>
        <dl id="credits" className="screening-credits" aria-label="Film credits">
          {credits.slice(2, 5).map(c => <div key={c.role}><dt>{c.role}</dt><dd>{c.name}</dd></div>)}
        </dl>
        <a className="screening-note" href="#story">Follow the descent <span aria-hidden="true">↓</span></a>
        <a className="screening-note" href="#letter">Read the director’s note <span aria-hidden="true">↓</span></a>
      </div>
      {open && <Viewer close={close} />}
    </section>
  );
}
