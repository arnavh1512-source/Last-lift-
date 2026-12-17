"use client";

import { useEffect } from "react";
import { initHome } from "@/lib/homeEffects";

// Runs the page's DOM behaviour once and tears it down on unmount. Listeners and observers
// created during setup are tracked here, so React's double effect run in development and
// navigation away from the page both leave nothing behind.
export default function HomeEffects() {
  useEffect(() => {
    const controller = new AbortController();
    const observers: IntersectionObserver[] = [];
    const add = EventTarget.prototype.addEventListener;
    const Native = window.IntersectionObserver;
    EventTarget.prototype.addEventListener = function (type: string, fn: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
      const base = typeof options === "object" ? options : { capture: !!options };
      return add.call(this, type, fn, { ...base, signal: controller.signal });
    };
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
        observers.push(this);
      }
    };
    try {
      initHome(controller.signal);
    } finally {
      EventTarget.prototype.addEventListener = add;
      window.IntersectionObserver = Native;
    }
    return () => {
      controller.abort();
      observers.forEach(o => o.disconnect());
      document.querySelectorAll("audio, video").forEach(m => (m as HTMLMediaElement).pause());
    };
  }, []);
  return null;
}
