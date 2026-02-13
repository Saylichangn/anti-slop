/**
 * The design specification is the single source of truth.
 * The studio edits it, the preview renders it, the checker measures it,
 * and the handoff prompt is generated from it.
 */

export type Category =
  | "portfolio"
  | "saas"
  | "ecommerce"
  | "agency"
  | "business"
  | "blog"
  | "landing"
  | "dashboard"
  | "documentation"
  | "personal"
  | "education"
  | "community"
  | "entertainment"
  | "other";

export type SectionType =
  | "announcement"
  | "hero"
  | "logos"
  | "about"
  | "features"
  | "services"
  | "products"
  | "portfolio"
  | "gallery"
  | "stats"
  | "testimonials"
  | "team"
  | "pricing"
  | "faq"
  | "blog"
  | "newsletter"
  | "contact"
  | "cta";

export type SectionItem = {
  title: string;
  body: string;
  meta?: string;
};

export type Align = "left" | "center" | "right";

export type BlockKey = "eyebrow" | "heading" | "body" | "actions" | "media";

export type BlockOffset = {
  dx: number;
  dy: number;
  align?: Align;
  w?: number;
  h?: number;
  rotate?: number;
};

/** Free placement for one section: the whole block, plus each part inside it. */
export type SectionLayout = {
  dx: number;
  dy: number;
  align: Align;
  textWidth: number;
  mediaSide: "left" | "right";
  mediaWidth: number;
  blocks: Partial<Record<BlockKey, BlockOffset>>;
};

export type Section = {
  id: string;
  type: SectionType;
  visible: boolean;
  variant?: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  cta?: string;
  items?: SectionItem[];
  hideOnMobile?: boolean;
  background?: "inherit" | "surface" | "primary" | "image";
  layout?: SectionLayout;
};

export type PageTemplate =
  | "homepage"
  | "about"
  | "contact"
  | "services"
  | "product"
  | "pricing"
  | "blog"
  | "portfolio"
  | "faq"
  | "documentation"
  | "legal"
  | "custom";

export type ShapeKind = "rect" | "ellipse" | "polygon" | "star" | "line" | "draw";

/** One radius for each corner, in pixels. Zero means a sharp corner. */
export type ShapeCorners = { tl: number; tr: number; br: number; bl: number };

/** A drawn shape or button. X, Y, W and H are pixels in the page, at the current preview width. */
export type DrawnShape = {
  id: string;
  kind: ShapeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  sides: number;
  rotation: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  radius: number;
  corners?: ShapeCorners;
  text?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: number;
  points?: { x: number; y: number }[];
};

export type Page = {
  id: string;
  name: string;
  path: string;
  template: PageTemplate;
  sections: Section[];
  shapes?: DrawnShape[];
};

export type Asset = {
  id: string;
  name: string;
  dataUrl: string;
  alt: string;
  source: "uploaded" | "generated-pattern";
  assignTo: string;
  treatment: {
    fit: "cover" | "contain";
    opacity: number;
    grayscale: boolean;
    blur: number;
    radius: number;
  };
};

export type Colors = {
  background: string;
  surface: string;
  card: string;
  foreground: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  border: string;
  link: string;
  hover: string;
  success: string;
  warning: string;
  danger: string;
  focus: string;
  disabled: string;
};

export type Typography = {
  display: string;
  heading: string;
  body: string;
  mono: string;
  scale: number;
  headingWeight: number;
  bodyWeight: number;
  lineHeight: number;
  tracking: number;
  bodySize: number;
  textWidth: number;
  uppercaseEyebrow: boolean;
  fluid: boolean;
  textTransform: "none" | "uppercase" | "capitalize";
};

export type Icons = {
  library: string;
  style: "outline" | "filled" | "duotone" | "rounded" | "sharp";
  size: number;
  stroke: number;
  mixLibraries: boolean;
};

export type Layout = {
  grid:
    | "single"
    | "two-column"
    | "twelve-column"
    | "asymmetric"
    | "bento"
    | "editorial"
    | "masonry"
    | "split"
    | "sidebar";
  maxWidth: number;
  gap: number;
  align: "left" | "center";
  nav: "sticky" | "fixed" | "floating" | "sidebar" | "fullscreen";
  navItems: string[];
};

export type Spacing = {
  density: "compact" | "comfortable" | "spacious";
  section: number;
  sectionMobile: number;
  cardPadding: number;
  buttonPadding: number;
  gapScale: number;
};

export type Shape = {
  button: number;
  card: number;
  input: number;
  image: number;
  border: "solid" | "dashed" | "dotted" | "none";
  borderWidth: number;
};

export type Surface = {
  kind: "none" | "pattern" | "texture";
  generator: string;
  seed: number;
  size: number;
  weight: number;
  angle: number;
  opacity: number;
  blend: "normal" | "overlay" | "multiply" | "soft-light";
  tint: "foreground" | "primary" | "accent" | "custom";
  customTint: string;
  octaves: number;
  contrast: number;
};

export type Effects = {
  background: "solid" | "linear" | "radial" | "mesh" | "noise" | "pattern";
  shadows: "none" | "soft" | "hard" | "layered";
  glow: number;
  blur: number;
  noise: number;
  overlay: number;
  patternAngle: number;
  surface: Surface;
};

export type Motion = {
  style: "none" | "subtle" | "expressive";
  duration: number;
  easing: string;
  trigger: "on-load" | "on-view" | "scroll-linked";
  scope: "hero" | "sections" | "all";
  reducedMotion: boolean;
};

export type Components = {
  nav: "minimal" | "centered" | "split" | "pill" | "bordered";
  button: "solid" | "outline" | "ghost" | "editorial";
  card: "flat" | "editorial" | "bordered" | "elevated" | "glass";
  input: "outline" | "filled" | "underline";
  badge: "soft" | "outline" | "solid";
  footer: "columns" | "minimal" | "editorial";
};

export type Responsive = {
  tablet: number;
  mobile: number;
  mobileNav: "menu" | "stack" | "hidden";
  stackColumns: boolean;
};

export type Seo = {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  robots: "index,follow" | "noindex,nofollow";
};

export type Brief = {
  name: string;
  category: Category;
  purpose: string;
  audience: string;
  referenceUrl: string;
  description: string;
  mode: "quick" | "advanced" | "professional";
  creativeFreedom: boolean;
};

export type Spec = {
  version: number;
  theme: { id: string; name: string; tags: string[] };
  brief: Brief;
  colors: Colors;
  colorMode: "light" | "dark";
  typography: Typography;
  icons: Icons;
  layout: Layout;
  spacing: Spacing;
  shape: Shape;
  effects: Effects;
  motion: Motion;
  components: Components;
  responsive: Responsive;
  branding: {
    name: string;
    logo: "wordmark" | "lettermark" | "icon" | "image";
    logoImage: string;
    logoPosition: "left" | "center";
    width: number;
  };
  pages: Page[];
  assets: Asset[];
  seo: Seo;
  advanced: { customCss: string; tokens: Record<string, string> };
};

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? (T[K] extends unknown[] ? T[K] : DeepPartial<T[K]>) : T[K];
};
