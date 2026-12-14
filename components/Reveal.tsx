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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // no moving footage behind the title: hold the opening frame
      document.querySelector<HTMLVideoElement>(".hero-video")?.pause();
      return;
    }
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
      const root = getComputedStyle(document.documentElement);
      const tone = (name: string) => root.getPropertyValue(name).trim();

      // the footage slows and the title lifts away as the first screen scrolls off
      gsap.to(".hero-video", { scale: 1.08, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-center", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

      // night turns to paper as the listen section comes up, and back to night for the Launch kit
      gsap.fromTo(
        ".listen-section",
        { backgroundColor: tone("--field"), color: tone("--field-ink") },
        { backgroundColor: tone("--bg"), color: tone("--ink"), ease: "none", scrollTrigger: { trigger: ".listen-section", start: "top bottom", end: "top 30%", scrub: true } }
      );

      // the disc slides out of the sleeve as the section scrolls through
      gsap.fromTo(".listen-section .disc", { xPercent: 0, x: 0 }, { xPercent: 30, ease: "none", scrollTrigger: { trigger: ".listen-section", start: "top 85%", end: "center center", scrub: true } });

      // the stills move a little slower than the page
      document.querySelectorAll<HTMLElement>(".parallax-img").forEach((img) => {
        gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });

      const card = document.querySelector<HTMLElement>(".reply-card");
      if (card) {
        gsap.fromTo(card, { rotate: 5, y: 80 }, { rotate: 2, y: 0, ease: "none", scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true } });
      }
    });
    return () => ctx.revert();
  }, []);
  return null;
}
