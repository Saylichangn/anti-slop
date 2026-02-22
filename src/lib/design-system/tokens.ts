import { fontCss } from "./defaults";
import { hexToRgb, isDark, readableOn } from "./color";
import type { Spec } from "./types";

export type TypeScale = {
  display: number;
  h1: number;
  h2: number;
  h3: number;
  h4: number;
  body: number;
  small: number;
  eyebrow: number;
};

export function typeScale(spec: Spec): TypeScale {
  const base = spec.typography.bodySize;
  const s = spec.typography.scale;
  const h4 = base * s;
  const h3 = h4 * s;
  const h2 = h3 * s;
  const h1 = h2 * s;
  return {
    display: Math.round(base * 0.78),
    h1: Math.round(h1),
    h2: Math.round(h2),
    h3: Math.round(h3),
    h4: Math.round(h4),
    body: Math.round(base),
    small: Math.round(base * 0.875),
    eyebrow: Math.round(base * 0.6875),
  };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function backgroundImage(spec: Spec): string {
  const c = spec.colors;
  const angle = spec.effects.patternAngle;
  switch (spec.effects.background) {
    case "linear":
      return `linear-gradient(${angle}deg, ${c.background} 0%, ${c.surface} 62%, ${rgba(c.primary, 0.16)} 100%)`;
    case "radial":
      return `radial-gradient(120% 90% at 72% -10%, ${rgba(c.primary, 0.34)} 0%, ${rgba(c.primary, 0)} 58%), radial-gradient(90% 70% at 12% 8%, ${rgba(c.secondary, 0.16)} 0%, ${rgba(c.secondary, 0)} 55%)`;
    case "mesh":
      return `radial-gradient(70% 60% at 18% 12%, ${rgba(c.primary, 0.38)} 0%, transparent 60%), radial-gradient(60% 55% at 82% 22%, ${rgba(c.secondary, 0.32)} 0%, transparent 62%), radial-gradient(80% 60% at 50% 96%, ${rgba(c.accent, 0.24)} 0%, transparent 65%)`;
    case "noise":
      return `linear-gradient(${angle}deg, ${c.background} 0%, ${c.surface} 100%)`;
    case "pattern":
      return `repeating-linear-gradient(${angle}deg, ${rgba(c.foreground, 0.05)} 0px, ${rgba(c.foreground, 0.05)} 1px, transparent 1px, transparent 9px)`;
    default:
      return "none";
  }
}

export function shadowValue(spec: Spec): string {
  const dark = isDark(spec.colors.background);
  const key = dark ? "rgba(0, 0, 0, 0.55)" : "rgba(16, 18, 24, 0.14)";
  const key2 = dark ? "rgba(0, 0, 0, 0.35)" : "rgba(16, 18, 24, 0.08)";
  switch (spec.effects.shadows) {
    case "soft":
      return `0 1px 2px ${key2}, 0 12px 32px -12px ${key2}`;
    case "hard":
      return `4px 4px 0 0 ${spec.colors.foreground}`;
    case "layered":
      return `0 1px 1px ${key2}, 0 4px 8px -2px ${key2}, 0 18px 40px -18px ${key}`;
    case "none":
    default:
      return "none";
  }
}

/** All design tokens as CSS custom properties. The preview and the handoff read this. */
export function specToCssVars(spec: Spec): Record<string, string> {
  const c = spec.colors;
  const t = typeScale(spec);
  const font = (name: string) => fontCss(name);
  const density = spec.spacing.gapScale;

  return {
    "--bg": c.background,
    "--bg-image": backgroundImage(spec),
    "--surface": c.surface,
    "--card": c.card,
    "--fg": c.foreground,
    "--muted": c.muted,
    "--primary": c.primary,
    "--secondary": c.secondary,
    "--accent": c.accent,
    "--border": c.border,
    "--link": c.link,
    "--hover": c.hover,
    "--success": c.success,
    "--warning": c.warning,
    "--danger": c.danger,
    "--focus": c.focus,
    "--disabled": c.disabled,
    "--on-primary": readableOn(c.primary),
    "--on-accent": readableOn(c.accent),

    "--f-display": font(spec.typography.display),
    "--f-heading": font(spec.typography.heading),
    "--f-body": font(spec.typography.body),
    "--f-mono": font(spec.typography.mono),
    "--fs-body": `${t.body}px`,
    "--fs-small": `${t.small}px`,
    "--fs-eyebrow": `${t.eyebrow}px`,
    "--fs-h4": `${t.h4}px`,
    "--fs-h3": `${t.h3}px`,
    "--fs-h2": `${t.h2}px`,
    "--fs-h1": `${t.h1}px`,
    "--fs-display": `clamp(${Math.round(t.h1 * 0.72)}px, 5.4vw, ${t.h1}px)`,
    "--lh": `${spec.typography.lineHeight}`,
    "--tracking": `${spec.typography.tracking}em`,
    "--text-width": `${spec.typography.textWidth}ch`,
    "--weight-heading": `${spec.typography.headingWeight}`,
    "--weight-body": `${spec.typography.bodyWeight}`,
    "--tt-eyebrow": spec.typography.uppercaseEyebrow ? "uppercase" : "none",
    "--tt-body": spec.typography.textTransform,

    "--r-btn": `${spec.shape.button}px`,
    "--r-card": `${spec.shape.card}px`,
    "--r-input": `${spec.shape.input}px`,
    "--r-img": `${spec.shape.image}px`,
    "--border-w": `${spec.shape.borderWidth}px`,
    "--border-style": spec.shape.border,

    "--max-w": `${spec.layout.maxWidth}px`,
    "--gap": `${Math.round(spec.layout.gap * density)}px`,
    "--gap-sm": `${Math.round((spec.layout.gap * density) / 2)}px`,
    "--section": `${spec.spacing.section}px`,
    "--section-sm": `${spec.spacing.sectionMobile}px`,
    "--card-pad": `${spec.spacing.cardPadding}px`,
    "--btn-pad": `${spec.spacing.buttonPadding}px`,
    "--align": spec.layout.align,

    "--shadow": shadowValue(spec),
    "--glow": spec.effects.glow > 0 ? `0 0 ${spec.effects.glow}px ${rgba(c.primary, 0.28)}` : "none",
    "--blur": `${spec.effects.blur}px`,
    "--noise-opacity": `${spec.effects.noise / 100}`,

    "--dur": `${spec.motion.duration}ms`,
    "--ease": spec.motion.easing,
    "--card-pad-h": `${Math.round(spec.spacing.cardPadding * 1.4)}px`,
  };
}

export function cssVarBlock(spec: Spec): string {
  const vars = specToCssVars(spec);
  return Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
}
