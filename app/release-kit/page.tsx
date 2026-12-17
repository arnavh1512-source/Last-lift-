import Link from "next/link";
import LaunchKit from "@/components/LaunchKit";
import { release as r } from "@/content/release";
import "../globals.css";
import "./kit.css";

export const metadata = {
  title: `Release kit · ${r.title} by ${r.artist}`,
  robots: { index: false },
  alternates: { canonical: "/release-kit" },
};

export default function ReleaseKit() {
  return (
    <main className="kit">
      <Link href="/">← Back to {r.title}</Link>
      <header>
        <small>{r.artist} / {r.title}</small>
        <h1>Release kit</h1>
        <p>Sample release. Check names, media and timing before publishing.</p>
        <nav aria-label="Download media">
          <a href={r.cover.src} download>Cover art <span>JPG · 329 kB ↓</span></a>
          <a href={r.trailer.poster} download>Trailer poster <span>WebP · 403 kB ↓</span></a>
          <a href={r.trailer.src} download>Sample trailer <span>{r.trailer.duration} · MP4 · 9.74 MB ↓</span></a>
          <a href={r.audio.src} download>Audio preview <span>MP3 · 769 kB ↓</span></a>
        </nav>
      </header>
      <LaunchKit
        base={{
          title: r.title, artist: r.artist, releaseDate: r.releaseDateLabel,
          credits: r.credits.map(({role, name}) => ({role, name})),
        }}
        defaultTopic="The last cable car down the mountain on the night the lifts close for winter."
        background={r.intro.note}
      />
    </main>
  );
}
