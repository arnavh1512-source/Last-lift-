import Home from "@/components/Home";
import { release } from "@/content/release";
import { siteUrl } from "@/lib/site";
import "./home.css";

export default function Page() {
  const artist = {
    "@context": "https://schema.org", "@type": "MusicGroup",
    name: release.artist, url: siteUrl, image: siteUrl + release.cover.src, description: release.summary,
  };
  return <>
    {/* Marks the page as scripted before first paint, so reveal states never flash */}
    <script dangerouslySetInnerHTML={{__html: "document.documentElement.classList.add('js')"}} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(artist).replace(/</g,"\\u003c")}} />
    <Home />
  </>;
}
