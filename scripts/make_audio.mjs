// Writes the sample preview track: 48 seconds of slow pads, made in code.
// Run: node scripts/make_audio.mjs   (ffmpeg turns the WAV into an MP3)
import { writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "media");
const rate = 44100;
const seconds = 48;
const n = rate * seconds;
const left = new Float32Array(n);
const right = new Float32Array(n);

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// D minor, B-flat, F, C: four bars of twelve seconds, one chord each.
const chords = [
  [50, 57, 62, 65, 69],
  [46, 53, 58, 62, 65],
  [53, 57, 60, 65, 72],
  [48, 55, 60, 64, 67],
];
const bar = seconds / chords.length;

for (let c = 0; c < chords.length; c++) {
  const start = Math.floor(c * bar * rate);
  const len = Math.floor((bar + 3) * rate);
  for (const [k, note] of chords[c].entries()) {
    const f = hz(note);
    const pan = (k / (chords[c].length - 1)) * 0.8 + 0.1;
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / rate;
      const env = Math.min(1, t / 2.5) * Math.max(0, Math.min(1, (bar + 3 - t) / 3));
      const s =
        (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * t + 1) + 0.18 * Math.sin(2 * Math.PI * f * 2 * t)) *
        env * 0.055 * (1 + 0.15 * Math.sin(2 * Math.PI * 0.2 * t + k));
      left[start + i] += s * (1 - pan);
      right[start + i] += s * pan;
    }
  }
}

// a soft heartbeat pulse on every second beat at 70 bpm
const beat = 60 / 70;
for (let b = 0; b * beat < seconds; b += 2) {
  const start = Math.floor(b * beat * rate);
  for (let i = 0; i < rate * 0.4 && start + i < n; i++) {
    const t = i / rate;
    const s = Math.sin(2 * Math.PI * (55 - t * 30) * t) * Math.exp(-t * 9) * 0.22;
    left[start + i] += s;
    right[start + i] += s;
  }
}

// fade in and out
for (let i = 0; i < n; i++) {
  const t = i / rate;
  const g = Math.min(1, t / 2) * Math.min(1, (seconds - t) / 4);
  left[i] *= g;
  right[i] *= g;
}

const buf = Buffer.alloc(44 + n * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) {
  buf.writeInt16LE(Math.max(-1, Math.min(1, left[i])) * 32767, 44 + i * 4);
  buf.writeInt16LE(Math.max(-1, Math.min(1, right[i])) * 32767, 46 + i * 4);
}
const wav = join(out, "preview.wav");
writeFileSync(wav, buf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "128k", join(out, "last-lift-preview.mp3")]);
unlinkSync(wav);
console.log("wrote last-lift-preview.mp3");
