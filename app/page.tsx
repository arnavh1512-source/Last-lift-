import Journey from "@/components/Journey";
import { release } from "@/content/release";
import { siteUrl } from "@/lib/site";

export default function Page() {
  const artist = {
    "@context": "https://schema.org", "@type": "MusicGroup",
    name: release.artist, url: siteUrl, image: siteUrl + release.cover.src, description: release.summary,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(artist).replace(/</g,"\\u003c")}} />
    <Journey />
  </>;
}
