# Last Lift

A fictional Halden single and short film for TheMoonDevs creative challenge. Names, music, credits and artwork are sample material. The viewer and release kit share a 24-second sample trailer with instrumental audio. The original artwork and legacy clip remain in public/media.

## Development

Use Node 24, npm ci, then npm run dev. Run npm run build and npm start for production. Run node --test scripts/schedule.test.mjs for the clock and calendar tests. The project uses Next App Router, TypeScript and React. The earlier design writeup and the design notes below describe previous versions of the home page.

## Home page

The home page is built as the last-ride ticket: a folder stack over the alpine photograph, the ride ticket with its stub, a scroll scene through the cabin window, the single with a waveform of the real preview, a ride scrubber that can follow the song, the director's letter, folding credits, the premiere card and a postcard footer.

- Markup: components/Home.tsx. Title, summary, streaming links, credits, the letter and the footer imprint come from content/release.ts.
- Styles: app/home.css, set in Literata (loaded in app/layout.tsx). The release kit keeps app/globals.css and its own kit.css.
- Behaviour: lib/homeEffects.ts, run by components/HomeEffects.tsx, which removes its listeners and observers on unmount.
- Media: public/media/site. Every effect has a reduced-motion version.
- A self-contained copy of the page lives in standalone/: edit standalone/index.html and run node standalone/build.mjs to write standalone/last-lift.html.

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

## Iteration 2 | Playback and illustrated journey

The first redesign's live desktop composition, keyboard focus return, anchors, release state and separate kit were worth keeping. The header duplicated Play, native audio was stranded below the artwork on phones, the short trailer lacked a duration, and the carousel offered little production context. A 730px hero floor pushed both actions below short screens. Improvements keep the original WebP, clip, sleeve, MP3, illustrations and stack.

- [Sigur Rós, Route One](https://sigurros.com/film/route-one/) and [NOWNESS](https://www.nowness.com/films/desk-distractions-sam-nicklin/) connect the making of the work to the landscape. Use the five stills in order and let the director's closing words stand alone.
- [A24, Past Lives](https://a24films.com/films/past-lives) separates clip lengths from the film. [Video loading](https://web.dev/articles/lazy-loading-video) supports mounting the viewer only after a click. The sample trailer has a text alternative, status messages, and browser fullscreen controls. No extra video runtime.
- [WaveSurfer](https://wavesurfer.xyz/docs/) and [WAI seek example](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-seek/) informed the played region and native range. The existing MP3 drives one clock; regenerate amplitudes in Listening.tsx if it changes. Mute and device volume avoid relying on programmatic mobile volume.
- [Responsive art direction](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images#art_direction) informed the cabin focal point and short viewport layout. Limit snow to a finite CSS entrance and honor reduced motion.

The second pass screened 139 visible starred names. Source study only, no vendored code or new packages.

| Project | Source reviewed | Decision |
| --- | --- | --- |
| [Remotion](https://github.com/remotion-dev/remotion) | packages/media-utils/src/get-waveform-portion.ts, get-wave-form-samples.ts and packages/docs/docs/get-waveform-portion.mdx | Precompute normalized absolute amplitudes. No client decoding work for visualization or Remotion runtime (tiered license). |
| [React Bits](https://github.com/DavidHDev/react-bits) | src/content/Components/Carousel/Carousel.jsx, src/demo/Components/CarouselDemo.jsx | Reject vertical swipes and respect reduced motion (MIT with Commons Clause). |
| [OpenCut](https://github.com/OpenCut-app/OpenCut) | apps/web/src/components/ui/carousel.tsx | Local arrow keys and named carousel (MIT). |
| [transitions.dev](https://github.com/Jakubantalik/transitions.dev) | skills/transitions-dev/_root.css | Reuse the shared ease for dock and frame transitions (custom terms). |
| [GSAP skills](https://github.com/greensock/gsap-skills) | skills/gsap-scrolltrigger/SKILL.md | Skip scroll pinning on short phones (MIT docs). |
| [React Postprocessing](https://github.com/pmndrs/react-postprocessing) | src/EffectComposer.tsx | Avoid GPU frame loop for a single still (MIT). |

### Final design pass

The two station elevations frame the visitor's route. A brief SVG cable animation and fixed, named anchors keep the hero usable immediately. The closing illustration leaves space for the actual schedule. Set leadInSeconds in lib/schedule.ts only for a confirmed platform countdown; its duration is included in the calendar and the film start label.

- [Details / Preymaker](https://www.details.so/inspo/site/preymaker-com) separates portfolio motion and navigation examples. Keep all controls visible without hover.
- The supplied smoothy.federic.ooo failed to load. [Smooothy](https://smooothy.federic.ooo/) is a different spelling and documents snapping, drag strength and damping. One frame per horizontal gesture works here. annimate.com showed a domain sale page; no animation was sourced there.
- [Osmo / Sony Walkman](https://www.osmo.supply/showcase/sony-walkman-2026) and [the project](https://sonywalkman.aiziza.com/) pair a music history with a numbered gallery. Keep explicit previous/next controls and no looping slideshow.
- [MaxiBestOf](https://maxibestof.one/) provides section, type and palette studies. Compare [Silence Please](https://maxibestof.one/websites/81577-silence-please) and [Thick and Thin](https://maxibestof.one/websites/92170-thick-and-thin). The cool steel secondary text and ivory type keep amber distinctive against midnight.
- [Stardew Valley](https://www.stardewvalley.net/press/) and [Shoelace](https://shoelace.style/components/copy-button) informed file details and feedback where the click happens.
- [jakubkrehel/skills](https://github.com/jakubkrehel/skills) skills/better-accessibility/forms.md and skills/better-motion/icon-transitions.md informed focus restoration and fixed-width feedback. [Tweakpane](https://github.com/cocopon/tweakpane) packages/core/lib/sass/view/placeholder/_button.scss informed distinct control states. [Impeccable](https://github.com/pbakaus/impeccable) crates/html/tests/footer_headings.rs informed footer hierarchy.
- CSS/SVG cover finite transitions. Motion and GSAP remain unused on these routes. Native scrolling preserves anchors without Lenis. No authored Lottie sequence or 3D scene warrants an extra player or Three.js renderer.

### Alpine journal

After PR #1, the live poster and player worked, but the preview lost its clock above the fold, the two chapters reused the same title and the gallery repeated its frame number. A continuous full-screen presentation would separate the illustrations from their notes on short screens. Keep one cinematic opening and follow it with an editorial sequence, as in [Heima](https://sigurros.com/film/heima/). The contact sheet uses existing stills with native buttons. It keeps the swipe and keyboard options and the text in view. The header reads the same media element as the player. The separate kit filters drafts locally and keeps exports complete.

### Last descent

The public page uses paired wide and portrait WebP frames from `public/media/ride`. The 24-second sample trailer animates the six views with the existing instrumental demo. The MP4 and WebM sources are mounted only when the viewer opens. The kit links to the same MP4 and poster. To replace the public samples, update the shared media in content/release.ts and the sample labels in the player, viewer and download links, and regenerate the waveform from the approved audio. Keep the premiere unconfirmed until the owner supplies a date, offset and link.

FieldNotes uses normal document scrolling, a sticky stage and scroll-linked opacity. Wide desktops also scale the incoming image. Short windows and reduced motion show five stills in reading order. The altitude between stations is an interpolation of page progress. Only the endpoints are specified by the fictional release.

The review used [Impeccable](https://github.com/pbakaus/impeccable) and [Playwright](https://github.com/microsoft/playwright-cli) tooling outside the application (both Apache-2.0). The route now carries the elevations directly. The poster's italic title and artist attribution are intentional. No runtime animation library is required.
