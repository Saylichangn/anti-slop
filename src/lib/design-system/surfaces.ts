import type { CSSProperties } from "react";
import type { Spec } from "./types";

/**
 * Procedural surfaces. Every pattern and texture is generated from a seed and a
 * few parameters, so the library cannot run out of options.
 */

export type PatternId =
  | "dots"
  | "grid"
  | "crosses"
  | "squares"
  | "triangles"
  | "chevron"
  | "waves"
  | "arcs"
  | "scales"
  | "halftone"
  | "speckle"
  | "honeycomb"
  | "stripes"
  | "pinstripe"
  | "diagonals"
  | "crosshatch";

export const PATTERNS: { id: PatternId; label: string; linear: boolean }[] = [
  { id: "dots", label: "Dots", linear: false },
  { id: "grid", label: "Grid", linear: false },
  { id: "crosses", label: "Crosses", linear: false },
  { id: "squares", label: "Squares", linear: false },
  { id: "triangles", label: "Triangles", linear: false },
  { id: "chevron", label: "Chevron", linear: false },
  { id: "waves", label: "Waves", linear: false },
  { id: "arcs", label: "Arcs", linear: false },
  { id: "scales", label: "Fish scales", linear: false },
  { id: "halftone", label: "Halftone", linear: false },
  { id: "speckle", label: "Speckle", linear: false },
  { id: "honeycomb", label: "Honeycomb", linear: false },
  { id: "stripes", label: "Stripes", linear: true },
  { id: "pinstripe", label: "Pinstripes", linear: true },
  { id: "diagonals", label: "Diagonals", linear: true },
  { id: "crosshatch", label: "Crosshatch", linear: true },
];

export type TextureId = "grain" | "film" | "paper" | "cloud" | "speckle" | "noise";

export const TEXTURES: { id: TextureId; label: string; hint: string }[] = [
  { id: "grain", label: "Fine grain", hint: "Small, even, photographic" },
  { id: "film", label: "Film", hint: "Medium clumps, like 400 ISO" },
  { id: "paper", label: "Paper", hint: "Coarse fibre" },
  { id: "cloud", label: "Cloud", hint: "Soft low-frequency wash" },
  { id: "speckle", label: "Speckle", hint: "Sharp flecks" },
  { id: "noise", label: "Noise", hint: "Dense and even" },
];

export const SURFACE_SIZES = [8, 12, 16, 20, 24, 32, 40, 56, 72, 96];
export const SURFACE_WEIGHTS = [0.5, 1, 1.5, 2, 3];
export const SURFACE_ANGLES = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165];
export const SURFACE_OPACITIES = [4, 7, 10, 14, 18, 24, 30, 40, 55, 75];
export const SURFACE_BLENDS: NonNullable<Spec["effects"]["surface"]["blend"]>[] = [
  "normal",
  "overlay",
  "multiply",
  "soft-light",
];
export const TEXTURE_SCALES = [0.4, 0.55, 0.7, 0.85, 1, 1.3, 1.7, 2.2, 3, 4];
export const TEXTURE_OCTAVES = [1, 2, 3, 4, 5];
export const TEXTURE_CONTRASTS = [0.3, 0.45, 0.6, 0.75, 0.9, 1];

const TINTS = 4; // foreground, primary, accent, custom

export const PATTERN_COMBINATIONS =
  PATTERNS.length * SURFACE_SIZES.length * SURFACE_WEIGHTS.length * TINTS * SURFACE_OPACITIES.length * SURFACE_BLENDS.length;

export const SURFACE_ANGLE_COMBINATIONS = SURFACE_ANGLES.length;
export const TEXTURE_COMBINATIONS =
  TEXTURES.length * TEXTURE_SCALES.length * TEXTURE_OCTAVES.length * TEXTURE_CONTRASTS.length * TINTS * SURFACE_OPACITIES.length;

/** 16 patterns × 10 sizes × 5 weights × 4 tints × 10 opacities × 4 blends, with an unlimited seed field. */
export function totalSurfaceOptions(): string {
  return (PATTERN_COMBINATIONS + TEXTURE_COMBINATIONS).toLocaleString("en-US");
}

function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function uri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

type PatternOptions = {
  id: PatternId;
  size: number;
  weight: number;
  color: string;
  angle: number;
  seed: number;
};

function tileSvg({ id, size, weight, color, seed }: PatternOptions): string {
  const s = size;
  const w = Math.max(0.4, weight);
  const m = s / 2;
  const random = prng(seed);
  let body = "";

  switch (id) {
    case "dots":
      body = `<circle cx="${m}" cy="${m}" r="${Math.max(0.6, w * 1.6)}" fill="${color}"/>`;
      break;
    case "grid":
      body = `<path d="M${m} 0V${s}M0 ${m}H${s}" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "crosses":
      body = `<path d="M${m} ${m - s * 0.18}V${m + s * 0.18}M${m - s * 0.18} ${m}H${m + s * 0.18}" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "squares":
      body = `<rect x="${s * 0.28}" y="${s * 0.28}" width="${s * 0.44}" height="${s * 0.44}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "triangles":
      body = `<path d="M0 ${s} L${m} ${s * 0.18} L${s} ${s}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "chevron":
      body = `<path d="M0 ${s * 0.66} L${s * 0.25} ${s * 0.34} L${s * 0.5} ${s * 0.66} L${s * 0.75} ${s * 0.34} L${s} ${s * 0.66}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "waves": {
      const points: string[] = [];
      for (let i = 0; i <= 12; i++) {
        const x = (s / 12) * i;
        const y = m + Math.sin((i / 12) * Math.PI * 2) * (s * 0.18);
        points.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
      }
      body = `<path d="${points.join(" ")}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    }
    case "arcs":
      body = `<path d="M0 ${s} A ${m} ${m} 0 0 1 ${s} ${s}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "scales":
      body = `<path d="M0 ${s} A ${m} ${m} 0 0 1 ${s} ${s} M${m} ${m} A ${m * 0.5} ${m * 0.5} 0 0 1 ${s * 1.5} ${m}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    case "halftone": {
      const items: string[] = [];
      const radii = [0.9, 0.55, 0.7, 0.35];
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          const index = row * 2 + col;
          items.push(
            `<circle cx="${(col + 0.5) * (s / 2)}" cy="${(row + 0.5) * (s / 2)}" r="${Math.max(0.5, w * 2 * radii[index])}" fill="${color}"/>`,
          );
        }
      }
      body = items.join("");
      break;
    }
    case "speckle": {
      const items: string[] = [];
      for (let i = 0; i < 22; i++) {
        items.push(
          `<circle cx="${(random() * s).toFixed(2)}" cy="${(random() * s).toFixed(2)}" r="${(0.4 + random() * w * 0.8).toFixed(2)}" fill="${color}" opacity="${(0.35 + random() * 0.65).toFixed(2)}"/>`,
        );
      }
      body = items.join("");
      break;
    }
    case "honeycomb":
      body = `<path d="M${s * 0.25} 0 L${s * 0.5} ${s * 0.25} L${s * 0.25} ${s * 0.5} L0 ${s * 0.25} Z M${s * 0.75} ${s * 0.5} L${s} ${s * 0.75} L${s * 0.75} ${s} L${s * 0.5} ${s * 0.75} Z" fill="none" stroke="${color}" stroke-width="${w}"/>`;
      break;
    default:
      body = `<circle cx="${m}" cy="${m}" r="${w}" fill="${color}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${body}</svg>`;
}

function linearLayer({ id, size, weight, color, angle }: PatternOptions): string {
  const cell = Math.max(4, size);
  const line = Math.max(0.5, weight);
  const gap = Math.max(1, cell - line);
  switch (id) {
    case "stripes":
      return `repeating-linear-gradient(${angle}deg, ${color} 0 ${line}px, transparent ${line}px ${cell}px)`;
    case "pinstripe":
      return `repeating-linear-gradient(${angle}deg, ${color} 0 ${Math.max(0.5, line * 0.6)}px, transparent ${Math.max(0.5, line * 0.6)}px ${cell * 1.6}px)`;
    case "crosshatch":
      return `repeating-linear-gradient(${angle}deg, ${color} 0 ${line}px, transparent ${line}px ${gap}px), repeating-linear-gradient(${angle + 90}deg, ${color} 0 ${line}px, transparent ${line}px ${gap}px)`;
    case "diagonals":
    default:
      return `repeating-linear-gradient(${angle}deg, ${color} 0 ${line}px, transparent ${line}px ${gap}px)`;
  }
}

export function patternBackground(options: PatternOptions): { image: string; size: string } {
  const pattern = PATTERNS.find((p) => p.id === options.id);
  if (pattern?.linear) {
    return { image: linearLayer(options), size: "auto" };
  }
  return { image: uri(tileSvg(options)), size: `${Math.max(4, options.size)}px ${Math.max(4, options.size)}px` };
}

export function textureBackground(options: {
  id: TextureId;
  size: number;
  color: string;
  seed: number;
  octaves: number;
  contrast: number;
}): { image: string; size: string } {
  const baseFrequency = (0.02 + (options.id === "grain" ? 0.55 : options.id === "film" ? 0.3 : options.id === "paper" ? 0.12 : options.id === "cloud" ? 0.03 : 0.04) * 2) / Math.max(0.2, options.size / 20);
  const cell = 320;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cell}" height="${cell}">
<filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="${options.id === "speckle" || options.id === "noise" ? "turbulence" : "fractalNoise"}" baseFrequency="${baseFrequency.toFixed(4)}" numOctaves="${options.octaves}" seed="${options.seed}" result="t"/>
<feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.33 0.59 0.11 0 0" result="a"/>
<feComponentTransfer in="a" result="b"><feFuncA type="linear" slope="${options.contrast}" intercept="0"/></feComponentTransfer>
<feFlood flood-color="${options.color}" result="c"/>
<feComposite in="c" in2="b" operator="in"/>
</filter>
<rect width="${cell}" height="${cell}" filter="url(#f)"/>
</svg>`;
  return { image: uri(svg.replace(/\n/g, "")), size: `${Math.round(options.size)}px ${Math.round(options.size)}px` };
}

export function surfaceColor(spec: Spec): string {
  const surface = spec.effects.surface;
  switch (surface.tint) {
    case "primary":
      return spec.colors.primary;
    case "accent":
      return spec.colors.accent;
    case "custom":
      return surface.customTint;
    case "foreground":
    default:
      return spec.colors.foreground;
  }
}

export function surfaceStyle(spec: Spec): CSSProperties | null {
  const surface = spec.effects.surface;
  if (!surface || surface.kind === "none") return null;
  const color = surfaceColor(spec);
  const layer =
    surface.kind === "texture"
      ? textureBackground({ id: surface.generator as TextureId, size: surface.size, color, seed: surface.seed, octaves: surface.octaves, contrast: surface.contrast })
      : patternBackground({ id: surface.generator as PatternId, size: surface.size, weight: surface.weight, color, angle: surface.angle, seed: surface.seed });

  return {
    position: "absolute",
    inset: 0,
    backgroundImage: layer.image,
    backgroundSize: layer.size,
    backgroundRepeat: "repeat",
    opacity: surface.opacity / 100,
    mixBlendMode: surface.blend === "normal" ? undefined : surface.blend,
    pointerEvents: "none",
    zIndex: 0,
  };
}
