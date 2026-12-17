import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Sans, Literata } from "next/font/google";
import { release } from "@/content/release";
import { siteUrl } from "@/lib/site";

// Release kit display: a high-contrast Didone at its light, hairline optical size. Text: a plain, open sans.
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });
// The home page is set in one face: Literata, a screen serif with optical sizes.
const literata = Literata({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-literata", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${release.title} by ${release.artist}: the single and the short film`,
  description: release.summary,
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: `${release.artist} - ${release.title}`,
    description: release.summary,
    images: [{ url: "/media/alpine.webp", alt: "An orange gondola above the snow at blue hour" }],
    type: "music.song",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0a1626", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${literata.variable}`} suppressHydrationWarning>
      <body>
        {children}
      </body>
    </html>
  );
}

