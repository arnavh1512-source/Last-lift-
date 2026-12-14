"use client";

import { useState } from "react";
import type { Credit } from "@/content/release";

// Index with preview: pointing at (or focusing) a row brings its still into one
// fixed frame and dims the other rows. On a phone each row shows its still inline.
export default function CreditsIndex({ credits }: { credits: readonly Credit[] }) {
  const [active, setActive] = useState(0);

  return (
    <div className="credits">
      <ol className="credits-list">
        {credits.map((c, i) => (
          <li key={c.role} className={i === active ? "is-active" : undefined}>
            <button
              type="button"
              className="credit-row"
              aria-pressed={i === active}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span className="credit-role">{c.role}</span>
              <span className="credit-name">{c.name}</span>
            </button>
            <figure className="credit-inline">
              <img src={c.still} alt={c.stillAlt} width={1600} height={900} loading="lazy" />
              <figcaption>{c.note}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
      <div className="credits-frame" aria-live="polite">
        {credits.map((c, i) => (
          <figure key={c.role} className={i === active ? "is-shown" : undefined} aria-hidden={i !== active}>
            <img src={c.still} alt={i === active ? c.stillAlt : ""} width={1600} height={900} loading="lazy" />
            <figcaption>
              {c.name}, {c.role.toLowerCase()}. {c.note}.
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
