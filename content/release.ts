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
  releaseDate: "2027-01-09",
  releaseDateLabel: "Friday 9 January 2027",
  premiere: { label: "19:00 GMT on release day", url: "#premiere" },

  cover: { src: "/media/cover.jpg", alt: "Cover of Last Lift: a lit cable car crossing snowy ridges at dusk", width: 1600, height: 1600 },
  audio: { src: "/media/last-lift-preview.mp3", label: "Preview", seconds: 48 },
  trailer: {
    src: "/media/trailer.mp4",
    poster: "/media/trailer-poster.jpg",
    // Set a YouTube video id to play the real trailer instead of the loop.
    youtubeId: "",
  },

  facts: [
    { value: "9 Jan", note: "Out everywhere, Friday 2027" },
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
    { name: "Spotify", url: "#listen" },
    { name: "Apple Music", url: "#listen" },
    { name: "YouTube Music", url: "#listen" },
    { name: "Bandcamp", url: "#listen" },
  ],

  credits: [
    { role: "Music and vocals", name: "Halden", still: "/media/still-departure.jpg", stillAlt: "The top station at dusk with one lit window", note: "Written in the station’s staff room" },
    { role: "Production", name: "Mira Sato", still: "/media/still-halfway.jpg", stillAlt: "The cable car halfway down, snow falling around it", note: "Two microphones and the hum of the wheel" },
    { role: "Direction", name: "Teo Lindqvist", still: "/media/still-snowline.jpg", stillAlt: "Snowy ridges at night under heavy snowfall", note: "Shot in one week, before the line closed" },
    { role: "Cinematography", name: "Ana Ruiz", still: "/media/still-valley.jpg", stillAlt: "The cabin over the valley lights at night", note: "Every frame lit by the cabin alone" },
    { role: "Edit and colour", name: "Kofi Mensah", still: "/media/still-first-snow.jpg", stillAlt: "The station under the first snow of winter", note: "Cut to the length of one ride" },
    { role: "Mastering", name: "Jules Arden", still: "/media/cover.jpg", stillAlt: "The cover art: the cable car crossing the ridges", note: "Kept as quiet as the mountain" },
  ] as Credit[],

  letter: {
    paragraphs: [
      "The cable car on our mountain runs until the second Sunday of November. After that the operator rides the last cabin down alone, and the line stays still until spring.",
      "Halden asked whether we could film that ride. We had one week, one cabin and no lights except the three in its windows.",
      "We shot the whole film from inside the car, at the speed it really travels. Four minutes and ten seconds is how long the ride takes, so that is how long the film is.",
      "If you watch it with the song, the last chorus lands as the cabin reaches the valley. We did not plan that. The mountain did.",
    ],
    name: "Teo Lindqvist",
    role: "Director",
    contact: "press@halden.example",
  },

  cta: {
    lead: "The film premieres on YouTube on release day. Set a reminder and it plays the moment it lands.",
    heading: "Premiere, 9 January",
    line: "19:00 GMT on YouTube, with Halden in the chat.",
    action: "Set a reminder",
  },

  footer: {
    signoff: "See you at the top",
    message: "Thank you for riding down with us. The line opens again in spring.",
    links: [
      { label: "press@halden.example", url: "mailto:press@halden.example?subject=Last%20Lift%20press" },
      { label: "Instagram", url: "#instagram" },
      { label: "YouTube", url: "#youtube" },
      { label: "Bandcamp", url: "#bandcamp" },
    ],
    imprint: "© 2027 Halden. A sample release; names, art and audio are placeholders made for this page.",
  },
} as const;

export type Release = typeof release;
