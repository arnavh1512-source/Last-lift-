# Last Lift

A fictional Halden single and short film for TheMoonDevs creative challenge. Names, music, credits and artwork are sample material. The original generated sleeve, stills, silent ten-second trailer and preview remain in public/media. The redesign adds a generated alpine scene (alpine.webp).

## Development

Use Node 24, npm ci, then npm run dev. Run npm run build and npm start for production. Run node --test scripts/schedule.test.mjs for the clock and calendar tests. The project uses Next App Router, TypeScript and React. The earlier design writeup is historical.

## Release setup

- Update content/release.ts for credits, assets, release label and HTTPS streaming URLs. Leave missing destinations blank. Set trailer.youtubeId to switch the local viewer to YouTube.
- Set startsAt and url in lib/schedule.ts only when confirmed. Use ISO 8601 with Z or an explicit offset. The old Friday/9 January conflict remains unresolved. The viewer sees local time. Live status is calculated from the scheduled start and the 250-second film runtime, with no broadcast API. The reminder downloads an ICS file.
- Set NEXT_PUBLIC_SITE_URL for the canonical production origin if Vercel defaults are unsuitable.
- /release-kit is unlisted and noindex, but publicly accessible. Never put private material there. It offers draft copy, original assets and text export. POST /api/launch-kit uses ANTHROPIC_API_KEY or OPENAI_API_KEY on the server only. Optional overrides are LAUNCH_KIT_MODEL and LAUNCH_KIT_OPENAI_MODEL. Without keys it labels template output. Rate limits are per instance.
- npm run art regenerates the original placeholder media and requires Python, NumPy, Pillow and FFmpeg.

## Design research

The record-sleeve opening hid the play destination. A scroll-driven journey delayed access and increased motion. The chosen poster opening keeps both actions immediately visible and moves the sleeve to the player. Native media controls, dialog and anchors avoid an extra animation, scrolling or WebGL runtime.

Live page structures reviewed through web retrieval, with selected links followed. These were not playback tests.

- [A24 / Aftersun](https://a24films.com/films/aftersun) — group synopsis, director, credits and trailer.
- [Max Richter](https://maxrichtermusic.com/) — distinguish playback from destination links.
- [Nils Frahm / Night](https://www.nilsfrahm.com/night-new-album-out-may-9th/) — recording context beside artwork and listening actions.
- [Sigur Rós](https://sigurros.com/film/) — short format labels and separate music and film paths.
- [Resn case study](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=8) — fixed corner cues during a cinematic entrance.
- [WAI dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [media](https://www.w3.org/WAI/media/av/player/) — keyboard access, close control and focus return.
- [WAI before and after](https://www.w3.org/WAI/demos/bad/after/home.html) — named destinations, headings and skip navigation.

### Starred source

Screened 140 public stars by name at [the connected profile](https://github.com/arnavh1512-source?tab=stars). Inspected selected implementations and demo source. Patterns adapted in app/globals.css without importing additional packages.

- [React Bits](https://github.com/DavidHDev/react-bits) — src/content/TextAnimations/BlurText/BlurText.jsx and src/demo/TextAnimations/BlurTextDemo.jsx. Stagger one entrance by reading order. Use whole lines with CSS and keep content visible without scroll triggers.
- [transitions.dev](https://github.com/Jakubantalik/transitions.dev) — skills/transitions-dev/_root.css and agent/test/components/modal-tuned/styles.css. Shared ease-out curve and 250 ms dialog entrance with reduced-motion override.
- [React Postprocessing](https://github.com/pmndrs/react-postprocessing) — src/EffectComposer.tsx. Per-frame compositing and pass management add cost for a static scene. Serve a single WebP with a finite transform instead.
