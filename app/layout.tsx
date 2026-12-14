import type { Metadata, Viewport } from "next";
import { EB_Garamond } from "next/font/google";
import { release } from "@/content/release";
import "./globals.css";

const garamond = EB_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-garamond", display: "swap" });

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${release.title} by ${release.artist}: the single and the short film`,
  description: release.summary,
  openGraph: {
    title: `${release.artist} - ${release.title}`,
    description: release.summary,
    images: [{ url: release.cover.src, width: 1600, height: 1600, alt: release.cover.alt }],
    type: "music.song",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#181715", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={garamond.variable}>
      <body>
        <noscript>
          <style>{`.split-parent{visibility:visible!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
