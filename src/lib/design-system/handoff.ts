import { SECTION_LIBRARY } from "./defaults";
import { contrastRatio } from "./color";
import { specToCssVars, typeScale } from "./tokens";
import type { Spec } from "./types";

export type Chip = { label: string; value: string };

export type Handoff = {
  summary: string;
  chips: Chip[];
  prompt: string;
};

function radiusLabel(value: number): string {
  if (value >= 999) return "pill";
  if (value === 0) return "sharp";
  if (value <= 4) return `slightly rounded (${value}px)`;
  if (value <= 10) return `rounded (${value}px)`;
  return `( ${value}px )`.replace(/^\( (\d+px) \)$/, "large radius ($1)");
}

function tokensBlock(spec: Spec): string {
  return Object.entries(specToCssVars(spec))
    .map(([name, value]) => `${name}: ${value};`)
    .join("\n");
}

export function handoff(spec: Spec): Handoff {
  const t = typeScale(spec);
  const c = spec.colors;
  const visiblePages = spec.pages.map((p) => ({
    ...p,
    sections: p.sections.filter((s) => s.visible),
  }));
  const sectionSummary = visiblePages
    .map((p) => `- ${p.name} (${p.path}): ${p.sections.map((s) => SECTION_LIBRARY[s.type].label).join(" → ")}`)
    .join("\n");

  const assets = spec.assets.length
    ? spec.assets.map((a) => `- ${a.name} → ${a.assignTo || "unassigned"} (${a.source}, alt: "${a.alt || "missing"}")`).join("\n")
    : "- No images supplied. Use none rather than inventing stock photography.";

  const summary =
    `A ${spec.brief.category} site for ${spec.brief.audience}, built on the ${spec.theme.name} theme — ` +
    `${spec.typography.heading} headings over ${spec.typography.body} body text, a ${spec.layout.grid} layout at ${spec.layout.maxWidth}px, ` +
    `${radiusLabel(spec.shape.button)} buttons, ${spec.spacing.density} density and ${spec.motion.style} motion.`;

  const chips: Chip[] = [
    { label: "Theme", value: spec.theme.name },
    { label: "Category", value: spec.brief.category },
    { label: "Canvas", value: `${spec.colorMode} · ${c.background}` },
    { label: "Accent", value: c.primary },
    { label: "Type", value: `${spec.typography.heading} / ${spec.typography.body}` },
    { label: "Type scale", value: `${t.body}px → ${t.h1}px · ${spec.typography.scale}×` },
    { label: "Icons", value: `${spec.icons.library} · ${spec.icons.style} · ${spec.icons.stroke}px` },
    { label: "Layout", value: `${spec.layout.grid} · ${spec.layout.maxWidth}px` },
    { label: "Density", value: `${spec.spacing.density} · ${spec.spacing.section}px sections` },
    { label: "Shape", value: `button ${radiusLabel(spec.shape.button)}, card ${radiusLabel(spec.shape.card)}` },
    { label: "Components", value: `${spec.components.nav} nav · ${spec.components.card} cards` },
    { label: "Background", value: spec.effects.background },
    { label: "Motion", value: `${spec.motion.style} · ${spec.motion.duration}ms · ${spec.motion.scope}` },
    { label: "Pages", value: `${spec.pages.length}` },
    { label: "Sections", value: `${visiblePages.reduce((n, p) => n + p.sections.length, 0)}` },
    { label: "Contrast", value: `${contrastRatio(c.foreground, c.background)}:1 body` },
  ];

  const prompt = `# ${spec.brief.name} — design brief

${spec.brief.description || spec.brief.purpose}

Build a ${spec.brief.category} website for ${spec.brief.audience}. Primary purpose: ${spec.brief.purpose}.

## Binding design specification

These decisions are final. Do not substitute fonts, colours, spacing or component styles.
If a requirement below is impossible, stop and explain — do not silently improvise.

### Theme
${spec.theme.name}. ${spec.theme.tags.join(", ")}.

### Colour tokens
${Object.entries(c)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join("\n")}
- colour mode: ${spec.colorMode}
- body text contrast on background: ${contrastRatio(c.foreground, c.background)}:1 (minimum 4.5:1)

### Typography
- display: ${spec.typography.display} ${spec.typography.headingWeight}
- headings: ${spec.typography.heading} ${spec.typography.headingWeight}
- body: ${spec.typography.body} ${spec.typography.bodyWeight}
- monospace: ${spec.typography.mono}
- scale: ${spec.typography.scale} from ${t.body}px body; h1 ≈ ${t.h1}px, h2 ≈ ${t.h2}px, h3 ≈ ${t.h3}px
- line height: ${spec.typography.lineHeight}
- letter spacing: ${spec.typography.tracking}em
- reading measure: ${spec.typography.textWidth}ch
- transform: ${spec.typography.textTransform}; eyebrows ${spec.typography.uppercaseEyebrow ? "uppercase" : "sentence case"}
${spec.typography.fluid ? "- sizes are fluid: clamp the scale between the mobile and desktop values" : "- sizes are fixed"}

### Icons
- library: ${spec.icons.library}
- style: ${spec.icons.style}, ${spec.icons.stroke}px stroke, ${spec.icons.size}px box
- one family across the site

### Layout
- grid: ${spec.layout.grid}
- content width: ${spec.layout.maxWidth}px
- gap: ${spec.layout.gap}px
- alignment: ${spec.layout.align}
- navigation: ${spec.layout.nav} with items ${spec.layout.navItems.join(", ")}
- mobile breakpoints: ${spec.responsive.mobile}px and ${spec.responsive.tablet}px, mobile nav: ${spec.responsive.mobileNav}

### Spacing
- density: ${spec.spacing.density}
- section rhythm: ${spec.spacing.section}px desktop, ${spec.spacing.sectionMobile}px mobile
- card padding: ${spec.spacing.cardPadding}px, button padding: ${spec.spacing.buttonPadding}px
- all spacing lands on a 4px scale

### Shape
- buttons: ${spec.shape.button}px
- cards: ${spec.shape.card}px
- inputs: ${spec.shape.input}px
- images: ${spec.shape.image}px
- border: ${spec.shape.border} ${spec.shape.borderWidth}px in the border token
- shadows: ${spec.effects.shadows}
- background: ${spec.effects.background}, glow ${spec.effects.glow}px, blur ${spec.effects.blur}px, noise ${spec.effects.noise}%

### Components
- navigation: ${spec.components.nav}
- buttons: ${spec.components.button}
- cards: ${spec.components.card}
- inputs: ${spec.components.input}
- badges: ${spec.components.badge}
- footer: ${spec.components.footer}
- every component needs default, hover, focus-visible, active, disabled and loading states

### Motion
- style: ${spec.motion.style}, scope: ${spec.motion.scope}
- duration ${spec.motion.duration}ms, easing ${spec.motion.easing}, trigger ${spec.motion.trigger}
- duplicate no animation onto every section
- honour prefers-reduced-motion: ${spec.motion.reducedMotion ? "required" : "not configured"}

## Pages and sections

${sectionSummary}

Each section keeps the order above. Reuse the same components across pages.

## Images

${assets}

## Metadata

- title: ${spec.seo.title}
- description: ${spec.seo.description}
- canonical: ${spec.seo.canonical || "(unset)"}
- robots: ${spec.seo.robots}

## Rules

1. Use only the tokens above. No extra colours, no extra fonts, no extra radii.
2. Do not replace the selected components with decorative placeholders.
3. Do not add gradients, glows, blurs or animations that are not in the specification.
4. Do not add a section that is not listed. Do not repeat a section that is.
5. Write real content from the brief. No lorem ipsum, no "Lorem", no TBD.
6. Keep one h1 per page; use h2 for section headings and h3 for card titles.
7. Every image needs alt text. Every form input needs a visible label.
8. Every interactive element needs a visible focus state with at least 3:1 contrast.
9. Responsive: no horizontal overflow at ${spec.responsive.mobile}px, ${spec.responsive.tablet}px or 1440px.
10. ${spec.brief.creativeFreedom ? "Creative freedom is granted for composition and copy, never for the tokens above." : "Creative freedom is not granted. Follow the specification exactly."}

## Implementation notes

- Framework: use the project's existing stack. If the project is empty, use semantic HTML with CSS custom properties, or Next.js with plain CSS.
- Put the tokens in one :root block:

${tokensBlock(spec)}

- Do not add client-side JavaScript unless a component needs it.

## Machine-readable specification

\`\`\`json
${JSON.stringify(
  {
    theme: spec.theme,
    colors: spec.colors,
    colorMode: spec.colorMode,
    typography: spec.typography,
    icons: spec.icons,
    layout: spec.layout,
    spacing: spec.spacing,
    shape: spec.shape,
    effects: spec.effects,
    motion: spec.motion,
    components: spec.components,
    responsive: spec.responsive,
    branding: spec.branding,
    seo: spec.seo,
    pages: visiblePages.map((p) => ({
      name: p.name,
      path: p.path,
      sections: p.sections.map((s) => ({
        type: s.type,
        variant: s.variant,
        eyebrow: s.eyebrow,
        heading: s.heading,
        body: s.body,
        cta: s.cta,
        items: s.items,
      })),
    })),
  },
  null,
  2,
)}
\`\`\`
`;

  return { summary, chips, prompt };
}

export function specFile(spec: Spec): string {
  return JSON.stringify(spec, null, 2);
}
