import { BASE_SPEC, PAGE_TEMPLATES, createPage, createSection, uid } from "./defaults";
import type { BlockKey, DeepPartial, DrawnShape, Page, Section, SectionLayout, SectionType, ShapeKind, Spec } from "./types";
import type { Theme } from "./themes";

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Deep merge used for every spec update. Arrays are replaced, not merged. */
export function mergeSpec(base: Spec, patch: DeepPartial<Spec> | Record<string, unknown>): Spec {
  const out: Record<string, unknown> = { ...(base as unknown as Record<string, unknown>) };
  for (const key of Object.keys(patch)) {
    const next = (patch as Record<string, unknown>)[key];
    const current = out[key];
    if (isPlainObject(next) && isPlainObject(current)) {
      out[key] = mergeSpec(current as unknown as Spec, next as DeepPartial<Spec>);
    } else if (next !== undefined) {
      out[key] = next;
    }
  }
  return out as unknown as Spec;
}

export function applyTheme(spec: Spec, theme: Theme): Spec {
  const next = mergeSpec(spec, theme.apply);
  const named = mergeSpec(next, { theme: { id: theme.id, name: theme.name, tags: theme.tags } });
  return { ...named, version: spec.version + 1 };
}

export function validateSpec(input: unknown): input is Spec {
  if (!isPlainObject(input)) return false;
  const candidate = input as Record<string, unknown>;
  if (typeof candidate.version !== "number") return false;
  if (!isPlainObject(candidate.colors) || !isPlainObject(candidate.typography)) return false;
  if (!Array.isArray(candidate.pages) || candidate.pages.length === 0) return false;
  return (candidate.pages as unknown[]).every(
    (page) => isPlainObject(page) && Array.isArray((page as Record<string, unknown>).sections),
  );
}

export function addPage(spec: Spec, template: Page["template"], name: string, path: string): Spec {
  const page = createPage(template, name, path || "/" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  if (spec.pages.some((p) => p.path === page.path)) page.path = `${page.path}-${spec.pages.length + 1}`;
  return { ...spec, pages: [...spec.pages, page] };
}

export function updatePage(spec: Spec, pageId: string, patch: Partial<Page>): Spec {
  return { ...spec, pages: spec.pages.map((p) => (p.id === pageId ? { ...p, ...patch } : p)) };
}

export function removePage(spec: Spec, pageId: string): Spec {
  if (spec.pages.length <= 1) return spec;
  return { ...spec, pages: spec.pages.filter((p) => p.id !== pageId) };
}

export function duplicatePage(spec: Spec, pageId: string): Spec {
  const page = spec.pages.find((p) => p.id === pageId);
  if (!page) return spec;
  const copy: Page = {
    ...page,
    id: uid("page"),
    name: `${page.name} copy`,
    path: `${page.path === "/" ? "/home" : page.path}-copy`,
    sections: page.sections.map((s) => ({ ...s, id: uid("sec"), items: s.items?.map((i) => ({ ...i })) })),
  };
  return { ...spec, pages: [...spec.pages, copy] };
}

export function addSection(spec: Spec, pageId: string, type: SectionType): Spec {
  return {
    ...spec,
    pages: spec.pages.map((p) => (p.id === pageId ? { ...p, sections: [...p.sections, createSection(type)] } : p)),
  };
}

export function updateSection(spec: Spec, pageId: string, sectionId: string, patch: Partial<Section>): Spec {
  return {
    ...spec,
    pages: spec.pages.map((p) =>
      p.id === pageId ? { ...p, sections: p.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)) } : p,
    ),
  };
}

export function removeSection(spec: Spec, pageId: string, sectionId: string): Spec {
  return {
    ...spec,
    pages: spec.pages.map((p) =>
      p.id === pageId ? { ...p, sections: p.sections.filter((s) => s.id !== sectionId) } : p,
    ),
  };
}

export function duplicateSection(spec: Spec, pageId: string, sectionId: string): Spec {
  return {
    ...spec,
    pages: spec.pages.map((p) => {
      if (p.id !== pageId) return p;
      const index = p.sections.findIndex((s) => s.id === sectionId);
      if (index < 0) return p;
      const clone: Section = {
        ...p.sections[index],
        id: uid("sec"),
        items: p.sections[index].items?.map((i) => ({ ...i })),
      };
      const sections = [...p.sections];
      sections.splice(index + 1, 0, clone);
      return { ...p, sections };
    }),
  };
}

export const DEFAULT_SECTION_LAYOUT: SectionLayout = {
  dx: 0,
  dy: 0,
  align: "left",
  textWidth: 34,
  mediaSide: "right",
  mediaWidth: 46,
  blocks: {},
};

export function sectionLayout(section: Section): SectionLayout {
  return { ...DEFAULT_SECTION_LAYOUT, ...(section.layout ?? {}), blocks: { ...(section.layout?.blocks ?? {}) } };
}

/** Move a section to a new index on its page. */
export function moveSectionTo(spec: Spec, pageId: string, sectionId: string, index: number): Spec {
  return {
    ...spec,
    pages: spec.pages.map((page) => {
      if (page.id !== pageId) return page;
      const from = page.sections.findIndex((section) => section.id === sectionId);
      if (from < 0) return page;
      const target = Math.max(0, Math.min(page.sections.length - 1, index));
      if (from === target) return page;
      const sections = [...page.sections];
      const [moved] = sections.splice(from, 1);
      sections.splice(target, 0, moved);
      return { ...page, sections };
    }),
  };
}

export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Resize a box from one of its eight handles, with a smallest side of 24px. */
export function resizeBox(
  box: { dx: number; dy: number; w: number; h: number },
  handle: Handle,
  moveX: number,
  moveY: number,
  min = 24,
): { dx: number; dy: number; w: number; h: number } {
  const startW = box.w;
  const startH = box.h;
  let { dx, dy, w, h } = box;
  if (handle.includes("e")) w = startW + moveX;
  if (handle.includes("w")) {
    w = startW - moveX;
    dx = box.dx + (startW - w);
  }
  if (handle.includes("s")) h = startH + moveY;
  if (handle.includes("n")) {
    h = startH - moveY;
    dy = box.dy + (startH - h);
  }
  if (w < min) {
    if (handle.includes("w")) dx += w - min;
    w = min;
  }
  if (h < min) {
    if (handle.includes("n")) dy += h - min;
    h = min;
  }
  return { dx: Math.round(dx), dy: Math.round(dy), w: Math.round(w), h: Math.round(h) };
}

export function createShape(
  kind: ShapeKind,
  box: { x: number; y: number; w: number; h: number },
  fill: string,
): DrawnShape {
  return {
    id: `shp_${uid()}`,
    kind,
    x: Math.round(box.x),
    y: Math.round(box.y),
    w: Math.max(8, Math.round(box.w)),
    h: Math.max(8, Math.round(box.h)),
    sides: kind === "star" ? 5 : 6,
    rotation: 0,
    fill,
    stroke: "none",
    strokeWidth: 0,
    opacity: 1,
    radius: 0,
  };
}

export function addShape(spec: Spec, pageId: string, shape: DrawnShape): Spec {
  return {
    ...spec,
    pages: spec.pages.map((page) =>
      page.id === pageId ? { ...page, shapes: [...(page.shapes ?? []), shape] } : page,
    ),
  };
}

/** The CSS radius for a shape: four corners when set, otherwise one value. */
export function cornerRadius(shape: Pick<DrawnShape, "corners" | "radius" | "kind">): string {
  if (shape.kind === "ellipse") return "50%";
  if (shape.corners) {
    const clamp = (value: number) => `${Math.max(0, Math.round(value))}px`;
    return `${clamp(shape.corners.tl)} ${clamp(shape.corners.tr)} ${clamp(shape.corners.br)} ${clamp(shape.corners.bl)}`;
  }
  return `${Math.max(0, Math.round(shape.radius))}px`;
}

export function updateShape(spec: Spec, pageId: string, shapeId: string, patch: Partial<DrawnShape>): Spec {
  return {
    ...spec,
    pages: spec.pages.map((page) =>
      page.id === pageId
        ? { ...page, shapes: (page.shapes ?? []).map((shape) => (shape.id === shapeId ? { ...shape, ...patch } : shape)) }
        : page,
    ),
  };
}

export function removeShape(spec: Spec, pageId: string, shapeId: string): Spec {
  return {
    ...spec,
    pages: spec.pages.map((page) =>
      page.id === pageId ? { ...page, shapes: (page.shapes ?? []).filter((shape) => shape.id !== shapeId) } : page,
    ),
  };
}

export function updateBlockOffset(
  section: Section,
  block: BlockKey,
  offset: { dx?: number; dy?: number; align?: SectionLayout["align"] },
): Section {
  const layout = sectionLayout(section);
  const current = layout.blocks[block] ?? { dx: 0, dy: 0 };
  return {
    ...section,
    layout: { ...layout, blocks: { ...layout.blocks, [block]: { ...current, ...offset } } },
  };
}

export function moveSection(spec: Spec, pageId: string, sectionId: string, direction: -1 | 1): Spec {
  return {
    ...spec,
    pages: spec.pages.map((p) => {
      if (p.id !== pageId) return p;
      const index = p.sections.findIndex((s) => s.id === sectionId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= p.sections.length) return p;
      const sections = [...p.sections];
      const [moved] = sections.splice(index, 1);
      sections.splice(target, 0, moved);
      return { ...p, sections };
    }),
  };
}

export function resetSpec(keepBrief = true): Spec {
  const fresh = structuredClone(BASE_SPEC) as Spec;
  fresh.pages = fresh.pages.map((p) => ({ ...p, sections: p.sections.map((s) => ({ ...s })) }));
  return keepBrief ? fresh : { ...fresh, brief: BASE_SPEC.brief };
}

export function templateFor(path: string) {
  return PAGE_TEMPLATES.find((t) => t.value === path);
}
