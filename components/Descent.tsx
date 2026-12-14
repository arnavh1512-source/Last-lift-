"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The live readout: the page is the last ride down. As the visitor scrolls, the
 * cabin travels down the cable at the page's edge and the altimeter falls from the
 * top station to the valley, naming the stretch of the line each section stands for.
 * It follows the scroll directly (no easing), so it is the same with reduced motion.
 * Without script it simply shows the top station.
 */
export default function Descent({ top, valley }: { top: number; valley: number }) {
  const rail = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ p: 0, stop: "Top station" });

  useEffect(() => {
    let frame = 0;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-station]"));
    const read = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const mid = window.innerHeight * 0.45;
      let stop = sections[0]?.dataset.station ?? "Top station";
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= mid) stop = s.dataset.station ?? stop;
      }
      setState((prev) => (prev.p === p && prev.stop === stop ? prev : { p, stop }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const metres = Math.round(top - state.p * (top - valley));

  return (
    <div ref={rail} className="descent" aria-hidden="true" style={{ "--p": state.p } as React.CSSProperties}>
      <div className="descent-cable">
        <span className="descent-cabin" />
      </div>
      <p className="descent-readout">
        <span className="descent-metres">{metres.toLocaleString("en-GB")} m</span>
        <span className="descent-stop">{state.stop}</span>
      </p>
    </div>
  );
}
