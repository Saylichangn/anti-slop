export type FontCategory = "sans" | "serif" | "slab" | "display" | "mono" | "handwriting";

export type FontEntry = { name: string; category: FontCategory; note?: string };

export const FONT_CATEGORIES: { value: FontCategory; label: string; count?: number }[] = [
  { value: "sans", label: "Sans serif" },
  { value: "serif", label: "Serif" },
  { value: "slab", label: "Slab" },
  { value: "display", label: "Display" },
  { value: "mono", label: "Monospace" },
  { value: "handwriting", label: "Handwriting" },
];

/** Real family names from the Google Fonts library. Each one is loaded from Google Fonts on demand. */
export const FONT_CATALOGUE: FontEntry[] = [
  // sans
  { name: "Inter", category: "sans", note: "Neutral, screen first" },
  { name: "Manrope", category: "sans", note: "Geometric, friendly" },
  { name: "DM Sans", category: "sans" },
  { name: "Space Grotesk", category: "sans", note: "Technical" },
  { name: "Archivo", category: "sans", note: "Grotesque, sturdy" },
  { name: "Sora", category: "sans" },
  { name: "Outfit", category: "sans" },
  { name: "Bricolage Grotesque", category: "sans", note: "Loud, variable" },
  { name: "Syne", category: "sans", note: "Art space" },
  { name: "Instrument Sans", category: "sans" },
  { name: "IBM Plex Sans", category: "sans" },
  { name: "Work Sans", category: "sans" },
  { name: "Karla", category: "sans" },
  { name: "Rubik", category: "sans" },
  { name: "Nunito", category: "sans" },
  { name: "Nunito Sans", category: "sans" },
  { name: "Poppins", category: "sans", note: "Geometric classic" },
  { name: "Montserrat", category: "sans" },
  { name: "Raleway", category: "sans" },
  { name: "Lato", category: "sans" },
  { name: "Open Sans", category: "sans" },
  { name: "Roboto", category: "sans" },
  { name: "Roboto Condensed", category: "sans" },
  { name: "Roboto Flex", category: "sans" },
  { name: "Mulish", category: "sans" },
  { name: "Figtree", category: "sans" },
  { name: "Plus Jakarta Sans", category: "sans" },
  { name: "Public Sans", category: "sans" },
  { name: "Noto Sans", category: "sans" },
  { name: "Source Sans 3", category: "sans" },
  { name: "Fira Sans", category: "sans" },
  { name: "Cabin", category: "sans" },
  { name: "Quicksand", category: "sans" },
  { name: "Josefin Sans", category: "sans" },
  { name: "Urbanist", category: "sans" },
  { name: "Lexend", category: "sans", note: "Readability" },
  { name: "Onest", category: "sans" },
  { name: "Schibsted Grotesk", category: "sans" },
  { name: "Albert Sans", category: "sans" },
  { name: "Be Vietnam Pro", category: "sans" },
  { name: "Epilogue", category: "sans" },
  { name: "Red Hat Display", category: "sans" },
  { name: "Red Hat Text", category: "sans" },
  { name: "Hanken Grotesk", category: "sans" },
  { name: "Gabarito", category: "sans" },
  { name: "Wix Madefor Display", category: "sans" },
  { name: "Wix Madefor Text", category: "sans" },
  { name: "Golos Text", category: "sans" },
  { name: "Unbounded", category: "sans", note: "Wide display" },
  { name: "Chivo", category: "sans" },
  { name: "Asap", category: "sans" },
  { name: "Barlow", category: "sans" },
  { name: "Heebo", category: "sans" },
  { name: "Assistant", category: "sans" },
  { name: "Inter Tight", category: "sans" },
  { name: "Geist", category: "sans" },
  { name: "Instrument Sans", category: "sans" },
  { name: "Roboto Slab", category: "slab" },

  // serif
  { name: "Playfair Display", category: "serif", note: "High contrast" },
  { name: "Fraunces", category: "serif", note: "Soft, opinionated" },
  { name: "Instrument Serif", category: "serif", note: "Editorial display" },
  { name: "Cormorant Garamond", category: "serif", note: "Bookish" },
  { name: "Newsreader", category: "serif" },
  { name: "Libre Baskerville", category: "serif" },
  { name: "Bodoni Moda", category: "serif", note: "Fashion" },
  { name: "Lora", category: "serif" },
  { name: "Merriweather", category: "serif" },
  { name: "PT Serif", category: "serif" },
  { name: "Source Serif 4", category: "serif" },
  { name: "Crimson Pro", category: "serif" },
  { name: "EB Garamond", category: "serif" },
  { name: "Crimson Text", category: "serif" },
  { name: "Spectral", category: "serif" },
  { name: "Bitter", category: "serif" },
  { name: "Domine", category: "serif" },
  { name: "Frank Ruhl Libre", category: "serif" },
  { name: "Noto Serif", category: "serif" },
  { name: "DM Serif Display", category: "serif" },
  { name: "DM Serif Text", category: "serif" },
  { name: "Abril Fatface", category: "display", note: "Poster" },
  { name: "Zilla Slab", category: "slab" },
  { name: "Arvo", category: "slab" },
  { name: "Bree Serif", category: "slab" },
  { name: "Slabo 27px", category: "slab" },
  { name: "Roboto Slab", category: "slab" },
  { name: "Alice", category: "serif" },
  { name: "Prata", category: "serif" },
  { name: "Marcellus", category: "serif" },
  { name: "Cardo", category: "serif" },
  { name: "Cormorant", category: "serif" },
  { name: "Cormorant Infant", category: "serif" },
  { name: "Gilda Display", category: "serif" },
  { name: "Italiana", category: "serif" },
  { name: "Tenor Sans", category: "sans" },
  { name: "Forum", category: "serif" },
  { name: "Cinzel", category: "display", note: "Roman caps" },
  { name: "Vollkorn", category: "serif" },
  { name: "Petrona", category: "serif" },
  { name: "Literata", category: "serif" },
  { name: "Young Serif", category: "serif", note: "Heavy display" },
  { name: "Yeseva One", category: "display" },
  { name: "Lustria", category: "serif" },
  { name: "Neuton", category: "serif" },
  { name: "Gelasio", category: "serif" },
  { name: "Faustina", category: "serif" },
  { name: "Buenard", category: "serif" },
  { name: "Trirong", category: "serif" },
  { name: "Judson", category: "serif" },
  { name: "Alegreya", category: "serif" },

  // mono
  { name: "IBM Plex Mono", category: "mono" },
  { name: "JetBrains Mono", category: "mono" },
  { name: "Space Mono", category: "mono", note: "Quirky" },
  { name: "Fira Code", category: "mono" },
  { name: "Source Code Pro", category: "mono" },
  { name: "Roboto Mono", category: "mono" },
  { name: "Inconsolata", category: "mono" },
  { name: "Ubuntu Mono", category: "mono" },
  { name: "Cousine", category: "mono" },
  { name: "DM Mono", category: "mono" },
  { name: "Red Hat Mono", category: "mono" },
  { name: "Martian Mono", category: "mono", note: "Wide, technical" },
  { name: "Geist Mono", category: "mono" },
  { name: "Azeret Mono", category: "mono" },
  { name: "Chivo Mono", category: "mono" },
  { name: "Anonymous Pro", category: "mono" },
  { name: "Cutive Mono", category: "mono" },
  { name: "Nanum Gothic Coding", category: "mono" },

  // display
  { name: "Bebas Neue", category: "display", note: "Condensed caps" },
  { name: "Anton", category: "display", note: "Poster weight" },
  { name: "Archivo Black", category: "display" },
  { name: "Oswald", category: "display" },
  { name: "Barlow Condensed", category: "display" },
  { name: "Barlow Semi Condensed", category: "display" },
  { name: "Teko", category: "display" },
  { name: "Fjalla One", category: "display" },
  { name: "Righteous", category: "display" },
  { name: "Alfa Slab One", category: "display" },
  { name: "Rye", category: "display" },
  { name: "Passion One", category: "display" },
  { name: "Russo One", category: "display" },
  { name: "Bungee", category: "display" },
  { name: "Monoton", category: "display" },
  { name: "Audiowide", category: "display" },
  { name: "Orbitron", category: "display" },
  { name: "Michroma", category: "display" },
  { name: "Chakra Petch", category: "display" },
  { name: "Rajdhani", category: "display" },
  { name: "Saira", category: "sans" },
  { name: "Saira Condensed", category: "display" },
  { name: "Exo 2", category: "display" },
  { name: "Oxanium", category: "display" },
  { name: "Days One", category: "display" },
  { name: "Bricolage Grotesque", category: "display" },
  { name: "Bebas Neue", category: "display" },
  { name: "Staatliches", category: "display" },
  { name: "Big Shoulders Display", category: "display" },
  { name: "Archivo Narrow", category: "sans" },
  { name: "Fraunces", category: "display" },
  { name: "Cormorant Upright", category: "display" },
  { name: "Poiret One", category: "display" },
  { name: "Julius Sans One", category: "display" },

  // handwriting
  { name: "Caveat", category: "handwriting" },
  { name: "Pacifico", category: "handwriting" },
  { name: "Dancing Script", category: "handwriting" },
  { name: "Satisfy", category: "handwriting" },
  { name: "Great Vibes", category: "handwriting" },
  { name: "Kalam", category: "handwriting" },
  { name: "Shadows Into Light", category: "handwriting" },
  { name: "Indie Flower", category: "handwriting" },
  { name: "Patrick Hand", category: "handwriting" },
  { name: "Amatic SC", category: "handwriting" },
  { name: "Permanent Marker", category: "handwriting" },
  { name: "Gloria Hallelujah", category: "handwriting" },
  { name: "Nanum Pen Script", category: "handwriting" },
  { name: "Nothing You Could Do", category: "handwriting" },
  { name: "Reenie Beanie", category: "handwriting" },
  { name: "Caveat Brush", category: "handwriting" },
  { name: "Sacramento", category: "handwriting" },
];

// keep one entry per family
export const FONTS: FontEntry[] = FONT_CATALOGUE.filter(
  (font, index, all) => all.findIndex((other) => other.name === font.name) === index,
);

export const FONT_COUNT = FONTS.length;

const GENERIC: Record<FontCategory, string> = {
  sans: "system-ui, sans-serif",
  serif: "Georgia, serif",
  slab: "Rockwell, Georgia, serif",
  display: "system-ui, sans-serif",
  mono: "ui-monospace, monospace",
  handwriting: "cursive",
};

export function fontStack(name: string): string {
  const entry = FONTS.find((font) => font.name === name);
  const fallback = GENERIC[entry?.category ?? "sans"];
  return `'${name}', ${fallback}`;
}

export function fontCategory(name: string): FontCategory {
  return FONTS.find((font) => font.name === name)?.category ?? "sans";
}

const loaded = new Set<string>();

/** Load families from Google Fonts. Regular weight only, so a missing weight cannot fail the whole request. */
export function ensureFonts(names: string[]): void {
  if (typeof document === "undefined") return;
  const batch = names
    .filter((name) => name && !loaded.has(name))
    .map((name) => name.replace(/ /g, "+"));
  if (batch.length === 0) return;
  for (const name of names) loaded.add(name);

  const chunks: string[][] = [];
  for (let i = 0; i < batch.length; i += 25) chunks.push(batch.slice(i, i + 25));
  for (const chunk of chunks) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${chunk.map((name) => `family=${name}`).join("&")}&display=swap`;
    link.dataset.fontBatch = "true";
    document.head.appendChild(link);
  }
}

export const FONT_SAMPLE = "Handgloves 0123";
