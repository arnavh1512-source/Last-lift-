import { release as r } from "@/content/release";
import Player from "@/components/Player";
import Trailer from "@/components/Trailer";
import CreditsIndex from "@/components/CreditsIndex";
import LaunchKit from "@/components/LaunchKit";
import Reveal from "@/components/Reveal";
import SplitText from "@/components/react-bits/SplitText";
import ScrollReveal from "@/components/react-bits/ScrollReveal";
import CountUp from "@/components/react-bits/CountUp";
import DiscRing from "@/components/DiscRing";
import Descent from "@/components/Descent";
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
      <Descent top={r.descent.top} valley={r.descent.valley} />

      <main id="main">
        {/* The first screen: the title set in snow on the left, the ride itself framed on the right. */}
        <section className="hero" data-section data-station="Top station" aria-labelledby="release-title">
          <div className="hero-copy">
            <p className="hero-artist" data-reveal>
              {r.artist}
            </p>
            <h1 id="release-title" className="hero-title">
              <SplitText text={r.title} tag="span" splitType="chars" effect="rise" mask trigger="load" delay={45} duration={1.1} textAlign="left" />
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
          <figure className="hero-film">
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
            <figcaption>From the film: the last cabin of the season leaves the top station.</figcaption>
          </figure>
        </section>

        {/* Listen: the sleeve with the disc sliding out, and the places to hear it set large. */}
        <section id="listen" className="listen-section" data-section data-tone="field" data-station="Above the treeline" aria-labelledby="listen-title">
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

        <section className="intro" data-section data-station="Pylon 4" aria-label={r.intro.heading}>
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

        <section id="watch" className="watch" data-section data-tone="field" data-station="Halfway" aria-labelledby="watch-title">
          <Trailer src={r.trailer.src} poster="/media/still-valley.jpg" youtubeId={r.trailer.youtubeId} title={r.title} ambient={false}>
            <h2 id="watch-title" data-reveal>
              Watch the film
            </h2>
            <p data-reveal>
              Four minutes and ten seconds, shot from inside the last cabin of the season as it rides from the top station to the valley floor.
            </p>
          </Trailer>
        </section>

        <section id="credits" className="credits-section" data-section data-station="Through the snowline" aria-labelledby="credits-title">
          <h2 id="credits-title" data-reveal>
            Who made it
          </h2>
          <div data-reveal>
            <CreditsIndex credits={r.credits} />
          </div>
        </section>

        <section id="launch-kit" className="kit" data-section data-tone="field" data-station="Above the valley lights" aria-labelledby="kit-title">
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

        <section className="letter" data-section data-station="The last pylon" aria-labelledby="letter-title">
          <h2 id="letter-title" className="letter-title" data-reveal>
            A note from the director
          </h2>
          <div className="letter-body">
            {r.letter.paragraphs.map((p) => (
              <p key={p.slice(0, 20)} data-reveal>
                {p}
              </p>
            ))}
            <p className="sign" data-reveal>
              <span className="sign-name">{r.letter.name}</span>
              <span className="sign-role">{r.letter.role}</span>
            </p>
            <p className="press" data-reveal>
              Press and interviews: <a href={`mailto:${r.letter.contact}?subject=Last%20Lift%20press`}>{r.letter.contact}</a>
            </p>
          </div>
        </section>

        <section id="premiere" className="cta" data-section data-tone="accent" data-station="Valley station" aria-labelledby="cta-title">
          <h2 id="cta-title" className="cta-title" data-reveal>
            {r.cta.heading}
          </h2>
          <div className="cta-side">
            <p className="cta-line" data-reveal>
              {r.cta.line}
            </p>
            <p className="cta-lead" data-reveal>
              {r.cta.lead}
            </p>
            <a className="button button-ink" href={r.premiere.url} data-reveal>
              {r.cta.action}
            </a>
          </div>
        </section>
      </main>

      <footer className="footer" data-section data-tone="field">
        <div className="footer-top">
          <div className="footer-message" data-reveal>
            <h2>{r.footer.signoff}</h2>
            <p>{r.footer.message}</p>
          </div>
          <ul className="footer-links" data-reveal>
            {r.footer.links.map((l) => (
              <li key={l.label}>
                <a href={l.url}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>
        <p className="footer-name" aria-hidden="true">
          {r.title}
        </p>
        <p className="imprint">{r.footer.imprint}</p>
      </footer>
      <Reveal />
    </>
  );
}
