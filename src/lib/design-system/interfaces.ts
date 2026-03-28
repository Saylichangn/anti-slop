import type { DeepPartial, Spec } from "./types";

/**
 * Interface recipes: one click sets navigation, buttons, cards, inputs, shape,
 * density and motion together. Every value stays editable afterwards.
 */
export type InterfaceRecipe = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  patch: DeepPartial<Spec>;
};

export const INTERFACE_RECIPES: InterfaceRecipe[] = [
  {
    id: "technical",
    name: "Technical console",
    description: "Bordered nav, outline buttons, tight cards, mono labels, compact rhythm.",
    tags: ["product", "dark", "dense"],
    patch: {
      components: { nav: "bordered", button: "outline", card: "bordered", input: "outline", badge: "outline", footer: "minimal" },
      shape: { button: 0, card: 2, input: 0, image: 0, border: "solid", borderWidth: 1 },
      spacing: { density: "compact", section: 72, sectionMobile: 48, cardPadding: 18, buttonPadding: 10, gapScale: 0.85 },
      layout: { grid: "twelve-column", gap: 16 },
      motion: { style: "none", scope: "hero", duration: 140 },
    },
  },
  {
    id: "editorial",
    name: "Editorial magazine",
    description: "Hairline rules, underlined links, no cards, generous measure.",
    tags: ["editorial", "light", "text"],
    patch: {
      components: { nav: "centered", button: "editorial", card: "editorial", input: "underline", badge: "outline", footer: "editorial" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "solid", borderWidth: 1 },
      spacing: { density: "comfortable", section: 112, sectionMobile: 64, cardPadding: 24, buttonPadding: 14, gapScale: 1 },
      layout: { grid: "editorial", gap: 32, align: "left" },
      typography: { textWidth: 58, tracking: -0.015 },
      motion: { style: "none", scope: "hero", duration: 200 },
    },
  },
  {
    id: "luxury",
    name: "Quiet luxury",
    description: "Centred nav, flat cards, wide spacing, slow reveals.",
    tags: ["premium", "spacious"],
    patch: {
      components: { nav: "centered", button: "editorial", card: "flat", input: "underline", badge: "outline", footer: "editorial" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "solid", borderWidth: 1 },
      spacing: { density: "spacious", section: 160, sectionMobile: 88, cardPadding: 32, buttonPadding: 16, gapScale: 1.2 },
      layout: { grid: "asymmetric", gap: 32, align: "left" },
      motion: { style: "subtle", scope: "hero", duration: 600, easing: "cubic-bezier(0.16,1,0.3,1)" },
    },
  },
  {
    id: "brutal",
    name: "Brutal blocks",
    description: "2px rules, square corners, hard shadow, no motion.",
    tags: ["bold", "raw"],
    patch: {
      components: { nav: "bordered", button: "outline", card: "bordered", input: "outline", badge: "solid", footer: "minimal" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "solid", borderWidth: 2 },
      spacing: { density: "compact", section: 72, sectionMobile: 48, cardPadding: 20, buttonPadding: 14, gapScale: 0.8 },
      effects: { shadows: "hard", glow: 0, background: "solid" },
      motion: { style: "none", scope: "hero", duration: 120 },
    },
  },
  {
    id: "swiss",
    name: "Swiss grid",
    description: "Strict columns, split nav, one accent, small radii.",
    tags: ["system", "light"],
    patch: {
      components: { nav: "split", button: "solid", card: "flat", input: "outline", badge: "solid", footer: "columns" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "solid", borderWidth: 1 },
      spacing: { density: "comfortable", section: 96, sectionMobile: 56, cardPadding: 20, buttonPadding: 12, gapScale: 0.9 },
      layout: { grid: "twelve-column", gap: 20, align: "left" },
      typography: { tracking: -0.03 },
      motion: { style: "none", scope: "hero", duration: 160 },
    },
  },
  {
    id: "commerce",
    name: "Boutique commerce",
    description: "Soft cards, image-first grid, pill buttons, medium rhythm.",
    tags: ["shop", "warm"],
    patch: {
      components: { nav: "minimal", button: "solid", card: "elevated", input: "filled", badge: "soft", footer: "columns" },
      shape: { button: 999, card: 12, input: 10, image: 8, border: "solid", borderWidth: 1 },
      spacing: { density: "comfortable", section: 96, sectionMobile: 56, cardPadding: 22, buttonPadding: 14, gapScale: 1 },
      layout: { grid: "two-column", gap: 24 },
      motion: { style: "subtle", scope: "sections", duration: 300 },
    },
  },
  {
    id: "portfolio",
    name: "Portfolio minimal",
    description: "Huge type, very wide spacing, no cards, one image per row.",
    tags: ["personal", "quiet"],
    patch: {
      components: { nav: "minimal", button: "ghost", card: "flat", input: "underline", badge: "outline", footer: "minimal" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "none", borderWidth: 0 },
      spacing: { density: "spacious", section: 176, sectionMobile: 88, cardPadding: 24, buttonPadding: 12, gapScale: 1.1 },
      layout: { grid: "asymmetric", gap: 40, align: "left" },
      typography: { scale: 1.4, tracking: -0.03 },
      motion: { style: "subtle", scope: "hero", duration: 700, easing: "cubic-bezier(0.16,1,0.3,1)" },
    },
  },
  {
    id: "playful",
    name: "Playful cards",
    description: "Rounded cards, thick borders, bento grid, spring hover.",
    tags: ["friendly", "bold"],
    patch: {
      components: { nav: "pill", button: "solid", card: "bordered", input: "outline", badge: "solid", footer: "columns" },
      shape: { button: 999, card: 22, input: 14, image: 18, border: "solid", borderWidth: 2 },
      spacing: { density: "comfortable", section: 88, sectionMobile: 56, cardPadding: 22, buttonPadding: 14, gapScale: 1 },
      layout: { grid: "bento", gap: 20 },
      effects: { shadows: "hard", glow: 0 },
      motion: { style: "subtle", scope: "sections", duration: 260, easing: "cubic-bezier(0.34,1.56,0.64,1)" },
    },
  },
  {
    id: "docs",
    name: "Documentation",
    description: "Sidebar rhythm, compact type, split nav, clear rules.",
    tags: ["product", "text", "dense"],
    patch: {
      components: { nav: "split", button: "outline", card: "bordered", input: "outline", badge: "soft", footer: "minimal" },
      shape: { button: 4, card: 6, input: 4, image: 4, border: "solid", borderWidth: 1 },
      spacing: { density: "compact", section: 64, sectionMobile: 40, cardPadding: 16, buttonPadding: 9, gapScale: 0.8 },
      layout: { grid: "sidebar", gap: 20, align: "left" },
      typography: { bodySize: 15, textWidth: 74, scale: 1.18 },
      motion: { style: "none", scope: "hero", duration: 120 },
    },
  },
  {
    id: "agency",
    name: "Agency collage",
    description: "Overlapping blocks, big radii contrast, loud type, bento.",
    tags: ["bold", "creative"],
    patch: {
      components: { nav: "bordered", button: "solid", card: "flat", input: "filled", badge: "solid", footer: "editorial" },
      shape: { button: 4, card: 0, input: 4, image: 2, border: "solid", borderWidth: 2 },
      spacing: { density: "comfortable", section: 104, sectionMobile: 64, cardPadding: 26, buttonPadding: 14, gapScale: 1.05 },
      layout: { grid: "bento", gap: 18 },
      typography: { scale: 1.42, headingWeight: 800, tracking: -0.04 },
      motion: { style: "expressive", scope: "sections", duration: 420 },
    },
  },
  {
    id: "corporate",
    name: "Corporate trust",
    description: "Split nav, soft shadows, small radii, steady rhythm.",
    tags: ["business", "light"],
    patch: {
      components: { nav: "split", button: "solid", card: "elevated", input: "outline", badge: "soft", footer: "columns" },
      shape: { button: 6, card: 8, input: 6, image: 4, border: "solid", borderWidth: 1 },
      spacing: { density: "comfortable", section: 96, sectionMobile: 60, cardPadding: 24, buttonPadding: 12, gapScale: 1 },
      layout: { grid: "twelve-column", gap: 24, align: "left" },
      effects: { shadows: "soft", glow: 0 },
      motion: { style: "subtle", scope: "hero", duration: 200 },
    },
  },
  {
    id: "terminal",
    name: "Terminal wire",
    description: "Monospace everything, zero radius, hairlines, no shadows.",
    tags: ["dark", "technical", "raw"],
    patch: {
      components: { nav: "bordered", button: "outline", card: "bordered", input: "underline", badge: "outline", footer: "minimal" },
      shape: { button: 0, card: 0, input: 0, image: 0, border: "solid", borderWidth: 1 },
      spacing: { density: "compact", section: 64, sectionMobile: 44, cardPadding: 16, buttonPadding: 10, gapScale: 0.8 },
      layout: { grid: "two-column", gap: 16 },
      effects: { shadows: "none", glow: 24 },
      motion: { style: "none", scope: "hero", duration: 120 },
    },
  },
];

/** 5 nav × 4 button × 5 card × 3 input × 3 badge × 3 footer × 9 grid × 3 density × 6 radius sets × 2 align. */
export const INTERFACE_COMBINATIONS =
  5 * 4 * 5 * 3 * 3 * 3 * 9 * 3 * 6 * 2;
