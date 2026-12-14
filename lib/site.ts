// The site's public address, used for the canonical link, Open Graph, the sitemap and robots.txt.
// NEXT_PUBLIC_SITE_URL wins; on Vercel the project's production domain is used, so every
// deployment declares the same canonical address.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000")
).replace(/\/$/, "");
