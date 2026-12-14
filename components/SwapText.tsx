"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Text states swap from transitions.dev: the old words leave upwards through a soft blur
 * and the new ones rise into place. Timing reads --text-swap-dur from the stylesheet.
 */
export default function SwapText({ children, className = "" }: { children: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(children);

  useEffect(() => {
    const node = el.current;
    if (!node || children === shown) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(children);
      return;
    }
    const dur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--text-swap-dur")) || 150;
    node.classList.add("is-exit");
    const t = window.setTimeout(() => {
      setShown(children);
      node.classList.remove("is-exit");
      node.classList.add("is-enter-start");
      void node.offsetHeight;
      requestAnimationFrame(() => node.classList.remove("is-enter-start"));
    }, dur);
    return () => window.clearTimeout(t);
  }, [children, shown]);

  return (
    <span ref={el} className={`t-text-swap ${className}`}>
      {shown}
    </span>
  );
}
