import { release as r } from "@/content/release";
import Player from "@/components/Player";
import Trailer from "@/components/Trailer";
import CreditsIndex from "@/components/CreditsIndex";
import LaunchKit from "@/components/LaunchKit";
import Reveal from "@/components/Reveal";
import SplitText from "@/components/react-bits/SplitText";
import ScrollReveal from "@/components/react-bits/ScrollReveal";
import CountUp from "@/components/react-bits/CountUp";
import Noise from "@/components/react-bits/Noise";
import DiscRing from "@/components/DiscRing";
import VelocityBand from "@/components/VelocityBand";
import { siteUrl } from "@/lib/site";

// Structured data for search engines: the (sample) artist behind this release.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: r.artist,
  url: siteUrl,
  logo: `${siteUrl}${r.cover.src}`,
  image: `${siteUrl}${r.cover.src}`,
  description: r.summary,
};

export default function Page() {
  const base = {
    artist: r.artist,
    title: r.title,
    releaseDate: r.releaseDateLabel,
    credits: r.credits.map(({ role, name }) => ({ role, name })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a className="skip" href="#main">
        Skip to the release
      </a>
      <header className="bar">
        <a className="wordmark" href="#main">
          {r.artist}
        </a>
        <nav aria-label="Sections">
          <a href="#listen">Listen</a>
          <a href="#watch">Watch</a>
          <a href="#credits">Credits</a>
          <a href="#launch-kit">Launch kit</a>
        </nav>
      </header>

      <main id="main">
        {/* The first screen is the film itself: the ride down, full bleed, with the title set over it. */}
        <section className="hero" data-section aria-labelledby="release-title">
          <video
            className="hero-video"
            src={r.trailer.src}
            poster={r.trailer.poster}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden="true"
          />
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-center">
            <p className="hero-artist" data-reveal>
              {r.artist}
            </p>
            <h1 id="release-title" className="hero-title">
              <SplitText text={r.title} tag="span" splitType="chars" effect="rise" mask trigger="load" delay={45} duration={1.1} textAlign="center" />
            </h1>
            <p className="hero-sub" data-reveal>
              A single and a short film, out <time dateTime={r.releaseDate}>{r.releaseDateLabel}</time>
            </p>
            <p className="hero-summary" data-reveal>
              {r.summary}
            </p>
            <div className="hero-player" data-reveal>
              <Player src={r.audio.src} title={r.title} artist={r.artist} label={r.audio.label} seconds={r.audio.seconds} />
            </div>
          </div>
        </section>

        {/* Listen: the sleeve with the disc sliding out, and the places to hear it set large. */}
        <section id="listen" className="listen-section" data-section aria-labelledby="listen-title">
          <div className="sleeve">
            <div className="disc" aria-hidden="true">
              <DiscRing text={`${r.title}, by ${r.artist}. Out ${r.releaseDateLabel}. `} />
              <span className="disc-label" />
            </div>
            <div className="sleeve-cover">
              <img src={r.cover.src} alt={r.cover.alt} width={r.cover.width} height={r.cover.height} loading="lazy" />
            </div>
          </div>
          <div className="listen-stack">
            <h2 id="listen-title" className="listen-title" data-reveal>
              Listen to {r.title}
            </h2>
            <ul className="platforms" aria-label="Listen on">
              {r.listen.map((l) => (
                <li key={l.name} data-reveal>
                  <a href={l.url}>
                    <span className="platform-name">{l.name}</span>
                    <span className="platform-note">From {r.releaseDateLabel.split(" ").slice(1, 3).join(" ")}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="intro" data-section aria-label={r.intro.heading}>
          <div className="intro-top">
            <ScrollReveal containerClassName="intro-title" textClassName="intro-title-text" baseOpacity={0.12} blurStrength={6} baseRotation={2}>
              {r.intro.heading}
            </ScrollReveal>
            <p className="intro-note" data-reveal>
              {r.intro.note}
            </p>
          </div>
          <dl className="facts">
            {r.facts.map((f) => (
              <div key={f.value} data-reveal>
                <dt>{"count" in f && f.count ? <CountUp to={f.count.to} separator="," suffix={f.count.suffix} duration={1.6} /> : f.value}</dt>
                <dd>{f.note}</dd>
              </div>
            ))}
          </dl>
        </section>

        <VelocityBand lines={[`${r.title}  ${r.artist}`, `Out ${r.releaseDateLabel}`]} />

        <section id="watch" className="watch" data-section aria-labelledby="watch-title">
          <Trailer src={r.trailer.src} poster="/media/still-valley.jpg" youtubeId={r.trailer.youtubeId} title={r.title} ambient={false}>
            <h2 id="watch-title" data-reveal>
              Watch the film
            </h2>
            <p data-reveal>
              Four minutes and ten seconds, shot from inside the last cabin of the season as it rides from the top station to the valley floor.
            </p>
          </Trailer>
        </section>

        <section id="credits" className="credits-section" data-section aria-labelledby="credits-title">
          <h2 id="credits-title" data-reveal>
            Who made it
          </h2>
          <div data-reveal>
            <CreditsIndex credits={r.credits} />
          </div>
        </section>

        <section id="launch-kit" className="kit" data-section aria-labelledby="kit-title">
          <figure className="kit-still" aria-hidden="true">
            <img className="parallax-img" src="/media/still-snowline.jpg" alt="" width={1600} height={900} loading="lazy" />
          </figure>
          <div className="kit-grid">
            <div className="kit-intro">
              <h2 id="kit-title" data-reveal>
                Launch kit
              </h2>
              <p data-reveal>
                For the team putting it out: describe the release, pick the upload and the tone, and get YouTube titles, a description and hashtags ready to paste.
              </p>
            </div>
            <LaunchKit base={base} defaultTopic="The last cable car down the mountain on the night the lifts close for winter, filmed from inside the cabin." />
          </div>
        </section>

        <section className="letter" data-section aria-labelledby="letter-title">
          <article className="sheet" data-reveal>
            <h2 id="letter-title">A note from the director</h2>
            {r.letter.paragraphs.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <p className="sign">
              <span className="sign-name">{r.letter.name}</span>
              <span className="sign-role">{r.letter.role}</span>
            </p>
            <div className="tear">
              <span>Press and interviews</span>
              <a href={`mailto:${r.letter.contact}?subject=Last%20Lift%20press`}>{r.letter.contact}</a>
            </div>
          </article>
        </section>

        <section id="premiere" className="cta" data-section aria-labelledby="cta-title">
          <p className="cta-lead" data-reveal>
            {r.cta.lead}
          </p>
          <div className="reply-card">
            <h2 id="cta-title">{r.cta.heading}</h2>
            <p>{r.cta.line}</p>
            <a className="bar-button" href={r.premiere.url}>
              {r.cta.action}
            </a>
          </div>
        </section>
      </main>

      <footer className="footer" data-section>
        <div className="postcard" data-reveal>
          <div className="postcard-message">
            <h2>{r.footer.signoff}</h2>
            <p>{r.footer.message}</p>
            <p className="postcard-sign">{r.artist}</p>
          </div>
          <div className="postcard-address">
            <img className="stamp" src={r.cover.src} alt="Stamp: the Last Lift cover" width={88} height={117} loading="lazy" />
            <ul>
              {r.footer.links.map((l) => (
                <li key={l.label}>
                  <a href={l.url}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <p className="imprint">{r.footer.imprint}</p>
        </div>
      </footer>
      <Noise opacity={0.07} size={1.4} fps={12} blendMode="multiply" fixed zIndex={60} />
      <Reveal />
    </>
  );
}
