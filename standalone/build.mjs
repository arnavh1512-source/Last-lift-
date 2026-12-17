// Inlines every file under media/ into one self-contained HTML file.
// Usage: node standalone/build.mjs  ->  standalone/last-lift.html
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const types = { webp: "image/webp", jpg: "image/jpeg", mp4: "video/mp4", mp3: "audio/mpeg", woff2: "font/woff2" };
const cache = new Map();
const dataUri = name => {
  if (!cache.has(name)) {
    const ext = name.split(".").pop();
    cache.set(name, `data:${types[ext]};base64,` + readFileSync(join(here, "media", name)).toString("base64"));
  }
  return cache.get(name);
};
const html = readFileSync(join(here, "index.html"), "utf8")
  .replace(/media\/([\w.-]+\.(?:webp|jpg|mp4|mp3|woff2))/g, (_, name) => dataUri(name));
const out = join(here, "last-lift.html");
writeFileSync(out, html);
console.log(`wrote ${out}: ${(statSync(out).size / 1048576).toFixed(1)} MB, ${cache.size} files inlined`);
