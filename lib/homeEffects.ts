// @ts-nocheck
// The home page's behaviour: audio preview and waveform, the ticket punch, the trailer dialog,
// the window scene, the ride scrubber, the credits fold and the reveals. Plain DOM code run once
// per page by components/HomeEffects.tsx, which removes every listener and observer on unmount.
export function initHome(signal) {
  const d = document, root = d.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  // taste-skill-ignore: m:ss clock
  const stamp = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

  /* Reveal sections once as they enter */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), {threshold: 0, rootMargin: "0px 0px 8% 0px"});
  $$(".reveal-part").forEach(s => io.observe(s));

  /* Audio preview, shared by every play control */
  const audio = $("[data-audio]"), seek = $("[data-seek]"), elapsed = $("[data-elapsed]"), music = $("#music");
  const PLAY = "M4 2.8q0-1.4 1.3-.7L18 9.3q1 .7 0 1.4L5.3 18Q4 18.7 4 17.3z", PAUSE = "M4 3h4v14H4zM12 3h4v14h-4z";
  function paint() {
    const on = !audio.paused;
    $$("[data-play-label]").forEach(l => l.textContent = on ? "Pause the single" : "Play the single");
    $$(".ico").forEach(p => p.setAttribute("d", on ? PAUSE : PLAY));
    music.classList.toggle("playing", on && !reduce.matches);
  }
  function tick() {
    const t = audio.currentTime || 0;
    seek.value = t;
    elapsed.textContent = stamp(t);
  }
  ["play", "pause", "ended"].forEach(e => audio.addEventListener(e, paint));
  audio.addEventListener("timeupdate", tick);
  $$("[data-play]").forEach(b => b.addEventListener("click", () => {
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  }));
  seek.addEventListener("input", () => { audio.currentTime = +seek.value; tick(); });


  /* Waveform of the real preview: decoded once, played part drawn in ink */
  const wave = $("[data-wave]"), wx = wave.getContext("2d");
  let peaks = null;
  function drawWave() {
    const r = wave.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    wave.width = r.width * dpr; wave.height = r.height * dpr; wx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.floor(r.width / 6), done = (audio.currentTime || 0) / 48;
    wx.clearRect(0, 0, r.width, r.height);
    for (let i = 0; i < n; i++) {
      const v = peaks ? peaks[Math.floor(i / n * peaks.length)] : .18 + .12 * Math.sin(i * .7);
      const h = Math.max(4, v * r.height);
      wx.fillStyle = i / n < done ? "#17130f" : "rgba(23,19,15,.28)";
      wx.fillRect(i * 6, (r.height - h) / 2, 3, h);
    }
  }
  (async () => {
    try {
      const src = $("source", audio).getAttribute("src");
      const buf = await (await fetch(src)).arrayBuffer();
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const data = (await ac.decodeAudioData(buf)).getChannelData(0);
      const N = 240, size = Math.floor(data.length / N); peaks = [];
      for (let i = 0; i < N; i++) { let m = 0; for (let j = i * size; j < (i + 1) * size; j += 16) m = Math.max(m, Math.abs(data[j])); peaks.push(m); }
      const top = Math.max(...peaks); peaks = peaks.map(v => .12 + .88 * v / top);
      ac.close();
    } catch (e) { /* the placeholder shape stays; seeking still works */ }
    drawWave();
  })();
  audio.addEventListener("timeupdate", drawWave);
  addEventListener("resize", drawWave);
  new IntersectionObserver(([e]) => e.isIntersecting && drawWave()).observe(wave);
  seek.addEventListener("input", drawWave);

  /* Tabs, with arrow keys */
  const tabs = $$("[role=tab]");
  function select(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      d.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      const k = {ArrowRight: 1, ArrowLeft: -1}[e.key];
      if (!k) return;
      const n = tabs[(i + k + tabs.length) % tabs.length]; select(n); n.focus();
    });
  });

  /* Trailer dialog */
  const dialog = $("[data-dialog]"), video = $("[data-trailer-video]");
  let opener = null;
  $$("[data-trailer]").forEach(b => b.addEventListener("click", () => {
    opener = b; audio.pause(); sv.pause();
    if (!video.src) video.src = $("source", sv).getAttribute("src");
    dialog.showModal(); d.body.classList.add("locked");
    video.play().catch(() => {});
  }));
  $("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => { video.pause(); d.body.classList.remove("locked"); opener && opener.focus(); windowScene(); if (!reduce.matches && scene.getBoundingClientRect().top < innerHeight) sv.play().catch(() => {}); });

  /* The ride: one range from 0 to 250 seconds drives frame, altitude and time */
  const frames = [
    {t: 0, key: "departure", place: "The top station", caption: "The last cabin leaves the lamp-lit platform."},
    {t: 60, key: "halfway", place: "Halfway down", caption: "A single orange cabin hangs over a sea of mist."},
    {t: 120, key: "snowline", place: "The snowline", caption: "Fresh snow catches the light from the cabin windows."},
    {t: 190, key: "valley", place: "Above the valley", caption: "Street lamps trace a curve between snow-covered roofs."},
    {t: 250, key: "arrival", place: "Arrival", caption: "The cabin hangs just above the valley platform."}
  ];
  const TOP = 2350, VALLEY = 840, RUN = 250;
  const range = $("[data-ride-range]"), out = $("[data-ride-time]"), altEl = $("[data-alt]");
  const imgA = $("[data-a]"), imgB = $("[data-b]"), place = $("[data-place]"), caption = $("[data-caption]");
  const tiles = $$(".tile"), announce = $("[data-announce]"), rideBtn = $("[data-ride]");
  let current = 0, shownAlt = TOP, altTarget = TOP, altRaf = 0, front = imgA, back = imgB;
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const altAt = t => TOP - (TOP - VALLEY) * t / RUN;
  const srcOf = {};
  $$("img[data-frame]").forEach(i => srcOf[i.dataset.frame] = i.getAttribute("src"));
  frames.forEach(f => f.src = srcOf[f.key]);

  function frameAt(t) { let k = 0; frames.forEach((f, i) => { if (t >= f.t - 30) k = i; }); return k; }
  function spinAlt() {
    cancelAnimationFrame(altRaf);
    const step = () => {
      shownAlt += (altTarget - shownAlt) * .18;
      if (Math.abs(altTarget - shownAlt) < 1) shownAlt = altTarget;
      altEl.textContent = fmt(shownAlt);
      if (shownAlt !== altTarget) altRaf = requestAnimationFrame(step);
    };
    if (reduce.matches) { shownAlt = altTarget; altEl.textContent = fmt(shownAlt); } else step();
  }
  function setRide(t, speak) {
    t = Math.max(0, Math.min(RUN, t));
    range.value = t;
    altTarget = altAt(t); spinAlt();
    out.textContent = stamp(t) + " / 4:10";
    const k = frameAt(t), f = frames[k];
    range.setAttribute("aria-valuetext", stamp(t) + ", " + f.place + ", " + fmt(altAt(t)) + " metres");
    if (k !== current) {
      current = k;
      back.src = f.src; back.alt = f.place + ": " + f.caption; back.removeAttribute("aria-hidden");
      front.setAttribute("aria-hidden", "true"); front.alt = "";
      back.classList.remove("out"); front.classList.add("out");
      [front, back] = [back, front];
      place.textContent = f.place; caption.textContent = f.caption;
      tiles.forEach((b, i) => b.setAttribute("aria-pressed", i === k));
      if (speak) announce.textContent = f.place + ", " + fmt(altAt(t)) + " metres";
    }
  }
  range.addEventListener("input", () => { stopRide(); setRide(+range.value, false); });
  range.addEventListener("change", () => { const f = frames[current]; announce.textContent = f.place + ", " + fmt(altAt(+range.value)) + " metres"; });
  tiles.forEach(b => b.addEventListener("click", () => {
    stopRide(); setRide(+b.dataset.t, true);
    $(".viewer").scrollIntoView({behavior: reduce.matches ? "auto" : "smooth", block: "center"});
  }));

  /* "Ride it down": the preview plays and the cabin descends in time with it */
  let riding = false;
  function stopRide() {
    if (!riding) return;
    riding = false; rideBtn.textContent = "Ride it down with the song"; rideBtn.setAttribute("aria-pressed", "false");
    audio.pause();
  }
  audio.addEventListener("timeupdate", () => {
    if (!riding) return;
    setRide(audio.currentTime / 48 * RUN, false);
  });
  audio.addEventListener("pause", () => { if (riding && !audio.ended) { riding = false; rideBtn.textContent = "Ride it down with the song"; rideBtn.setAttribute("aria-pressed", "false"); } });
  audio.addEventListener("ended", () => { if (riding) { setRide(RUN, true); riding = false; rideBtn.textContent = "Ride it down with the song"; rideBtn.setAttribute("aria-pressed", "false"); } });
  rideBtn.addEventListener("click", () => {
    if (riding) return stopRide();
    const t = +range.value >= RUN ? 0 : +range.value;
    audio.currentTime = t / RUN * 48;
    riding = true; rideBtn.textContent = "Stop the cabin"; rideBtn.setAttribute("aria-pressed", "true");
    audio.play().catch(() => stopRide());
  });
  setRide(0, false);

  /* Credits: cards fold into spines while the stage is pinned */
  const deck = $("[data-deck]"), cards = $$(".card", deck), pin = $(".pin");
  const wide = matchMedia("(min-width: 1000px)");
  let active = -1;
  function layout() {
    if (!wide.matches || reduce.matches) { cards.forEach(c => c.classList.remove("spine", "ahead")); active = -1; return; }
    const r = pin.getBoundingClientRect(), span = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / span));
    const a = Math.min(cards.length - 1, Math.floor(p * cards.length));
    if (a === active) return;
    active = a;
    cards.forEach((c, i) => {
      c.classList.toggle("spine", i < a);
      c.classList.toggle("ahead", i > a + 1);
    });
  }
  cards.forEach((c, i) => c.addEventListener("click", () => {
    if (!c.classList.contains("spine")) return;
    const r = pin.getBoundingClientRect(), span = r.height - innerHeight;
    scrollTo({top: scrollY + r.top + span * (i + .5) / cards.length, behavior: reduce.matches ? "auto" : "smooth"});
  }));
  addEventListener("scroll", layout, {passive: true});
  addEventListener("resize", () => { active = -1; layout(); });
  layout();


  /* Mask-line headings reveal once */
  $$(".reveal-line").forEach(l => io.observe(l));

  /* Facts count up when they enter */
  const counter = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    counter.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, clock = "clock" in el.dataset, suf = el.dataset.suffix || "";
    const show = v => el.textContent = clock ? stamp(v) : Math.round(v).toLocaleString("en-US") + suf;
    if (reduce.matches) return show(to);
    const t0 = performance.now(), dur = 1400;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e3 = 1 - Math.pow(1 - k, 3); show(to * e3); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), {threshold: .6});
  $$("[data-count]").forEach(c => counter.observe(c));

  /* Punch the ticket the first time the single plays */
  audio.addEventListener("play", () => {
    const f = $(".f-film");
    if (!f.classList.contains("punched")) { f.classList.add("punched"); $("[data-valid]").textContent = "Punched. Enjoy the ride."; }
  });

  /* Snow over the hero: light, paused off screen and for reduced motion */
  const cv = $(".snow"), cx = cv.getContext("2d"), sky = $(".sky");
  let flakes = [], snowing = false, snowRaf = 0;
  function sizeSnow() {
    const r = sky.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = r.width * dpr; cv.height = r.height * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(r.width * r.height / 9000);
    flakes = Array.from({length: n}, () => ({x: Math.random() * r.width, y: Math.random() * r.height, r: .6 + Math.random() * 1.8, v: .25 + Math.random() * .7, w: Math.random() * 6.28}));
  }
  function snow() {
    const w = cv.width / (Math.min(2, devicePixelRatio || 1)), h = cv.height / (Math.min(2, devicePixelRatio || 1));
    cx.clearRect(0, 0, w, h); cx.fillStyle = "rgba(238,241,244,.8)";
    for (const f of flakes) {
      f.y += f.v; f.w += .01; f.x += Math.sin(f.w) * .3;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    if (snowing && !signal.aborted) snowRaf = requestAnimationFrame(snow);
  }
  if (!reduce.matches) {
    sizeSnow(); addEventListener("resize", sizeSnow);
    new IntersectionObserver(([e]) => { snowing = e.isIntersecting; cancelAnimationFrame(snowRaf); if (snowing) snow(); }).observe(sky);
  }

  /* Through the window: scroll scales the cabin window until the glass fills the screen */
  const scene = $(".window-scene"), box = $(".window-box"), copy = $(".window-copy"), sv = $("[data-scene-video]");
  const vis = new IntersectionObserver(([e]) => { if (e.isIntersecting && !reduce.matches) sv.play().catch(() => {}); else sv.pause(); });
  vis.observe(scene);
  function windowScene() {
    if (reduce.matches) return;
    const r = scene.getBoundingClientRect(), span = r.height - innerHeight;
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.min(1, Math.max(0, -r.top / span));
    const bw = box.offsetWidth, bh = box.offsetHeight;
    // Final frame: the glass spans the width as a wide screen at the top, leaving a night band for the words
    const band = Math.max(copy.offsetHeight + 72, innerHeight * .26);
    const fitH = (innerHeight - band) / bh;
    const end = innerWidth < innerHeight ? fitH * .9 : Math.min(innerWidth * 1.04 / (bw * .7937), fitH);
    const k = Math.min(1, p / .75), ease = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const sc = 1 + (end - 1) * ease, gh = bh * .917 * end;
    const lift = ((innerHeight - band) / 2 - innerHeight / 2) * ease;
    box.style.setProperty("--s", sc.toFixed(4));
    box.style.setProperty("--y", lift.toFixed(1) + "px");
    const fo = Math.max(0, 1 - Math.max(0, k - .7) / .3);
    box.style.setProperty("--fo", fo.toFixed(3));
    box.classList.toggle("through", fo === 0);
    const co = Math.min(1, Math.max(0, (p - .74) / .16));
    copy.style.setProperty("--co", co.toFixed(3));
    $(".window-hint").style.setProperty("--co", Math.min(1, p * 6).toFixed(3));
    copy.classList.toggle("live", co > .5);
  }
  addEventListener("scroll", windowScene, {passive: true});
  addEventListener("resize", windowScene);
  windowScene();

  /* Respect reduced motion for the looping clip */
  // React renders the muted attribute as a property only, so set it before asking to play
  const loop = $(".ticket-media video");
  loop.muted = true; sv.muted = true;
  if (reduce.matches) { loop.removeAttribute("autoplay"); loop.pause(); } else loop.play().catch(() => {});
}
