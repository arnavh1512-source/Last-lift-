"use client";

import { useEffect, useRef, type RefObject } from "react";

// Bars that move with the music while the preview plays (Web Audio analyser),
// and rest as a still outline of the song when it is paused. With reduced
// motion the bars never move. Drawn in the element's own text colour.
const BARS = 48;

function resting(i: number) {
  // a fixed, song-like shape: louder in the middle, a little uneven
  const x = i / (BARS - 1);
  return 0.16 + 0.34 * Math.sin(Math.PI * x) * (0.75 + 0.25 * Math.sin(i * 1.7));
}

export default function Waveform({ audio, playing }: { audio: RefObject<HTMLAudioElement | null>; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const graph = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(null);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let levels = Array.from({ length: BARS }, (_, i) => resting(i));

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr);
      if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = getComputedStyle(c).color;
      const gap = 3;
      const bw = (w - gap * (BARS - 1)) / BARS;
      levels.forEach((v, i) => {
        const bh = Math.max(2, v * h);
        g.fillRect(i * (bw + gap), (h - bh) / 2, bw, bh);
      });
    };

    if (playing && !reduce && audio.current) {
      try {
        if (!graph.current) {
          const ctx = new AudioContext();
          const src = ctx.createMediaElementSource(audio.current);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.82;
          src.connect(analyser);
          analyser.connect(ctx.destination);
          graph.current = { ctx, analyser };
        }
        graph.current.ctx.resume().catch(() => {});
      } catch {
        graph.current = null;
      }
      const data = new Uint8Array(graph.current ? graph.current.analyser.frequencyBinCount : BARS);
      const tick = () => {
        if (graph.current) {
          graph.current.analyser.getByteFrequencyData(data);
          const used = Math.floor(data.length * 0.7);
          levels = levels.map((prev, i) => {
            const v = data[Math.floor((i / BARS) * used)] / 255;
            const target = Math.max(0.06, v * 0.95);
            return prev + (target - prev) * 0.35;
          });
        }
        draw();
        frame = requestAnimationFrame(tick);
      };
      tick();
    } else {
      draw();
    }

    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [playing, audio]);

  return <canvas ref={canvas} className="waveform" aria-hidden="true" />;
}
