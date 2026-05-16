import { contrastRatio, mix, normalizeHex, readableOn, rgbToHex } from "../design-system/color";
import { createSection, uid } from "../design-system/defaults";
import { FONTS } from "../design-system/fonts";
import { mergeSpec } from "../design-system/spec";
import type { Asset, Colors, Section, Spec, Typography } from "../design-system/types";

/**
 * Import an existing website as editable specification values.
 * Plain HTML is parsed in the browser. No script, style sheet or remote code runs.
 */

export type ParsedBlock = {
  tag: string;
  heading?: string;
  paragraphs: string[];
  items: { title: string; body: string }[];
  cta?: string;
  image?: { src: string; alt: string };
};

export type ImportReport = {
  sections: number;
  fonts: string[];
  colours: string[];
  images: number;
  warnings: string[];
};

export type ParsedSite = {
  title: string;
  description: string;
  colors: Colors;
  typography: Partial<Typography>;
  shape: { card: number; button: number; input: number; image: number };
  spacing: { section: number };
  navItems: string[];
  sections: Section[];
  assets: Asset[];
  report: ImportReport;
};

const DANGEROUS = "script, iframe, object, embed, noscript, template, svg, canvas, video, audio, form, style, link, meta, base";

function text(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function toHex(value: string): string | null {
  const raw = value.trim().toLowerCase();
  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (/^[0-9a-f]{3}$/.test(hex)) return normalizeHex(hex);
    if (/^[0-9a-f]{6}$/.test(hex)) return normalizeHex(hex);
    if (/^[0-9a-f]{8}$/.test(hex)) return normalizeHex(hex.slice(0, 6));
    return null;
  }
  const rgb = raw.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (rgb) {
    return rgbToHex({ r: Number(rgb[1]), g: Number(rgb[2]), b: Number(rgb[3]) });
  }
  return null;
}

type Buckets = { bg: Map<string, number>; fg: Map<string, number>; other: Map<string, number> };

function bump<K>(map: Map<K, number>, key: K, amount = 1) {
  map.set(key, (map.get(key) ?? 0) + amount);
}

/** Pure: read colour, size and radius declarations from CSS text. */
export function readCssSignals(css: string) {
  const buckets: Buckets = { bg: new Map(), fg: new Map(), other: new Map() };
  const sizes = new Map<number, number>();
  const radii = new Map<number, number>();
  const families = new Map<string, number>();
  const weights = new Map<number, number>();
  const lineHeights = new Map<number, number>();
  const paddings = new Map<number, number>();

  const declaration = /([a-zA-Z-]+)\s*:\s*([^;{}]+)/g;
  let match: RegExpExecArray | null;
  while ((match = declaration.exec(css))) {
    const property = match[1].toLowerCase();
    const value = match[2].trim();
    const colours = value.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)/g) ?? [];
    for (const colour of colours) {
      const hex = toHex(colour);
      if (!hex) continue;
      if (property.includes("background")) bump(buckets.bg, hex);
      else if (property === "color") bump(buckets.fg, hex);
      else bump(buckets.other, hex);
    }
    if (property === "font-family") {
      const first = value.split(",")[0]?.replace(/['"]/g, "").trim();
      if (first && !/^(inherit|initial|unset|-apple-system|system-ui|sans-serif|serif|monospace|var\()/i.test(first)) {
        bump(families, first);
      }
    }
    if (property === "font-size") {
      const px = value.match(/([\d.]+)px/);
      if (px) {
        const size = Math.round(Number(px[1]));
        if (size >= 10 && size <= 96) bump(sizes, size);
      }
    }
    if (property === "font-weight") {
      const weight = Number(value.replace("bold", "700").replace("normal", "400"));
      if ([300, 400, 500, 600, 700, 800].includes(weight)) bump(weights, weight);
    }
    if (property === "line-height") {
      const number = Number(value);
      if (Number.isFinite(number) && number >= 1.1 && number <= 2.2) {
        bump(lineHeights, Math.round(number * 100) / 100);
      }
    }
    if (property === "border-radius") {
      const px = value.match(/([\d.]+)px/);
      if (px) bump(radii, Math.round(Number(px[1])));
    }
    if (property === "padding" || property === "padding-top" || property === "padding-block") {
      const px = value.match(/([\d.]+)px/);
      if (px) {
        const size = Math.round(Number(px[1]));
        if (size >= 40 && size <= 220) bump(paddings, size);
      }
    }
  }

  const top = (map: Map<string, number>, fallback: string): string => {
    let best = fallback;
    let bestCount = 0;
    for (const [key, count] of map) {
      if (count > bestCount) {
        best = key;
        bestCount = count;
      }
    }
    return best;
  };
  const modeNumber = (map: Map<number, number>): number | null => {
    let best: number | null = null;
    let bestCount = 0;
    for (const [key, count] of map) {
      if (count > bestCount) {
        best = key;
        bestCount = count;
      }
    }
    return best;
  };

  return { buckets, sizes, radii, families, weights, lineHeights, paddings, top, modeNumber };
}

function nearestFont(name: string): { name: string; exact: boolean } {
  const lower = name.toLowerCase();
  const exact = FONTS.find((font) => font.name.toLowerCase() === lower);
  if (exact) return { name: exact.name, exact: true };
  const guessed = /mono|code|console/i.test(lower)
    ? "mono"
    : /slab|rockwell/i.test(lower)
      ? "slab"
      : /serif|georgia|times|garamond|playfair|baskerville|didot|bodoni/i.test(lower)
        ? "serif"
        : /script|hand|brush|caveat|marker/i.test(lower)
          ? "handwriting"
          : "sans";
  const candidate = FONTS.find((font) => font.category === guessed);
  return { name: candidate?.name ?? "Inter", exact: false };
}

function mostUsed(map: Map<string, number>, fallback: string): string {
  let best = fallback;
  let bestCount = 0;
  for (const [key, count] of map) {
    if (count > bestCount) {
      best = key;
      bestCount = count;
    }
  }
  return best;
}

function buildColors(buckets: Buckets): { colors: Colors; used: string[] } {
  const background = mostUsed(buckets.bg, "#FFFFFF");
  let foreground = mostUsed(buckets.fg, readableOn(background));
  if (contrastRatio(foreground, background) < 3) foreground = readableOn(background);

  const candidates = [...buckets.other.entries(), ...buckets.fg.entries(), ...buckets.bg.entries()]
    .filter(([hex]) => hex !== background && hex !== foreground)
    .sort((a, b) => b[1] - a[1])
    .map(([hex]) => hex);

  const primary = candidates[0] ?? foreground;
  const accent = candidates[1] ?? mix(primary, foreground, 0.4);
  const dark = contrastRatio(background, "#FFFFFF") < 4.5;
  const edge = dark ? "#FFFFFF" : "#000000";

  return {
    colors: {
      background,
      surface: mix(background, edge, 0.055),
      card: mix(background, edge, 0.09),
      foreground,
      muted: mix(background, foreground, 0.55),
      primary,
      secondary: mix(primary, foreground, 0.3),
      accent,
      border: mix(background, edge, dark ? 0.16 : 0.13),
      link: primary,
      hover: mix(primary, dark ? "#FFFFFF" : "#000000", 0.16),
      success: dark ? "#4CAF6E" : "#1F7A48",
      warning: dark ? "#D9A227" : "#8A5A12",
      danger: dark ? "#F0564B" : "#B3261E",
      focus: mix(primary, foreground, 0.3),
      disabled: mix(background, foreground, 0.35),
    },
    used: [background, foreground, primary, accent],
  };
}

function classify(block: ParsedBlock, index: number, total: number): Section["type"] {
  const words = `${block.heading ?? ""} ${block.paragraphs.join(" ")} ${block.cta ?? ""}`.toLowerCase();
  if (block.items.length >= 2) return "features";
  if (/contact|get in touch|email us|enquir/.test(words)) return "contact";
  if (/price|pricing|per month|\/mo|\$|plans?/.test(words)) return "pricing";
  if (block.tag === "footer") return "cta";
  if (block.paragraphs.length === 0 && block.cta) return "cta";
  if (index === 0 && block.heading) return "hero";
  if (index === total - 1 && block.cta) return "cta";
  if (block.image && block.paragraphs.length > 0) return "about";
  return block.heading ? "about" : "features";
}

export function parseHtmlSite(html: string, baseUrl?: string): ParsedSite {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const warnings: string[] = [];

  const cssSources: string[] = [];
  for (const style of Array.from(doc.querySelectorAll("style"))) cssSources.push(style.textContent ?? "");
  for (const element of Array.from(doc.querySelectorAll("[style]"))) cssSources.push(element.getAttribute("style") ?? "");
  const css = cssSources.join("\n");
  const signals = readCssSignals(css);

  for (const node of Array.from(doc.querySelectorAll(DANGEROUS))) node.remove();

  const title = text(doc.querySelector("title")?.textContent) || "Imported site";
  const description =
    text(doc.querySelector('meta[name="description"]')?.getAttribute("content")) ||
    text(doc.querySelector("p")?.textContent).slice(0, 150);

  const header = doc.querySelector("header, nav");
  const navItems = header
    ? Array.from(header.querySelectorAll("a"))
        .map((link) => text(link.textContent))
        .filter((label) => label.length > 1 && label.length < 24)
        .slice(0, 5)
    : [];
  if (navItems.length === 0) warnings.push("No navigation links were found, so the default menu is used.");

  const candidates = Array.from(
    doc.querySelectorAll("main > section, main > article, main > div, body > section, body > article, body > div"),
  ).filter((element) => (text(element.textContent).length > 60 || Boolean(element.querySelector("img"))) && element.children.length > 0);

  const blocks: ParsedBlock[] = [];
  const imageUrls = new Set<string>();
  const assets: Asset[] = [];

  for (const element of candidates.slice(0, 14)) {
    const headingElement = element.querySelector("h1, h2, h3");
    const heading = text(headingElement?.textContent);
    const paragraphs = Array.from(element.querySelectorAll("p"))
      .map((p) => text(p.textContent))
      .filter((p) => p.length > 24)
      .slice(0, 2);
    const ctaElement = element.querySelector("a[class*='btn'], button, a[class*='button'], a[role='button']");
    const cta = text(ctaElement?.textContent).slice(0, 40);

    const items: { title: string; body: string }[] = [];
    const itemHosts = Array.from(element.children).filter((child) =>
      Boolean(child.querySelector("h3, h4")),
    );
    for (const host of itemHosts.slice(0, 4)) {
      const itemHeading = text(host.querySelector("h3, h4")?.textContent);
      const itemBody = text(host.querySelector("p")?.textContent).slice(0, 160);
      if (itemHeading) items.push({ title: itemHeading, body: itemBody });
    }

    const image = element.querySelector("img");
    const rawSrc = image?.getAttribute("src") ?? image?.getAttribute("data-src");
    let imageOut: { src: string; alt: string } | undefined;
    if (rawSrc) {
      try {
        const absolute = new URL(rawSrc, baseUrl ?? "https://example.com").toString();
        if (/^(https?:|data:)/.test(absolute) && !imageUrls.has(absolute)) {
          imageUrls.add(absolute);
          imageOut = { src: absolute, alt: text(image?.getAttribute("alt")) };
          if (assets.length < 6) {
            assets.push({
              id: uid("asset"),
              name: absolute.split("/").pop()?.slice(0, 40) ?? "Imported image",
              dataUrl: absolute,
              alt: imageOut.alt,
              source: "uploaded",
              assignTo: assets.length === 0 ? "hero" : "gallery",
              treatment: { fit: "cover", opacity: 1, grayscale: false, blur: 0, radius: 0 },
            });
          }
        }
      } catch {
        // a broken image reference is not an error for the import
      }
    }

    if (!heading && paragraphs.length === 0 && items.length === 0) continue;
    blocks.push({
      tag: element.tagName.toLowerCase(),
      heading,
      paragraphs,
      items,
      cta,
      image: imageOut,
    });
  }

  if (blocks.length === 0) {
    const plain = text(doc.body?.textContent);
    if (plain) {
      blocks.push({ tag: "div", heading: title, paragraphs: [plain.slice(0, 240)], items: [] });
      warnings.push("The page had no clear blocks. The text was placed in one section.");
    }
  }
  if (blocks.length > 10) warnings.push(`Found ${blocks.length} blocks. The first 10 were imported as sections.`);

  const { colors, used } = buildColors(signals.buckets);

  const familyNames = [...signals.families.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  const headingFont = nearestFont(familyNames[0] ?? "Inter");
  const bodyFont = nearestFont(familyNames[1] ?? familyNames[0] ?? "Inter");
  const monoFont = nearestFont("IBM Plex Mono");
  if (!headingFont.exact && familyNames[0]) {
    warnings.push(`The original font “${familyNames[0]}” is not in the library. ${headingFont.name} is used instead and can be changed.`);
  }

  const bodySize = signals.modeNumber(signals.sizes) ?? 16;
  const largest = Math.max(bodySize, ...[...signals.sizes.keys()]);
  const scale = Math.min(1.6, Math.max(1.15, Math.round((largest / Math.max(13, bodySize)) * 100) / 100));
  const lineHeight = signals.modeNumber(signals.lineHeights) ?? 1.55;
  const headingWeight = Math.min(800, Math.max(400, signals.modeNumber(signals.weights) ?? 600));
  const radius = Math.min(28, Math.max(0, signals.modeNumber(signals.radii) ?? 0));
  const sectionSpacing = Math.min(180, Math.max(48, signals.modeNumber(signals.paddings) ?? 96));

  const sections: Section[] = blocks.slice(0, 10).map((block, index) => {
    const type = classify(block, index, Math.min(blocks.length, 10));
    const section = createSection(type, {
      heading: block.heading || (index === 0 ? title : undefined),
      body: block.paragraphs.join("\n\n") || undefined,
      cta: block.cta || undefined,
      items: block.items.length > 0 ? block.items : type === "features" ? createSection("features").items : undefined,
      eyebrow: index === 0 ? "Imported" : undefined,
    });
    return section;
  });

  const report: ImportReport = {
    sections: sections.length,
    fonts: [headingFont.name, bodyFont.name].filter((name, index, all) => all.indexOf(name) === index),
    colours: used,
    images: assets.length,
    warnings,
  };

  return {
    title,
    description,
    colors,
    typography: {
      display: headingFont.name,
      heading: headingFont.name,
      body: bodyFont.name,
      mono: monoFont.name,
      bodySize: Math.min(20, Math.max(14, bodySize)),
      scale,
      lineHeight,
      headingWeight,
    },
    shape: { card: radius, button: Math.min(12, radius), input: Math.min(12, radius), image: Math.min(8, radius) },
    spacing: { section: sectionSpacing },
    navItems,
    sections,
    assets,
    report,
  };
}

/** Turn the parsed site into a full specification the studio can edit. */
export function siteToSpec(site: ParsedSite, base: Spec): Spec {
  const page = {
    id: uid("page"),
    name: "Home",
    path: "/",
    template: "custom" as const,
    sections: site.sections,
  };

  const next = mergeSpec(base, {
    theme: { id: "imported", name: "Imported site", tags: ["imported"] },
    brief: {
      name: site.title.slice(0, 60) || "Imported project",
      category: "other" as const,
      purpose: site.description.slice(0, 160),
      audience: "",
      description: "Imported from your website. Every value is editable.",
    },
    branding: { name: site.title.slice(0, 60) || "Imported project", logo: "wordmark" as const },
    colors: site.colors,
    typography: site.typography,
    shape: { ...base.shape, ...site.shape },
    spacing: { ...base.spacing, section: site.spacing.section },
    layout: site.navItems.length > 0 ? { navItems: site.navItems } : {},
    pages: [page],
    assets: site.assets,
    seo: {
      title: site.title.slice(0, 60),
      description: site.description.slice(0, 160),
      canonical: "",
      ogImage: "",
      robots: "index,follow" as const,
    },
  });

  return { ...next, version: 1 };
}

export function readHtmlFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("The file could not be read."));
    reader.readAsText(file);
  });
}
