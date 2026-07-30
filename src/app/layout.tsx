import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anti-Slop — design the site, then hand it to a coding agent",
  description:
    "A design studio for people who refuse generic AI websites. Choose the theme, type, colour, layout and motion. The studio writes a specification you can paste into a coding agent.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300..700&family=Manrope:wght@300..700&family=DM+Sans:wght@300..700&family=Space+Grotesk:wght@300..700&family=Archivo:wght@300..800&family=Sora:wght@300..700&family=Outfit:wght@300..700&family=Bricolage+Grotesque:wght@300..800&family=Syne:wght@400..800&family=Instrument+Sans:wght@400..700&family=IBM+Plex+Sans:wght@300;400;500;600&family=Playfair+Display:wght@400..800&family=Fraunces:wght@300..800&family=Instrument+Serif:ital@0;1&family=Cormorant+Garamond:wght@300..600&family=Newsreader:wght@300..600&family=Libre+Baskerville:ital,wght@0,400;0,700&family=Bodoni+Moda:wght@400..700&family=IBM+Plex+Mono:wght@300;400;500&family=JetBrains+Mono:wght@300;400;500&family=Space+Mono:wght@400;700&family=Caveat:wght@400..600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
