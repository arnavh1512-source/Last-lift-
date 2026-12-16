// Everything on the page comes from this one object. To make a page for another
// release, change the words, swap the files in /public/media and redeploy.
// The release below is a made-up sample: names, art and audio are placeholders.

export type Credit = { role: string; name: string; still: string; stillAlt: string; note: string };

export const release = {
  artist: "Halden",
  title: "Last Lift",
  kind: "Single and short film",
  // One sentence that says plainly what this is.
  summary:
    "Halden’s new single and its four-minute film follow the last cable car down the mountain on the night the lifts close for winter.",
  releaseDate: "",
  releaseDateLabel: "To be announced",
  premiere: { label: "To be announced", url: "" },

  cover: { src: "/media/cover.jpg", alt: "Cover of Last Lift: a lit cable car crossing snowy ridges at dusk", width: 1600, height: 1600 },
  audio: { src: "/media/last-lift-preview.mp3", label: "Preview", seconds: 48 },
  trailer: {
    src: "/media/ride/sample.mp4",
    webm: "/media/ride/sample.webm",
    poster: "/media/ride/window.webp",
    duration: "0:24",
    // Set a YouTube video id to replace the local sample in the viewer.
    youtubeId: "",
  },

  facts: [
    { value: "TBA", note: "Release date" },
    { value: "3:52", note: "The single" },
    { value: "4:10", note: "The short film" },
    { value: "2,350 m", note: "The top station, where it was recorded", count: { to: 2350, suffix: " m" } },
  ],

  // The page is the ride down: the readout on the right falls from the top station to the valley as you scroll.
  descent: { top: 2350, valley: 840 },

  intro: {
    heading: "One night, one line",
    note: "The song was recorded in a single night at the top station. The film was shot on the same cable a week later, from the operator’s window on the way down.",
  },

  listen: [
    { name: "Spotify", url: "" },
    { name: "Apple Music", url: "" },
    { name: "YouTube Music", url: "" },
    { name: "Bandcamp", url: "" },
  ],

  credits: [
    { role: "Music and vocals", name: "Halden", still: "/media/still-departure.jpg", stillAlt: "The top station at dusk with one lit window", note: "Written in the station’s staff room" },
    { role: "Production", name: "Mira Sato", still: "/media/still-halfway.jpg", stillAlt: "The cable car halfway down, snow falling around it", note: "Two microphones and the hum of the wheel" },
    { role: "Direction", name: "Teo Lindqvist", still: "/media/still-snowline.jpg", stillAlt: "Snowy ridges at night under heavy snowfall", note: "Shot in one week, before the line closed" },
    { role: "Cinematography", name: "Ana Ruiz", still: "/media/still-valley.jpg", stillAlt: "The cabin over the valley lights at night", note: "Amber light on the cabin glass" },
    { role: "Edit and colour", name: "Kofi Mensah", still: "/media/still-first-snow.jpg", stillAlt: "The station under the first snow of winter", note: "Cut to the length of one ride" },
    { role: "Mastering", name: "Jules Arden", still: "/media/cover.jpg", stillAlt: "The cover art: the cable car crossing the ridges", note: "Kept as quiet as the mountain" },
  ] as Credit[],

  letter: {
    paragraphs: [
      "The cable car on our mountain runs until the second Sunday of November. After that the operator rides the last cabin down alone, and the line stays still until spring.",
      "Halden asked whether we could film that ride. We had one week and one cabin. We filmed by the warm light of the ceiling lamps.",
      "We shot the whole film from inside the car, at the speed it really travels. Four minutes and ten seconds is how long the ride takes, so that is how long the film is.",
      "If you watch it with the song, the last chorus lands as the cabin reaches the valley. We did not plan that. The mountain did.",
    ],
    name: "Teo Lindqvist",
    role: "Director",
    contact: "",
  },

  footer: {
    signoff: "See you at the top",
    links: [] as {label: string; url: string}[],
    imprint: "© Halden. A sample release with fictional credits and original demo media.",
  },
} as const;

export type Release = typeof release;
