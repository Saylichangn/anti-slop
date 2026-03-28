import { fontStack } from "./fonts";
import type {
  Category,
  Page,
  PageTemplate,
  Section,
  SectionType,
  Spec,
} from "./types";

export function uid(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export const FONT_GROUPS: { label: string; fonts: { name: string; css: string; group: string }[] }[] = [
  {
    label: "Sans serif",
    fonts: [
      { name: "Inter", css: "'Inter', system-ui, sans-serif", group: "Sans serif" },
      { name: "Manrope", css: "'Manrope', system-ui, sans-serif", group: "Sans serif" },
      { name: "DM Sans", css: "'DM Sans', system-ui, sans-serif", group: "Sans serif" },
      { name: "Space Grotesk", css: "'Space Grotesk', system-ui, sans-serif", group: "Sans serif" },
      { name: "Archivo", css: "'Archivo', system-ui, sans-serif", group: "Sans serif" },
      { name: "Sora", css: "'Sora', system-ui, sans-serif", group: "Sans serif" },
      { name: "Outfit", css: "'Outfit', system-ui, sans-serif", group: "Sans serif" },
      { name: "Bricolage Grotesque", css: "'Bricolage Grotesque', system-ui, sans-serif", group: "Sans serif" },
      { name: "Syne", css: "'Syne', system-ui, sans-serif", group: "Sans serif" },
      { name: "Instrument Sans", css: "'Instrument Sans', system-ui, sans-serif", group: "Sans serif" },
      { name: "IBM Plex Sans", css: "'IBM Plex Sans', system-ui, sans-serif", group: "Sans serif" },
    ],
  },
  {
    label: "Serif",
    fonts: [
      { name: "Playfair Display", css: "'Playfair Display', Georgia, serif", group: "Serif" },
      { name: "Fraunces", css: "'Fraunces', Georgia, serif", group: "Serif" },
      { name: "Instrument Serif", css: "'Instrument Serif', Georgia, serif", group: "Serif" },
      { name: "Cormorant Garamond", css: "'Cormorant Garamond', Georgia, serif", group: "Serif" },
      { name: "Newsreader", css: "'Newsreader', Georgia, serif", group: "Serif" },
      { name: "Libre Baskerville", css: "'Libre Baskerville', Georgia, serif", group: "Serif" },
      { name: "Bodoni Moda", css: "'Bodoni Moda', Georgia, serif", group: "Serif" },
    ],
  },
  {
    label: "Monospace",
    fonts: [
      { name: "IBM Plex Mono", css: "'IBM Plex Mono', ui-monospace, monospace", group: "Monospace" },
      { name: "JetBrains Mono", css: "'JetBrains Mono', ui-monospace, monospace", group: "Monospace" },
      { name: "Space Mono", css: "'Space Mono', ui-monospace, monospace", group: "Monospace" },
    ],
  },
  {
    label: "Handwritten",
    fonts: [{ name: "Caveat", css: "'Caveat', cursive", group: "Handwritten" }],
  },
];

export const ALL_FONTS = FONT_GROUPS.flatMap((g) => g.fonts);

export function fontCss(name: string): string {
  return fontStack(name);
}

export const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?" +
  [
    "Inter:wght@300..700",
    "Manrope:wght@300..700",
    "DM+Sans:wght@300..700",
    "Space+Grotesk:wght@300..700",
    "Archivo:wght@300..800",
    "Sora:wght@300..700",
    "Outfit:wght@300..700",
    "Bricolage+Grotesque:wght@300..800",
    "Syne:wght@400..800",
    "Instrument+Sans:wght@400..700",
    "IBM+Plex+Sans:wght@300;400;500;600",
    "Playfair+Display:wght@400..800",
    "Fraunces:wght@300..800",
    "Instrument+Serif:ital@0;1",
    "Cormorant+Garamond:wght@300..600",
    "Newsreader:wght@300..600",
    "Libre+Baskerville:ital,wght@0,400;0,700",
    "Bodoni+Moda:wght@400..700",
    "IBM+Plex+Mono:wght@300;400;500",
    "JetBrains+Mono:wght@300;400;500",
    "Space+Mono:wght@400;700",
    "Caveat:wght@400..600",
  ].join("&family=") +
  "&display=swap";

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: "portfolio", label: "Portfolio" },
  { value: "saas", label: "SaaS" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "agency", label: "Agency" },
  { value: "business", label: "Business" },
  { value: "blog", label: "Blog" },
  { value: "landing", label: "Landing page" },
  { value: "dashboard", label: "Dashboard" },
  { value: "documentation", label: "Documentation" },
  { value: "personal", label: "Personal website" },
  { value: "education", label: "Educational website" },
  { value: "community", label: "Community" },
  { value: "entertainment", label: "Entertainment" },
  { value: "other", label: "Other / custom" },
];

export const PALETTES: { id: string; name: string; colors: Partial<Spec["colors"]> }[] = [
  {
    id: "signal-night",
    name: "Signal night",
    colors: {
      background: "#07080C", surface: "#0E1118", card: "#131826", foreground: "#F2F4F8",
      muted: "#98A2B3", primary: "#4A6CFF", secondary: "#8AA4FF", accent: "#67D4C4",
      border: "#202737", link: "#9BB3FF", hover: "#3A58D6", success: "#3FB950",
      warning: "#D29922", danger: "#F85149", focus: "#8FB0FF", disabled: "#4A5160",
    },
  },
  {
    id: "paper-ink",
    name: "Paper and ink",
    colors: {
      background: "#F6F4EF", surface: "#EFEBE3", card: "#FFFFFF", foreground: "#14140F",
      muted: "#6B6A62", primary: "#1F1F1A", secondary: "#4B4A43", accent: "#B4562F",
      border: "#DCD7CC", link: "#8A3F20", hover: "#000000", success: "#2F6E45",
      warning: "#8A5A12", danger: "#A32B25", focus: "#B4562F", disabled: "#B8B3A8",
    },
  },
  {
    id: "luxe-cream",
    name: "Luxe cream",
    colors: {
      background: "#EDE5D8", surface: "#F8F4ED", card: "#FBF8F3", foreground: "#25231F",
      muted: "#6E665A", primary: "#A77B53", secondary: "#7C5B3C", accent: "#3F4A3E",
      border: "#D9CFBF", link: "#8A6136", hover: "#8A6136", success: "#3F5E43",
      warning: "#A77B2B", danger: "#9C3B2E", focus: "#A77B53", disabled: "#BDB4A6",
    },
  },
  {
    id: "graphite-red",
    name: "Graphite and red",
    colors: {
      background: "#101113", surface: "#17181B", card: "#1C1E22", foreground: "#F0F0EE",
      muted: "#9A9C9F", primary: "#E2483D", secondary: "#F08A80", accent: "#E2483D",
      border: "#2A2C31", link: "#F08A80", hover: "#C63027", success: "#4CAF6E",
      warning: "#D9A227", danger: "#F0564B", focus: "#F08A80", disabled: "#55575C",
    },
  },
  {
    id: "forest-clay",
    name: "Forest and clay",
    colors: {
      background: "#F2EFE7", surface: "#E7E8DA", card: "#FAF8F2", foreground: "#1F2A22",
      muted: "#5E6B5F", primary: "#3F5E43", secondary: "#6C8163", accent: "#B4562F",
      border: "#D2D6C3", link: "#2F5134", hover: "#2C452F", success: "#3F5E43",
      warning: "#9A6B1E", danger: "#9B3B2C", focus: "#3F5E43", disabled: "#B3B8A9",
    },
  },
  {
    id: "neon-violet",
    name: "Neon violet",
    colors: {
      background: "#0B0710", surface: "#160E20", card: "#1D1229", foreground: "#F6EEFF",
      muted: "#B29CC6", primary: "#C77DFF", secondary: "#FF2E88", accent: "#00F0FF",
      border: "#331F49", link: "#D9A2FF", hover: "#A855F7", success: "#3FD88C",
      warning: "#FFB020", danger: "#FF4D6D", focus: "#E6B3FF", disabled: "#5B4470",
    },
  },
  {
    id: "ice-corporate",
    name: "Ice corporate",
    colors: {
      background: "#FFFFFF", surface: "#F2F6FC", card: "#FFFFFF", foreground: "#0F1B2D",
      muted: "#5B6B80", primary: "#1E4FA3", secondary: "#3D74C9", accent: "#00A3A3",
      border: "#D7E1EE", link: "#1E4FA3", hover: "#163F85", success: "#1E7A46",
      warning: "#9A6508", danger: "#B3261E", focus: "#1E4FA3", disabled: "#A9B6C6",
    },
  },
  {
    id: "bauhaus",
    name: "Bauhaus primaries",
    colors: {
      background: "#F7F4EC", surface: "#EFEBDD", card: "#FFFFFF", foreground: "#1A1A1A",
      muted: "#5B5A54", primary: "#D8402F", secondary: "#1F4FD8", accent: "#F2B705",
      border: "#D8D3C3", link: "#1F4FD8", hover: "#B32F20", success: "#2C7A4B",
      warning: "#B57F00", danger: "#D8402F", focus: "#1F4FD8", disabled: "#B9B5A8",
    },
  },
];

export const SECTION_LIBRARY: Record<
  SectionType,
  { label: string; description: string; variants: string[] }
> = {
  announcement: { label: "Announcement bar", description: "One short line above the header.", variants: ["plain", "bordered"] },
  hero: { label: "Hero", description: "The first promise of the page.", variants: ["split", "stacked", "editorial", "centered"] },
  logos: { label: "Logo row", description: "Social proof without noise.", variants: ["inline", "bordered"] },
  about: { label: "About", description: "Who you are and why it matters.", variants: ["two-column", "stacked"] },
  features: { label: "Features", description: "A small set of concrete capabilities.", variants: ["grid", "list", "bento"] },
  services: { label: "Services", description: "What you do, and the scope.", variants: ["grid", "list"] },
  products: { label: "Product grid", description: "Items with price and image.", variants: ["grid", "showcase"] },
  portfolio: { label: "Portfolio", description: "Selected work with context.", variants: ["grid", "editorial"] },
  gallery: { label: "Image gallery", description: "Images that carry the page.", variants: ["grid", "masonry"] },
  stats: { label: "Statistics", description: "Numbers with a source.", variants: ["row", "cards"] },
  testimonials: { label: "Testimonials", description: "Quotes from real users.", variants: ["grid", "single"] },
  team: { label: "Team", description: "People and roles.", variants: ["grid", "list"] },
  pricing: { label: "Pricing", description: "Plans and what each includes.", variants: ["columns", "table"] },
  faq: { label: "FAQ", description: "Answers that remove doubt.", variants: ["list", "two-column"] },
  blog: { label: "Writing", description: "Recent articles.", variants: ["list", "cards"] },
  newsletter: { label: "Newsletter", description: "A clear reason to subscribe.", variants: ["inline", "stacked"] },
  contact: { label: "Contact", description: "A form with real fields.", variants: ["split", "stacked"] },
  cta: { label: "Call to action", description: "One decision at the end.", variants: ["band", "centered"] },
};

export const PAGE_TEMPLATES: { value: PageTemplate; label: string; sections: SectionType[] }[] = [
  { value: "homepage", label: "Homepage", sections: ["hero", "logos", "features", "stats", "testimonials", "cta"] },
  { value: "about", label: "About", sections: ["hero", "about", "team", "cta"] },
  { value: "contact", label: "Contact", sections: ["hero", "contact"] },
  { value: "services", label: "Services", sections: ["hero", "services", "pricing", "faq"] },
  { value: "product", label: "Product", sections: ["hero", "gallery", "features", "pricing"] },
  { value: "pricing", label: "Pricing", sections: ["hero", "pricing", "faq"] },
  { value: "blog", label: "Blog", sections: ["hero", "blog"] },
  { value: "portfolio", label: "Portfolio", sections: ["hero", "portfolio", "gallery"] },
  { value: "faq", label: "FAQ", sections: ["hero", "faq"] },
  { value: "documentation", label: "Documentation", sections: ["hero", "features", "faq"] },
  { value: "legal", label: "Legal", sections: ["hero", "about"] },
  { value: "custom", label: "Custom page", sections: ["hero"] },
];

const DEFAULT_ITEMS: Record<string, { title: string; body: string; meta?: string }[]> = {
  features: [
    { title: "One source of truth", body: "Every decision you make becomes a token, not a comment in a chat." },
    { title: "Preview that tells the truth", body: "The canvas renders the same specification the generator receives." },
    { title: "Checks, not opinions", body: "Contrast, density and structure are measured, then explained." },
    { title: "Exports you can read", body: "A brief, a token file and a prompt written in plain language." },
  ],
  services: [
    { title: "Brand and identity", body: "Wordmark, type system, colour, and the rules that keep them consistent." },
    { title: "Product design", body: "Interfaces designed around a real task, not a template." },
    { title: "Build and handover", body: "A documented component set your team can extend." },
  ],
  products: [
    { title: "Linen overshirt", body: "Stoneware dye, 240 gsm.", meta: "$148" },
    { title: "Wide trouser", body: "Heavy cotton twill.", meta: "$126" },
    { title: "Canvas tote", body: "Waxed, unlined.", meta: "$84" },
  ],
  portfolio: [
    { title: "Meridian", body: "Product analytics, rebuilt around one question.", meta: "Product design" },
    { title: "Ferro", body: "A steel supplier that finally looks like an engineer.", meta: "Identity" },
    { title: "Loom & Last", body: "Editorial commerce for a small workshop.", meta: "Commerce" },
  ],
  stats: [
    { title: "38%", body: "faster from brief to build", meta: "Sample metric" },
    { title: "4.1x", body: "fewer design revisions", meta: "Sample metric" },
    { title: "12", body: "tokens replaced the style debate", meta: "Sample metric" },
  ],
  testimonials: [
    { title: "We stopped arguing about dashboards and started shipping.", body: "The design brief was the plan. Nobody had to guess what we meant.", meta: "Product lead, Meridian" },
    { title: "The handoff prompt removed a week of back and forth.", body: "Our engineer got a specification, not a screenshot.", meta: "Founder, Ferro" },
    { title: "It is the first tool that let us look weird on purpose.", body: "We chose brutalist. It stayed brutalist.", meta: "Design director, Loom & Last" },
  ],
  team: [
    { title: "Ada Verhoeven", body: "Design direction", meta: "Partner" },
    { title: "Ilya Marchetti", body: "Interface engineering", meta: "Partner" },
    { title: "Noor Haddad", body: "Type and editorial", meta: "Type director" },
  ],
  pricing: [
    { title: "Solo", body: "One project, every laboratory, export.", meta: "$0" },
    { title: "Studio", body: "Unlimited projects, version history, shared tokens.", meta: "$29 / month" },
    { title: "Team", body: "Reviews, roles, and a shared design system.", meta: "$79 / month" },
  ],
  faq: [
    { title: "Will the AI change my fonts?", body: "No. The specification is binding. Generation reads it, it does not re-decide it." },
    { title: "Can I edit one section only?", body: "Yes. Sections are independent objects with their own content and variant." },
    { title: "What do I get at the end?", body: "A brief you can paste into a coding agent, plus a JSON specification." },
  ],
  blog: [
    { title: "Against the default hero", body: "Why the centre-stacked headline became a tell.", meta: "Essay, 6 min" },
    { title: "Spacing is a decision", body: "A density scale does more for a page than a gradient.", meta: "Craft, 4 min" },
    { title: "Reading a design brief", body: "What a coding agent needs to hear to build the right thing.", meta: "Process, 8 min" },
  ],
  logos: [
    { title: "Meridian", body: "" },
    { title: "Ferro", body: "" },
    { title: "Loom & Last", body: "" },
    { title: "Northwind", body: "" },
  ],
};

const DEFAULT_COPY: Partial<Record<SectionType, { eyebrow?: string; heading?: string; body?: string; cta?: string }>> = {
  about: {
    eyebrow: "The studio",
    heading: "Small on purpose.",
    body: "We work with a few teams at a time. That keeps the decisions close to the people who make them.\n\nEvery project starts with the same question: what must this page do that the old one did not?",
  },
  team: { eyebrow: "People", heading: "The people responsible." },
  contact: {
    eyebrow: "Contact",
    heading: "Tell us what you are building.",
    body: "A short note is enough. We answer within two working days.",
    cta: "Send the note",
  },
  services: { eyebrow: "What we do", heading: "Three ways to work together." },
  pricing: { eyebrow: "Pricing", heading: "One price for the whole specification." },
  faq: { eyebrow: "Questions", heading: "Answers before you ask." },
  blog: { eyebrow: "Writing", heading: "Notes on the craft." },
  gallery: { eyebrow: "Gallery", heading: "Selected frames." },
  portfolio: { eyebrow: "Work", heading: "Projects, with the reasoning." },
  stats: { eyebrow: "Evidence", heading: "Numbers we can defend." },
  testimonials: { eyebrow: "From the field", heading: "What people say after the handover." },
  newsletter: { eyebrow: "Letters", heading: "One short note each month.", cta: "Subscribe" },
  cta: { eyebrow: "Next step", heading: "Start with the brief.", cta: "Open the studio" },
  products: { eyebrow: "Shop", heading: "Made in small runs." },
};

export function createSection(type: SectionType, overrides: Partial<Section> = {}): Section {
  const copy = DEFAULT_COPY[type] ?? {};
  const base: Section = {
    id: uid("sec"),
    type,
    visible: true,
    variant: SECTION_LIBRARY[type].variants[0],
    eyebrow: copy.eyebrow,
    heading: copy.heading,
    body: copy.body,
    cta: copy.cta,
    items: DEFAULT_ITEMS[type] ? DEFAULT_ITEMS[type].map((i) => ({ ...i })) : undefined,
  };
  return { ...base, ...overrides };
}

const HERO_HEADING: Record<PageTemplate, string> = {
  homepage: "Sites that look designed, not generated.",
  about: "How the studio works.",
  contact: "Tell us what you are building.",
  services: "What we do, and how it starts.",
  product: "The product, without the tour.",
  pricing: "Pricing you can read in one minute.",
  blog: "Notes on the craft.",
  portfolio: "Selected work, with the reasoning.",
  faq: "Questions, answered plainly.",
  documentation: "Everything the system does.",
  legal: "Terms and privacy.",
  custom: "A new page.",
};

export function createPage(template: PageTemplate, name: string, path: string): Page {
  const found = PAGE_TEMPLATES.find((t) => t.value === template) ?? PAGE_TEMPLATES[0];
  return {
    id: uid("page"),
    name,
    path,
    template,
    sections: found.sections.map((type) =>
      type === "hero"
        ? createSection(type, {
            variant: "stacked",
            eyebrow: name,
            heading: HERO_HEADING[template],
            body: "What this page must do. Replace this line with the real purpose.",
            cta: "Get in touch",
            items: [{ title: "See the work", body: "" }],
          })
        : createSection(type),
    ),
  };
}

function defaultPages(): Page[] {
  return [
    {
      id: uid("page"),
      name: "Home",
      path: "/",
      template: "homepage",
      sections: [
        createSection("announcement", {
          heading: "Version 0.4 — the specification is now exportable.",
          cta: "Read the notes",
        }),
        createSection("hero", {
          variant: "split",
          eyebrow: "Design system engine",
          heading: "Sites that look designed, not generated.",
          body: "Aperture turns a finished design decision into a specification. The canvas, the checks and the generator all read the same file.",
          cta: "Start a project",
          items: [{ title: "Get a demo", body: "" }],
        }),
        createSection("logos", {
          eyebrow: "Used by teams who care about the details",
        }),
        createSection("features", {
          variant: "grid",
          eyebrow: "What it does",
          heading: "Every control changes one thing.",
          body: "No hidden prompt rewriting your choices. Each setting writes a token, and each token appears on the canvas.",
        }),
        createSection("stats", {
          eyebrow: "Results",
          heading: "Measured, not promised.",
        }),
        createSection("testimonials", {
          variant: "grid",
          eyebrow: "From the field",
          heading: "What changes when the brief is explicit.",
        }),
        createSection("cta", {
          variant: "band",
          eyebrow: "Next step",
          heading: "Decide the design once. Reuse it everywhere.",
          body: "Create a project, choose a direction, and export a brief your coding agent can follow.",
          cta: "Open the studio",
        }),
      ],
    },
    createPage("about", "About", "/about"),
    createPage("portfolio", "Work", "/work"),
    createPage("contact", "Contact", "/contact"),
  ];
}

export const BASE_SPEC: Spec = {
  version: 1,
  theme: { id: "signal-night", name: "Signal night", tags: ["dark", "technical", "restrained"] },
  brief: {
    name: "Aperture",
    category: "saas",
    purpose: "Product analytics for design-led teams",
    audience: "Product teams and founders who ship weekly",
    referenceUrl: "",
    description:
      "A product analytics site. Calm, technical, confident. Dark canvas, one blue accent, thin rules, no decorative gradients.",
    mode: "advanced",
    creativeFreedom: false,
  },
  colors: {
    background: "#07080C",
    surface: "#0E1118",
    card: "#121622",
    foreground: "#F2F4F8",
    muted: "#98A2B3",
    primary: "#4A6CFF",
    secondary: "#8AA4FF",
    accent: "#67D4C4",
    border: "#202737",
    link: "#9BB3FF",
    hover: "#3A58D6",
    success: "#4CAF6E",
    warning: "#D29922",
    danger: "#F0564B",
    focus: "#8FB0FF",
    disabled: "#4A5160",
  },
  colorMode: "dark",
  typography: {
    display: "Inter",
    heading: "Inter",
    body: "Inter",
    mono: "IBM Plex Mono",
    scale: 1.25,
    headingWeight: 600,
    bodyWeight: 400,
    lineHeight: 1.55,
    tracking: -0.025,
    bodySize: 16,
    textWidth: 62,
    uppercaseEyebrow: true,
    fluid: true,
    textTransform: "none",
  },
  icons: { library: "Lucide", style: "outline", size: 20, stroke: 1.5, mixLibraries: false },
  layout: {
    grid: "single",
    maxWidth: 1120,
    gap: 24,
    align: "left",
    nav: "sticky",
    navItems: ["Product", "Work", "Pricing", "Notes"],
  },
  spacing: { density: "comfortable", section: 112, sectionMobile: 64, cardPadding: 24, buttonPadding: 12, gapScale: 1 },
  shape: { button: 8, card: 14, input: 8, image: 4, border: "solid", borderWidth: 1 },
  effects: {
    background: "radial",
    shadows: "soft",
    glow: 36,
    blur: 0,
    noise: 0,
    overlay: 0,
    patternAngle: 90,
    surface: {
      kind: "none",
      generator: "grid",
      seed: 7,
      size: 24,
      weight: 1,
      angle: 45,
      opacity: 10,
      blend: "overlay",
      tint: "foreground",
      customTint: "#4A6CFF",
      octaves: 3,
      contrast: 0.6,
    },
  },
  motion: {
    style: "subtle",
    duration: 280,
    easing: "cubic-bezier(0.2, 0.6, 0.2, 1)",
    trigger: "on-view",
    scope: "hero",
    reducedMotion: true,
  },
  components: { nav: "minimal", button: "solid", card: "bordered", input: "outline", badge: "soft", footer: "columns" },
  responsive: { tablet: 900, mobile: 640, mobileNav: "menu", stackColumns: true },
  branding: { name: "Aperture", logo: "wordmark", logoImage: "", logoPosition: "left", width: 120 },
  pages: defaultPages(),
  assets: [],
  seo: {
    title: "Aperture — product analytics for design-led teams",
    description: "See where your product loses people. One clear view, no dashboards to build.",
    canonical: "https://aperture.example.com",
    ogImage: "",
    robots: "index,follow",
  },
  advanced: { customCss: "", tokens: {} },
};
