type Shot = "window" | "departure" | "halfway" | "snowline" | "valley" | "arrival";

export default function RideImage({ shot, alt, className }: { shot: Shot; alt: string; className?: string }) {
  return <picture>
    <source media="(orientation: portrait)" srcSet={`/media/ride/${shot}-tall.webp`} />
    <img className={className} loading="lazy" decoding="async" width="1920" height="819" fetchPriority="low"
      src={`/media/ride/${shot}.webp`} alt={alt} />
  </picture>;
}
