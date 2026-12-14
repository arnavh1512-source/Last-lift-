"use client";

import ScrollVelocity from "./react-bits/ScrollVelocity";

/* A ribbon of the release's name that runs faster the faster you scroll, like a station departure board. */
export default function VelocityBand({ lines }: { lines: string[] }) {
  return (
    <div className="band" aria-hidden="true">
      <ScrollVelocity texts={lines} velocity={40} numCopies={6} className="band-text" scrollerClassName="band-scroller" separator={<span className="band-dot"> · </span>} />
    </div>
  );
}
