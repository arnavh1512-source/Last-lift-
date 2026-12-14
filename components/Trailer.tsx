"use client";

import { useRef, useState } from "react";

// A muted loop of the film plays across the section. "Play the trailer" either
// opens the real YouTube trailer (when an id is set in content/release.ts)
// or restarts the loop from the top with sound controls.
export default function Trailer({
  src,
  poster,
  youtubeId,
  title,
  ambient = true,
  children,
}: {
  src: string;
  poster: string;
  youtubeId: string;
  title: string;
  ambient?: boolean;
  children: React.ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);

  const play = () => {
    setOpen(true);
    if (!youtubeId && video.current) {
      video.current.currentTime = 0;
      video.current.controls = true;
      video.current.muted = false;
      video.current.play().catch(() => {});
    }
  };

  return (
    <>
      <video
        ref={video}
        className="watch-video"
        src={src}
        poster={poster}
        muted={ambient || !open}
        loop={ambient}
        playsInline
        autoPlay={ambient}
        preload={ambient ? "metadata" : "none"}
        aria-label={ambient ? `A loop from the film ${title}: the cable car travels down through falling snow` : `The film ${title}`}
      />
      {open && youtubeId ? (
        <div className="watch-embed">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={`${title} trailer`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : null}
      <div className={open ? "watch-copy is-playing" : "watch-copy"}>
        {children}
        {!open ? (
          <button type="button" className="button button-light" onClick={play} data-reveal>
            Play the trailer
          </button>
        ) : null}
      </div>
    </>
  );
}
