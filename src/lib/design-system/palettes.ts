import { isDark, mix } from "./color";
import type { Colors } from "./types";

export type Palette = {
  id: string;
  name: string;
  group: "Dark" | "Light" | "Warm" | "Cool" | "Bold" | "Muted";
  colors: Colors;
};

type Seed = {
  id: string;
  name: string;
  group: Palette["group"];
  bg: string;
  fg: string;
  primary: string;
  accent: string;
  surface?: string;
  card?: string;
};

function build(seed: Seed): Palette {
  const dark = isDark(seed.bg);
  const edge = dark ? "#FFFFFF" : "#000000";
  return {
    id: seed.id,
    name: seed.name,
    group: seed.group,
    colors: {
      background: seed.bg,
      surface: seed.surface ?? mix(seed.bg, edge, 0.055),
      card: seed.card ?? mix(seed.bg, edge, 0.095),
      foreground: seed.fg,
      muted: mix(seed.bg, seed.fg, 0.55),
      primary: seed.primary,
      secondary: mix(seed.primary, seed.fg, 0.32),
      accent: seed.accent,
      border: mix(seed.bg, edge, dark ? 0.16 : 0.13),
      link: seed.primary,
      hover: mix(seed.primary, dark ? "#FFFFFF" : "#000000", 0.16),
      success: dark ? "#4CAF6E" : "#1F7A48",
      warning: dark ? "#D9A227" : "#8A5A12",
      danger: dark ? "#F0564B" : "#B3261E",
      focus: mix(seed.primary, seed.fg, 0.3),
      disabled: mix(seed.bg, seed.fg, 0.32),
    },
  };
}

export const PALETTES: Palette[] = [
  build({ id: "signal-night", name: "Signal night", group: "Dark", bg: "#07080C", fg: "#F2F4F8", primary: "#4A6CFF", accent: "#67D4C4" }),
  build({ id: "paper-ink", name: "Paper and ink", group: "Light", bg: "#F6F4EF", fg: "#14140F", primary: "#1F1F1A", accent: "#B4562F" }),
  build({ id: "luxe-cream", name: "Luxe cream", group: "Warm", bg: "#EDE5D8", fg: "#25231F", primary: "#A77B53", accent: "#3F4A3E" }),
  build({ id: "graphite-red", name: "Graphite and red", group: "Dark", bg: "#101113", fg: "#F0F0EE", primary: "#E2483D", accent: "#F08A80" }),
  build({ id: "forest-clay", name: "Forest and clay", group: "Warm", bg: "#F2EFE7", fg: "#1F2A22", primary: "#3F5E43", accent: "#B4562F" }),
  build({ id: "neon-violet", name: "Neon violet", group: "Bold", bg: "#0B0710", fg: "#F6EEFF", primary: "#C77DFF", accent: "#00F0FF" }),
  build({ id: "ice-corporate", name: "Ice corporate", group: "Cool", bg: "#FFFFFF", fg: "#0F1B2D", primary: "#1E4FA3", accent: "#00A3A3" }),
  build({ id: "bauhaus", name: "Bauhaus primaries", group: "Bold", bg: "#F7F4EC", fg: "#1A1A1A", primary: "#D8402F", accent: "#1F4FD8" }),
  build({ id: "deep-sea", name: "Deep sea", group: "Dark", bg: "#04121A", fg: "#E6F4F8", primary: "#3FB6C9", accent: "#F2B950" }),
  build({ id: "midnight-plum", name: "Midnight plum", group: "Dark", bg: "#120B16", fg: "#F5EDF8", primary: "#B26BD6", accent: "#7CC9A8" }),
  build({ id: "walnut", name: "Walnut", group: "Warm", bg: "#1B1411", fg: "#F3E9DF", primary: "#C98B5B", accent: "#8FA07C" }),
  build({ id: "oatmilk", name: "Oatmilk", group: "Warm", bg: "#FAF6EE", fg: "#2A2620", primary: "#8A6A45", accent: "#4E6B58" }),
  build({ id: "slate-mist", name: "Slate mist", group: "Cool", bg: "#EEF1F5", fg: "#1B2430", primary: "#3A5A8C", accent: "#2E8B87" }),
  build({ id: "moss", name: "Moss", group: "Muted", bg: "#E9EDE2", fg: "#242C20", primary: "#5A6E45", accent: "#9C6B45" }),
  build({ id: "terracotta", name: "Terracotta", group: "Warm", bg: "#F4E3D7", fg: "#3B2419", primary: "#B5532E", accent: "#3F6A5C" }),
  build({ id: "monochrome", name: "Monochrome", group: "Light", bg: "#FFFFFF", fg: "#0B0B0B", primary: "#0B0B0B", accent: "#6B6B6B" }),
  build({ id: "carbon", name: "Carbon", group: "Dark", bg: "#0B0C0D", fg: "#EDEDED", primary: "#EDEDED", accent: "#8C8C8C" }),
  build({ id: "acid", name: "Acid", group: "Bold", bg: "#0D0D0A", fg: "#F4F4EC", primary: "#C8FF3D", accent: "#FF5C38" }),
  build({ id: "sunrise", name: "Sunrise", group: "Bold", bg: "#FFF2E4", fg: "#2B1B12", primary: "#F26B3A", accent: "#F2B705" }),
  build({ id: "lavender", name: "Lavender field", group: "Muted", bg: "#F3F0FA", fg: "#241F33", primary: "#7A6BB5", accent: "#C98BA8" }),
  build({ id: "cement", name: "Cement", group: "Muted", bg: "#E7E6E2", fg: "#2B2B28", primary: "#6E6E66", accent: "#B8825A" }),
  build({ id: "ink-blue", name: "Ink blue", group: "Cool", bg: "#0A1626", fg: "#E8F0FA", primary: "#5B9BD5", accent: "#F0C36B" }),
  build({ id: "rose-gold", name: "Rose gold", group: "Warm", bg: "#FBF1EC", fg: "#33231E", primary: "#C98A72", accent: "#4C6358" }),
  build({ id: "forest-night", name: "Forest night", group: "Dark", bg: "#0A1512", fg: "#EAF2EE", primary: "#6FBF9A", accent: "#D4B26A" }),
  build({ id: "blueprint", name: "Blueprint", group: "Cool", bg: "#0B2A4A", fg: "#EAF2FB", primary: "#8FC2F2", accent: "#F2C879" }),
  build({ id: "clay-night", name: "Clay night", group: "Dark", bg: "#17100D", fg: "#F6ECE5", primary: "#D97A4E", accent: "#9BB08A" }),
  build({ id: "silver-glass", name: "Silver glass", group: "Cool", bg: "#DEE4F0", fg: "#161A26", primary: "#3D6BFF", accent: "#B6D8E8" }),
  build({ id: "butter", name: "Butter", group: "Light", bg: "#FFF9E5", fg: "#26220F", primary: "#D9A02C", accent: "#3E6B4A" }),
  build({ id: "seafoam", name: "Seafoam", group: "Light", bg: "#EEF7F3", fg: "#16241F", primary: "#2F7D62", accent: "#E4A15B" }),
  build({ id: "cobalt", name: "Cobalt", group: "Bold", bg: "#0A2BC9", fg: "#F2F5FF", primary: "#FFE45E", accent: "#FF7AA8" }),
  build({ id: "cherry", name: "Cherry", group: "Bold", bg: "#C81E3A", fg: "#FFF4F1", primary: "#FFD9C9", accent: "#2A0B12" }),
  build({ id: "gunmetal", name: "Gunmetal", group: "Dark", bg: "#1A1D21", fg: "#E4E7EA", primary: "#FF7A1A", accent: "#7E8B96" }),
  build({ id: "linen", name: "Linen", group: "Warm", bg: "#F0E9DB", fg: "#2C2620", primary: "#6B4F35", accent: "#8A9A7B" }),
  build({ id: "apricot", name: "Apricot", group: "Warm", bg: "#FFF0E2", fg: "#2E1C12", primary: "#E0783C", accent: "#3F5E43" }),
  build({ id: "jade", name: "Jade", group: "Cool", bg: "#0C1F1C", fg: "#E7F5F1", primary: "#57C2A5", accent: "#E0C27A" }),
  build({ id: "stone-digital", name: "Stone digital", group: "Muted", bg: "#EFEEEA", fg: "#1E1E1B", primary: "#4A4A44", accent: "#3A5A8C" }),
  build({ id: "ultraviolet", name: "Ultraviolet", group: "Bold", bg: "#14003A", fg: "#F1E9FF", primary: "#9B6BFF", accent: "#00E5B0" }),
  build({ id: "sand", name: "Sand", group: "Light", bg: "#F5EFE3", fg: "#2A2419", primary: "#A98450", accent: "#5B6B4A" }),
  build({ id: "forest-moss", name: "Forest moss", group: "Dark", bg: "#101A12", fg: "#E8F0E6", primary: "#8FB57A", accent: "#D9A85C" }),
  build({ id: "ice-white", name: "Ice white", group: "Cool", bg: "#F7FAFF", fg: "#101828", primary: "#2F5FD0", accent: "#0F9D8D" }),
];

export const PALETTE_GROUPS = ["Dark", "Light", "Warm", "Cool", "Bold", "Muted"] as const;
export const PALETTE_COUNT = PALETTES.length;
