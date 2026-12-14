import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Sans } from "next/font/google";
import { release } from "@/content/release";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Display: a high-contrast Didone at its light, hairline optical size. Text: a plain, open sans.
const display = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${release.title} by ${release.artist}: the single and the short film`,
  description: release.summary,
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: `${release.artist} - ${release.title}`,
    description: release.summary,
    images: [{ url: release.cover.src, width: 1600, height: 1600, alt: release.cover.alt }],
    type: "music.song",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b1a33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <noscript>
          <style>{`.split-parent{visibility:visible!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
