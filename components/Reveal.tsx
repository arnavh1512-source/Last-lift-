"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Entrances: inside every [data-section], the children marked [data-reveal]
// rise 24px and fade in, in reading order, 80ms apart, once.
// Content is visible by default; the script only adds motion when it runs.
export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("[data-section]").forEach((section) => {
        const parts = section.querySelectorAll<HTMLElement>("[data-reveal]");
        if (!parts.length) return;
        gsap.from(parts, {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: section, start: "top 78%", once: true },
        });
      });
      // the cover drifts very slowly as the first screen scrolls away
      const cover = document.querySelector<HTMLElement>(".sleeve-cover img");
      if (cover) {
        gsap.fromTo(cover, { scale: 1.06 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }
      const card = document.querySelector<HTMLElement>(".reply-card");
      if (card) {
        gsap.fromTo(card, { rotate: 5, y: 80 }, { rotate: 2, y: 0, ease: "none", scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true } });
      }
    });
    return () => ctx.revert();
  }, []);
  return null;
}
