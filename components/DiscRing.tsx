"use client";

import { useEffect, useRef, useState } from "react";
import CircularText from "./react-bits/CircularText";

/* The words run round the record's groove and slide out from under the sleeve as it spins. */
export default function DiscRing({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="disc-ring">
      {size > 0 && (
        <CircularText
          text={text}
          size={size}
          fontSize={Math.max(11, Math.round(size * 0.05))}
          fontWeight={500}
          spinDuration={38}
          onHover="slowDown"
          className="disc-ring-text"
        />
      )}
    </div>
  );
}
