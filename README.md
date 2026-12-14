# Last Lift: a release page with a Launch kit

A one-page site for a song and its short film, built for the TheMoonDevs creative challenge. It covers the release page brief (cover, player, trailer, credits, links, works on phones) and adds the idea machine as a panel inside it: the **Launch kit** writes YouTube titles, a description and hashtags for the release.

The release is made up. "Halden", "Last Lift", the people in the credits, the cover, the stills, the trailer loop and the audio preview are all placeholders that I generated in code for this page, so nothing here is borrowed or copyrighted.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node 20 or newer.

## The Launch kit and API keys

The panel calls `POST /api/launch-kit`. The server reads a key from the environment and never sends it to the browser:

| Variable | What it does |
| --- | --- |
| `ANTHROPIC_API_KEY` | Uses Claude (`LAUNCH_KIT_MODEL`, default `claude-haiku-5-5`) |
| `OPENAI_API_KEY` | Used if there is no Anthropic key (`LAUNCH_KIT_OPENAI_MODEL`, default `gpt-4.1-mini`) |

Copy `.env.example` to `.env.local` and fill in one key. With no key the panel still works in **demo mode**: it fills the same layout from templates, and says so in the status line. The live link can therefore stay up without a key on it. The route also caps requests at 8 a minute per visitor, and takes the artist, title and credits from `content/release.ts`, not from the browser.

## Make a page for another release

1. Edit `content/release.ts`: names, dates, credits, links, the director's note.
2. Replace the files in `public/media/` (cover, five stills, trailer, poster, preview audio), or run `npm run art` to regenerate the placeholders (needs Python with numpy and Pillow, and ffmpeg).

## How it was built

- **Idea.** The page is the record. The hero is a square sleeve with the vinyl sliding out of it; the Launch kit prints its output as torn paper slips, the way a label's one-sheet would; the director's note sits on a sheet with a tear-off strip; the footer is the back of a postcard.
- **Design.** The page is the last ride down the mountain: a cable runs down the right edge, and an altimeter falls from the top station (2,350 m) to the valley as you scroll, naming each stretch of the line. Snow, midnight navy and one signal orange (the colour of the cabin); Bodoni Moda at its hairline optical size for display, Instrument Sans for text. No gradients, no shadows, no icon cards, no little labels above headings. Headlines stay within two lines at every width.
- **Phones.** Every section has its own phone layout: the sleeve stacks above the title and player, the credits show their stills inline, and the launch slips scroll sideways with snap points.
- **References.** The layout was redrawn after studying album and artist sites on Awwwards, used as inspiration only (no code, art or assets copied):
  - [Önnu Jónu Son](https://www.awwwards.com/sites/onnu-jonu-son): the film fills the first screen and the title sits centred over it with an italic line under it.
  - [David Kushner](https://www.awwwards.com/sites/david-kushner): releases set as a large centred stack with a small italic line under each, a restrained two-tone palette, and stills that move slower than the page.
  - [Emmit Fenn, Far From Here](https://awwwards.com/sites/emmit-fenn-far-from-here): the page changes colour by chapter, here from night to paper and back to night.
  - [Audiograph](https://www.awwwards.com/sites/audiograph): the music drives the picture, here as bars in the player that move with the preview.
- **Motion.** GSAP with ScrollTrigger: each section's heading, text and picture rise in turn, the film beside the title drifts closer as you scroll, the background turns from snow to night at the listen section, the disc slides out of the sleeve, the stills move with parallax, and the title rises into the footer as the ride ends. The player's bars follow the audio through the Web Audio analyser. React Bits pieces carry the release itself: the title splits into letters (SplitText), the release line runs round the record's groove (CircularText), the intro heading comes into focus word by word as you scroll (ScrollReveal), the altitude counts up to 2,350 m (CountUp), and the Launch kit's titles print onto their slips (DecryptedText). The play and pause icons, the button labels and the Launch kit's status line swap with transitions.dev's icon swap and text states swap. Everything has a reduced-motion fallback that keeps the content.
- **Launch kit rules.** Titles stay under 100 characters with the artist and title early, and each slip says whether it shows in full on phones (about 50 characters) or desktop (about 70). The description puts the hook in the first 150 characters. Four hashtags, because YouTube shows the first three above the title and ignores all of them past fifteen.
- **Stack.** Next.js 16 (App Router), React 19, TypeScript, plain CSS, GSAP, Motion (for the React Bits pieces).

## Starred repos I used

| Repo | Used for | Licence |
| --- | --- | --- |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Art direction, house rules and the source lint | see repo |
| [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | SplitText, CircularText, ScrollReveal, CountUp and DecryptedText in `components/react-bits/`, copied with a licence header and no code changes | MIT with Commons Clause (fine inside a site, not for reselling the component) |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | GSAP and ScrollTrigger patterns for React | GSAP is free for commercial use |
| [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | Icon swap on the player, text states swap on the buttons and the Launch kit status, and their motion tokens | see repo |
| [AgriciDaniel/claude-youtube](https://github.com/AgriciDaniel/claude-youtube) | The title, description and hashtag rules in the Launch kit | MIT |

## What I'd add next

- A real trailer embed (the page already takes a YouTube id) and real streaming links.
- Saving a Launch kit as a text file, and a few saved versions to compare.
- Thumbnail text ideas next to the titles.
- A small admin form so the label can fill in `release.ts` without code.
