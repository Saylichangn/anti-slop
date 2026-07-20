"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { BrandMark, Icon } from "@/components/ui/Icon";
import { SitePreview } from "@/components/preview/SitePreview";
import { ChecksPanel } from "./Checks";
import { HandoffContent, HandoffModal } from "./Handoff";
import { ImportSite } from "./ImportSite";
import type { ImportReport } from "@/lib/import/website";
import { useLabMap, type LabProps } from "./Labs";
import { Empty, Field, Segmented, Select, Slider, Toggle } from "./Controls";
import { BASE_SPEC, CATEGORIES, SECTION_LIBRARY } from "@/lib/design-system/defaults";
import { ensureFonts } from "@/lib/design-system/fonts";
import { analyze, scoreSummary } from "@/lib/design-system/analyze";
import {
  DEFAULT_SECTION_LAYOUT,
  addShape,
  createShape,
  mergeSpec,
  removeShape,
  resizeBox,
  sectionLayout,
  updateBlockOffset,
  updateSection,
  updateShape,
  type Handle,
} from "@/lib/design-system/spec";
import { downloadBlob, downloadFile, loadSpec, saveSpec } from "@/lib/design-system/storage";
import { createZip } from "@/lib/import/zip";
import type {
  Align,
  BlockKey,
  DeepPartial,
  DrawnShape,
  Section,
  SectionLayout,
  SectionType,
  ShapeKind,
  Spec,
} from "@/lib/design-system/types";
import type { GenerationStatus } from "@/lib/generation/status";
import { snapMove, snapResize, type Guides, type SnapTargets } from "@/lib/design-system/snap";

type Device = "desktop" | "tablet" | "mobile";
type SideTab = "inspect" | "checks" | "handoff";

function withLayout(spec: Spec, pageId: string, section: Section, patch: Partial<SectionLayout>): Spec {
  const current = sectionLayout(section);
  const layout: SectionLayout = {
    ...current,
    ...patch,
    blocks: { ...current.blocks, ...(patch.blocks ?? {}) },
  };
  return updateSection(spec, pageId, section.id, { layout });
}

const LAB_ORDER = [
  "brief",
  "theme",
  "color",
  "type",
  "images",
  "shapes",
  "icons",
  "layout",
  "spacing",
  "shape",
  "surfaces",
  "components",
  "pages",
  "motion",
  "effects",
  "responsive",
  "brand",
  "advanced",
];

const QUICK_LABS = ["brief", "theme", "color", "type", "images", "surfaces"];
const ADVANCED_LABS = LAB_ORDER.filter((id) => id !== "advanced");

const SETTINGS_INDEX: { lab: string; label: string; words: string }[] = [
  { lab: "brief", label: "Project name", words: "name project title brand" },
  { lab: "brief", label: "Website category", words: "category type of site" },
  { lab: "brief", label: "Purpose and audience", words: "purpose audience goal" },
  { lab: "theme", label: "Theme library", words: "theme style direction preset" },
  { lab: "color", label: "Colour tokens", words: "colour color palette primary background accent" },
  { lab: "color", label: "Contrast", words: "contrast wcag accessibility ratio" },
  { lab: "type", label: "Font families", words: "font type family heading body serif" },
  { lab: "type", label: "Type scale", words: "size scale ratio line height tracking" },
  { lab: "images", label: "Image assignment", words: "image photo upload hero gallery alt" },
  { lab: "shapes", label: "Shapes", words: "shape polygon star ellipse draw vector rect" },
  { lab: "icons", label: "Icon family", words: "icon lucide stroke library" },
  { lab: "layout", label: "Grid and width", words: "grid layout column width gap" },
  { lab: "layout", label: "Navigation behaviour", words: "nav menu links sticky" },
  { lab: "spacing", label: "Density and rhythm", words: "spacing padding density section" },
  { lab: "shape", label: "Corner radius", words: "radius corner shape pill sharp" },
  { lab: "shape", label: "Borders", words: "border width style dashed" },
  { lab: "components", label: "Component variants", words: "card button input badge footer variant" },
  { lab: "pages", label: "Sections", words: "section add remove reorder page structure" },
  { lab: "motion", label: "Motion", words: "animation motion duration easing reduced" },
  { lab: "effects", label: "Background and glow", words: "background gradient glow shadow noise blur" },
  { lab: "responsive", label: "Breakpoints", words: "responsive mobile tablet breakpoint" },
  { lab: "brand", label: "Logo and brand", words: "logo brand wordmark favicon" },
  { lab: "advanced", label: "Custom CSS", words: "css code tokens json advanced" },
];

export function Studio({ status }: { status: GenerationStatus }) {
  const [spec, setSpec] = useState<Spec>(() => structuredClone(BASE_SPEC));
  const [ready, setReady] = useState(false);
  const [past, setPast] = useState<Spec[]>([]);
  const [future, setFuture] = useState<Spec[]>([]);
  const [lab, setLab] = useState("theme");
  const [pageId, setPageId] = useState(BASE_SPEC.pages[0].id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [sideTab, setSideTab] = useState<SideTab>("inspect");
  const [sideOpen, setSideOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<Spec["brief"]["category"]>("saas");
  const [newTab, setNewTab] = useState<"blank" | "import">("blank");
  const [tool, setTool] = useState<"select" | "move" | "shape">("move");
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [guides, setGuides] = useState<Guides | null>(null);
  const [shapeKind, setShapeKind] = useState<ShapeKind>("rect");
  const [selectedPart, setSelectedPart] = useState<BlockKey | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DrawnShape | null>(null);
  const gestureStop = useRef<(() => void) | null>(null);
  const [query, setQuery] = useState("");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // restore the saved project once, in the browser only
  useEffect(() => {
    const stored = loadSpec();
    if (stored) {
      setSpec(stored);
      setPageId(stored.pages[0]?.id ?? BASE_SPEC.pages[0].id);
      setLab("theme");
    }
    if (typeof window !== "undefined" && window.innerWidth < 1180) setSideOpen(false);
    setReady(true);
  }, []);

  // the four chosen families must be loaded before the preview can use them
  useEffect(() => {
    ensureFonts([spec.typography.display, spec.typography.heading, spec.typography.body, spec.typography.mono]);
  }, [spec.typography.display, spec.typography.heading, spec.typography.body, spec.typography.mono]);

  const startProject = useCallback(() => {
    const name = newName.trim() || "Untitled project";
    const fresh = structuredClone(BASE_SPEC);
    fresh.brief = { ...fresh.brief, name, category: newCategory, purpose: "", audience: "", description: "" };
    fresh.branding = { ...fresh.branding, name };
    fresh.version = 1;
    fresh.pages = fresh.pages.map((page, index) => ({
      ...page,
      sections: page.sections.map((section) =>
        index === 0 && section.type === "hero"
          ? {
              ...section,
              eyebrow: "New project",
              heading: "A new website, decided on purpose.",
              body: "Replace this line with what the page must do. Then choose the direction on the left.",
              cta: "Get started",
            }
          : section,
      ),
    }));
    setPast([]);
    setFuture([]);
    setSpec(fresh);
    setPageId(fresh.pages[0].id);
    setSelectedId(null);
    setLab("brief");
    setNewOpen(false);
    setNewName("");
    toast(`New project started: ${name}`);
  }, [newName, newCategory, toast]);

  const importProject = useCallback(
    (next: Spec, report: ImportReport) => {
      setPast([]);
      setFuture([]);
      setSpec(next);
      setPageId(next.pages[0].id);
      setSelectedId(null);
      setLab("pages");
      setNewOpen(false);
      setNewTab("blank");
      toast(`Imported: ${report.sections} sections, ${report.fonts.length} fonts, ${report.colours.length} colours`);
    },
    [toast],
  );

  const commit = useCallback((next: Spec) => {
    setPast((prev) => [...prev.slice(-40), structuredClone(spec)]);
    setFuture([]);
    setSpec(next);
    setSaveState("dirty");
  }, [spec]);

  const update = useCallback(
    (patch: DeepPartial<Spec>) => commit(mergeSpec(spec, patch)),
    [commit, spec],
  );

  const replace = useCallback((next: Spec) => commit(next), [commit]);

  const undo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [structuredClone(spec), ...f].slice(0, 40));
      setSpec(previous);
      setSaveState("dirty");
      return prev.slice(0, -1);
    });
  }, [spec]);

  const redo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPast((p) => [...p, structuredClone(spec)].slice(-40));
      setSpec(next);
      setSaveState("dirty");
      return prev.slice(1);
    });
  }, [spec]);

  // autosave
  useEffect(() => {
    if (!ready) return;
    setSaveState((state) => (state === "dirty" ? "saving" : state));
    const timer = setTimeout(() => {
      const meta = saveSpec(spec);
      setSavedAt(meta.savedAt);
      setSaveState("saved");
    }, 600);
    return () => clearTimeout(timer);
  }, [spec, ready]);

  const mode = spec.brief.mode;
  const allowedLabs = useMemo(
    () => (mode === "quick" ? QUICK_LABS : mode === "advanced" ? ADVANCED_LABS : LAB_ORDER),
    [mode],
  );

  useEffect(() => {
    if (!allowedLabs.includes(lab)) setLab("theme");
  }, [allowedLabs, lab]);

  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0];
  const selected = page.sections.find((s) => s.id === selectedId) ?? null;
  const placement = selected ? sectionLayout(selected) : DEFAULT_SECTION_LAYOUT;
  const partPlacement = placement.blocks[selectedPart ?? "heading"] ?? { dx: 0, dy: 0 };
  const analysis = useMemo(() => analyze(spec), [spec]);

  // Snap lines: page edges, the page centre, and the edges and centres of other boxes.
  const collectTargets = (pv: HTMLElement | null, exclude: Element | null): SnapTargets => {
    if (!pv) return { x: [], y: [] };
    const page = pv.getBoundingClientRect();
    const x = [0, page.width / 2, page.width];
    const y = [0, page.height];
    pv.querySelectorAll<HTMLElement>(".pv-sec, [data-block], .pv-shape").forEach((element) => {
      if (element === exclude) return;
      if (exclude && (exclude.contains(element) || element.contains(exclude))) return;
      const rect = element.getBoundingClientRect();
      x.push(rect.left - page.left, rect.left - page.left + rect.width / 2, rect.right - page.left);
      y.push(rect.top - page.top, rect.top - page.top + rect.height / 2, rect.bottom - page.top);
    });
    return { x, y };
  };

  // One pointer gesture at a time, one undo entry per gesture.
  const startGesture = (apply: (event: PointerEvent) => boolean, onFinish?: (moved: boolean) => void) => {
    gestureStop.current?.();
    const startSpec = structuredClone(spec);
    let moved = false;
    let done = false;
    const onMove = (event: PointerEvent) => {
      if (done) return;
      if (event.buttons === 0) {
        finish();
        return;
      }
      if (apply(event)) moved = true;
    };
    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", finish);
      if (gestureStop.current === finish) gestureStop.current = null;
      setGuides(null);
      onFinish?.(moved);
      if (!moved) return;
      setPast((prev) => [...prev.slice(-40), startSpec]);
      setFuture([]);
      setSaveState("dirty");
    };
    gestureStop.current = finish;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("blur", finish);
  };

  // Move a section, or one part inside it. Steps of 4px.
  const beginDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    const sectionEl = target.closest("[data-section-id]") as HTMLElement | null;
    if (!sectionEl) return;
    const sectionId = sectionEl.getAttribute("data-section-id");
    const section = page.sections.find((item) => item.id === sectionId);
    if (!sectionId || !section) return;
    const partEl = target.closest("[data-block]") as HTMLElement | null;
    const part = (partEl?.getAttribute("data-block") ?? null) as BlockKey | null;
    const layout = sectionLayout(section);
    const startX = event.clientX;
    const startY = event.clientY;
    const baseX = part ? layout.blocks[part]?.dx ?? 0 : layout.dx;
    const baseY = part ? layout.blocks[part]?.dy ?? 0 : layout.dy;
    const pv = (event.currentTarget as HTMLElement).querySelector(".pv") as HTMLElement | null;
    const pvBox = pv?.getBoundingClientRect();
    const elementBox = (partEl ?? sectionEl).getBoundingClientRect();
    const baseRect = pvBox
      ? { x: elementBox.left - pvBox.left, y: elementBox.top - pvBox.top, w: elementBox.width, h: elementBox.height }
      : null;
    const targets = snapEnabled && pv ? collectTargets(pv, partEl ?? sectionEl) : null;

    event.preventDefault();
    setSelectedId(sectionId);
    setSelectedShapeId(null);
    setSelectedPart(part);
    setSideTab("inspect");
    setSideOpen(true);

    startGesture((pointer) => {
      const mx = pointer.clientX - startX;
      const my = pointer.clientY - startY;
      if (Math.abs(mx) < 3 && Math.abs(my) < 3) return false;
      const step = snapEnabled ? 4 : 1;
      let moveX = Math.round(mx / step) * step;
      let moveY = Math.round(my / step) * step;
      if (baseRect && targets) {
        const snapped = snapMove(
          { x: baseRect.x + moveX, y: baseRect.y + moveY, w: baseRect.w, h: baseRect.h },
          targets,
        );
        moveX += snapped.dx;
        moveY += snapped.dy;
        setGuides(snapped.guides);
      }
      const dx = baseX + moveX;
      const dy = baseY + moveY;
      setSpec((prev) => {
        const activePage = prev.pages.find((item) => item.id === pageId) ?? prev.pages[0];
        const activeSection = activePage.sections.find((item) => item.id === sectionId);
        if (!activeSection) return prev;
        const nextSection = part
          ? updateBlockOffset(activeSection, part, { dx, dy })
          : { ...activeSection, layout: { ...sectionLayout(activeSection), dx, dy } };
        return {
          ...prev,
          pages: prev.pages.map((item) =>
            item.id === activePage.id
              ? { ...item, sections: item.sections.map((s) => (s.id === sectionId ? nextSection : s)) }
              : item,
          ),
        };
      });
      setSaveState("dirty");
      return true;
    });
  };

  // Turn a part or a shape with the handle above it.
  const beginRotate = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const shapeEl = target.closest("[data-shape-id]") as HTMLElement | null;
    const partEl = target.closest("[data-block]") as HTMLElement | null;
    const sectionEl = target.closest("[data-section-id]") as HTMLElement | null;
    const boxEl = shapeEl ?? partEl;
    if (!boxEl) return;
    const rect = boxEl.getBoundingClientRect();
    const centreX = rect.left + rect.width / 2;
    const centreY = rect.top + rect.height / 2;
    const angleOf = (clientX: number, clientY: number) =>
      (Math.atan2(clientY - centreY, clientX - centreX) * 180) / Math.PI;
    const startAngle = angleOf(event.clientX, event.clientY);
    const shapeId = shapeEl?.getAttribute("data-shape-id") ?? null;
    const sectionId = sectionEl?.getAttribute("data-section-id") ?? null;
    const part = (partEl?.getAttribute("data-block") ?? null) as BlockKey | null;
    const shape = shapeId ? (page.shapes ?? []).find((item) => item.id === shapeId) : null;
    const section = sectionId ? page.sections.find((item) => item.id === sectionId) : null;
    if (!shape && !(section && part)) return;

    event.preventDefault();
    if (shapeId) {
      setSelectedShapeId(shapeId);
      setSelectedId(null);
    } else if (sectionId && part) {
      setSelectedId(sectionId);
      setSelectedShapeId(null);
      setSelectedPart(part);
    }
    const base = shape ? shape.rotation : sectionLayout(section as Section).blocks[part as BlockKey]?.rotate ?? 0;

    startGesture((pointer) => {
      const delta = angleOf(pointer.clientX, pointer.clientY) - startAngle;
      let next = base + delta;
      if (pointer.shiftKey) next = Math.round(next / 15) * 15;
      next = Math.round(next);
      if (next > 180) next -= 360;
      if (next <= -180) next += 360;
      if (shapeId) {
        setSpec((prev) => updateShape(prev, pageId, shapeId, { rotation: next }));
      } else if (sectionId && part) {
        setSpec((prev) => {
          const activePage = prev.pages.find((item) => item.id === pageId) ?? prev.pages[0];
          const activeSection = activePage.sections.find((item) => item.id === sectionId);
          if (!activeSection) return prev;
          const current = sectionLayout(activeSection);
          const offset = current.blocks[part] ?? { dx: 0, dy: 0 };
          const nextSection: Section = {
            ...activeSection,
            layout: { ...current, blocks: { ...current.blocks, [part]: { ...offset, rotate: next } } },
          };
          return {
            ...prev,
            pages: prev.pages.map((item) =>
              item.id === activePage.id
                ? { ...item, sections: item.sections.map((s) => (s.id === sectionId ? nextSection : s)) }
                : item,
            ),
          };
        });
      }
      setSaveState("dirty");
      return true;
    });
  };

  // Resize a part or a shape from one of its eight handles.
  const beginResize = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    const handleEl = target.closest("[data-handle]") as HTMLElement | null;
    if (!handleEl) return;
    const handleName = handleEl.getAttribute("data-handle");
    if (handleName === "rotate") {
      beginRotate(event);
      return;
    }
    const handle = handleName as Handle;
    const startX = event.clientX;
    const startY = event.clientY;
    event.preventDefault();

    const shapeEl = target.closest("[data-shape-id]") as HTMLElement | null;
    const shapeId = shapeEl?.getAttribute("data-shape-id");
    if (shapeId) {
      const shape = (page.shapes ?? []).find((item) => item.id === shapeId);
      if (!shape) return;
      const box = { dx: shape.x, dy: shape.y, w: shape.w, h: shape.h };
      const pv = (event.currentTarget as HTMLElement).querySelector(".pv") as HTMLElement | null;
      const targets = snapEnabled && pv ? collectTargets(pv, shapeEl) : null;
      setSelectedShapeId(shapeId);
      setSelectedId(null);
      startGesture((pointer) => {
        const moved = resizeBox(box, handle, pointer.clientX - startX, pointer.clientY - startY);
        const next = targets
          ? snapResize(moved, handle, targets)
          : { box: moved, guides: { x: [], y: [] } };
        setGuides(next.guides);
        setSpec((prev) =>
          updateShape(prev, pageId, shapeId, { x: next.box.dx, y: next.box.dy, w: next.box.w, h: next.box.h }),
        );
        setSaveState("dirty");
        return true;
      });
      return;
    }

    const partEl = target.closest("[data-block]") as HTMLElement | null;
    const sectionEl = target.closest("[data-section-id]") as HTMLElement | null;
    const sectionId = sectionEl?.getAttribute("data-section-id");
    const part = (partEl?.getAttribute("data-block") ?? null) as BlockKey | null;
    const section = page.sections.find((item) => item.id === sectionId);
    if (!sectionId || !section || !part || !partEl) return;
    const layout = sectionLayout(section);
    const offset = layout.blocks[part] ?? { dx: 0, dy: 0 };
    const rect = partEl.getBoundingClientRect();
    const box = {
      dx: offset.dx,
      dy: offset.dy,
      w: offset.w ?? Math.round(rect.width),
      h: offset.h ?? Math.round(rect.height),
    };
    const pv = (event.currentTarget as HTMLElement).querySelector(".pv") as HTMLElement | null;
    const pvBox = pv?.getBoundingClientRect();
    const pageBox = {
      dx: rect.left - (pvBox?.left ?? 0),
      dy: rect.top - (pvBox?.top ?? 0),
      w: rect.width,
      h: rect.height,
    };
    const targets = snapEnabled && pv ? collectTargets(pv, partEl) : null;
    setSelectedId(sectionId);
    setSelectedShapeId(null);
    setSelectedPart(part);

    startGesture((pointer) => {
      const moved = resizeBox(pageBox, handle, pointer.clientX - startX, pointer.clientY - startY);
      const snapped = targets
        ? snapResize(moved, handle, targets)
        : { box: moved, guides: { x: [], y: [] } };
      setGuides(snapped.guides);
      const nextW = Math.round(box.w + (snapped.box.w - pageBox.w));
      const nextH = Math.round(box.h + (snapped.box.h - pageBox.h));
      const nextX = Math.round(box.dx + (snapped.box.dx - pageBox.dx));
      const nextY = Math.round(box.dy + (snapped.box.dy - pageBox.dy));
      setSpec((prev) => {
        const activePage = prev.pages.find((item) => item.id === pageId) ?? prev.pages[0];
        const activeSection = activePage.sections.find((item) => item.id === sectionId);
        if (!activeSection) return prev;
        const current = sectionLayout(activeSection);
        const nextSection: Section = {
          ...activeSection,
          layout: {
            ...current,
            blocks: { ...current.blocks, [part]: { ...offset, dx: nextX, dy: nextY, w: nextW, h: nextH } },
          },
        };
        return {
          ...prev,
          pages: prev.pages.map((item) =>
            item.id === activePage.id
              ? { ...item, sections: item.sections.map((s) => (s.id === sectionId ? nextSection : s)) }
              : item,
          ),
        };
      });
      setSaveState("dirty");
      return true;
    });
  };

  // Move a shape on the page.
  const beginShapeDrag = (event: ReactPointerEvent<HTMLDivElement>, shapeId: string) => {
    const shape = (page.shapes ?? []).find((item) => item.id === shapeId);
    if (!shape) return;
    const startX = event.clientX;
    const startY = event.clientY;
    const root = (event.currentTarget as HTMLElement).querySelector(".pv") as HTMLElement | null;
    const shapeEl = root?.querySelector(`[data-shape-id="${shapeId}"]`) ?? null;
    const targets = snapEnabled && root ? collectTargets(root, shapeEl) : null;
    event.preventDefault();
    setSelectedShapeId(shapeId);
    setSelectedId(null);
    setSideTab("inspect");
    setSideOpen(true);
    startGesture((pointer) => {
      const mx = pointer.clientX - startX;
      const my = pointer.clientY - startY;
      if (Math.abs(mx) < 3 && Math.abs(my) < 3) return false;
      const step = snapEnabled ? 4 : 1;
      let x = shape.x + Math.round(mx / step) * step;
      let y = shape.y + Math.round(my / step) * step;
      if (targets) {
        const snapped = snapMove({ x, y, w: shape.w, h: shape.h }, targets);
        x += snapped.dx;
        y += snapped.dy;
        setGuides(snapped.guides);
      }
      setSpec((prev) => updateShape(prev, pageId, shapeId, { x, y }));
      setSaveState("dirty");
      return true;
    });
  };

  // Draw a new shape onto the page.
  const beginDraw = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const root = (event.currentTarget as HTMLElement).querySelector(".pv") as HTMLElement | null;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const startX = event.clientX - rect.left;
    const startY = event.clientY - rect.top;
    event.preventDefault();
    const points: { x: number; y: number }[] = [];
    let live = createShape(shapeKind, { x: startX, y: startY, w: 0, h: 0 }, spec.colors.primary);
    if (shapeKind === "line" || shapeKind === "draw") {
      live = { ...live, strokeWidth: 3, stroke: spec.colors.primary, fill: spec.colors.primary };
    }
    setDraft(live);
    startGesture(
      (pointer) => {
        const x = pointer.clientX - rect.left;
        const y = pointer.clientY - rect.top;
        if (shapeKind === "draw") points.push({ x, y });
        live = {
          ...live,
          x: Math.min(startX, x),
          y: Math.min(startY, y),
          w: Math.abs(x - startX),
          h: Math.abs(y - startY),
        };
        setDraft(live);
        return true;
      },
      (moved) => {
        setDraft(null);
        if (!moved) {
          toast("Drag on the page to draw a shape");
          return;
        }
        let shape = live;
        if (shapeKind === "draw" && points.length > 2) {
          const xs = points.map((point) => point.x);
          const ys = points.map((point) => point.y);
          const minX = Math.min(startX, ...xs);
          const minY = Math.min(startY, ...ys);
          const width = Math.max(1, Math.max(startX, ...xs) - minX);
          const height = Math.max(1, Math.max(startY, ...ys) - minY);
          shape = {
            ...shape,
            x: minX,
            y: minY,
            w: Math.max(8, width),
            h: Math.max(8, height),
            points: points.map((point) => ({ x: (point.x - minX) / width, y: (point.y - minY) / height })),
          };
        }
        if (shape.w < 6 || shape.h < 6) shape = { ...shape, w: Math.max(shape.w, 24), h: Math.max(shape.h, 24) };
        setSpec((prev) => addShape(prev, pageId, shape));
        setSelectedShapeId(shape.id);
        setSelectedId(null);
        setTool("move");
        toast("Shape added. Drag it, or resize it with the handles.");
      },
    );
  };

  const beginCanvasGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.isContentEditable) return;
    if (tool === "shape") {
      beginDraw(event);
      return;
    }
    if (tool !== "move") return;
    if (target.closest("[data-handle]")) {
      beginResize(event);
      return;
    }
    const shapeEl = target.closest("[data-shape-id]") as HTMLElement | null;
    const shapeId = shapeEl?.getAttribute("data-shape-id");
    if (shapeId) {
      beginShapeDrag(event, shapeId);
      return;
    }
    beginDrag(event);
  };
  const summary = scoreSummary(analysis);

  // Vinyl-style tools: V or M moves, R draws a shape, Escape returns to select.
  useEffect(() => {
    function onToolKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") {
        setTool("select");
        setDraft(null);
        return;
      }
      if ((event.key === "Delete" || event.key === "Backspace") && selectedShapeId) {
        event.preventDefault();
        replace(removeShape(spec, pageId, selectedShapeId));
        setSelectedShapeId(null);
        toast("Shape removed");
        return;
      }
      if (event.key.toLowerCase() === "v") setTool("move");
      if (event.key.toLowerCase() === "r") setTool("shape");
    }
    window.addEventListener("keydown", onToolKey);
    return () => window.removeEventListener("keydown", onToolKey);
  }, [selectedShapeId, spec, pageId, replace, toast]);

  const labProps: LabProps = {
    spec,
    update,
    replace,
    pageId,
    setPageId,
    selectedId,
    onSelect: setSelectedId,
    selectedShapeId,
    onSelectShape: (id) => {
      setSelectedShapeId(id);
      if (id) setSelectedId(null);
    },
    toast,
    openLab: setLab,
  };
  const labs = useLabMap(labProps);
  const currentLab = labs[lab] ?? labs.theme;
  const results = query.trim()
    ? SETTINGS_INDEX.filter((entry) => `${entry.label} ${entry.words}`.toLowerCase().includes(query.toLowerCase()))
    : [];

  // keyboard shortcuts
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        if (typing) return;
        event.preventDefault();
        undo();
      } else if (event.key.toLowerCase() === "z" && event.shiftKey) {
        if (typing) return;
        event.preventDefault();
        redo();
      } else if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveSpec(spec);
        setSaveState("saved");
        setSavedAt(Date.now());
        toast("Project saved");
      } else if (event.key === "Enter") {
        event.preventDefault();
        setHandoffOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, spec, toast]);

  const exportSite = useCallback(async () => {
    setSelectedId(null);
    setSelectedShapeId(null);
    setSelectedPart(null);
    await new Promise((resolve) => setTimeout(resolve, 80));

    const fontLinks = Array.from(document.head.querySelectorAll('link[rel="stylesheet"]'))
      .filter((link) => /fonts\.(googleapis|gstatic)\.com/i.test((link as HTMLLinkElement).href))
      .map((link) => (link as HTMLLinkElement).outerHTML)
      .join("\n");
    let css = "";
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules || [])) css += `${rule.cssText}\n`;
      } catch {
        // Cross-origin sheets are skipped; font links are kept separately.
      }
    }

    // A safe file name for one page of the site.
    const pageFileName = (path: string, index: number): string => {
      if (!path || path === "/") return index === 0 ? "index.html" : `page-${index + 1}.html`;
      const slug = path
        .replace(/^\/+/, "")
        .replace(/\/+$/, "")
        .replace(/[^a-z0-9/_-]/gi, "-")
        .replace(/\//g, "-");
      return (slug ? `${slug}.html` : `page-${index + 1}.html`);
    };

    // Make file names unique.
    const used = new Set<string>();
    const fileNames = spec.pages.map((p, index) => {
      let name = pageFileName(p.path, index);
      if (used.has(name)) {
        let counter = 2;
        const base = name.replace(/\.html$/, "");
        while (used.has(`${base}-${counter}.html`)) counter += 1;
        name = `${base}-${counter}.html`;
      }
      used.add(name);
      return name;
    });
    const fileMap = new Map(spec.pages.map((p, index) => [p.path, fileNames[index]]));

    const title = (spec.brief.name || "Site").replace(/[<>]/g, "");
    const safeName = (spec.brief.name || "site").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "site";

    const originalPageId = pageId;
    const entries: { name: string; data: Uint8Array }[] = [];

    for (let index = 0; index < spec.pages.length; index += 1) {
      const currentPage = spec.pages[index];
      setPageId(currentPage.id);
      await new Promise((resolve) => setTimeout(resolve, 150));
      const pv = document.querySelector(".device .pv") as HTMLElement | null;
      if (!pv) continue;
      const clone = pv.cloneNode(true) as HTMLElement;

      // Point navigation links at the exported page files.
      clone.querySelectorAll("a[href]").forEach((anchor) => {
        const href = anchor.getAttribute("href");
        if (href && fileMap.has(href)) anchor.setAttribute("href", fileMap.get(href)!);
      });

      const pageTitle = (currentPage.name || title).replace(/[<>]/g, "");
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pageTitle}</title>
${fontLinks}
<style>
${css}
</style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;
      entries.push({ name: fileNames[index], data: new TextEncoder().encode(html) });
    }

    setPageId(originalPageId);

    if (entries.length === 0) {
      toast("Nothing to export");
      return;
    }
    const zipBytes = createZip(entries);
    downloadBlob(`${safeName}.zip`, zipBytes, "application/zip");
    toast("Site exported");
  }, [spec, pageId, toast]);

  const steps = [
    { id: "brief", label: "1 Brief", target: "brief" },
    { id: "direction", label: "2 Direction", target: "theme" },
    { id: "structure", label: "3 Structure", target: "pages" },
    { id: "handoff", label: "4 Handoff", target: "handoff" },
  ];

  return (
    <div className="studio">
      <div className="studio-bar">
        <Link href="/" className="brand small" aria-label="Anti-Slop home">
          <BrandMark size={16} />
          <span className="brand-text">Anti-Slop</span>
        </Link>
        <button type="button" className="icon-btn" aria-label="New project" title="New project" onClick={() => setNewOpen(true)}>
          <Icon name="plus" size={14} />
        </button>
        <input
          className="project-name"
          value={spec.brief.name}
          aria-label="Project name"
          onChange={(e) => {
            commit({ ...spec, brief: { ...spec.brief, name: e.target.value }, branding: { ...spec.branding, name: e.target.value } });
          }}
        />
        <span className="save-state" data-state={saveState}>
          <span className="dot" />
          {saveState === "saved"
            ? savedAt
              ? `saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
              : "saved"
            : saveState === "saving"
              ? "saving"
              : "edited"}
        </span>

        <div className="bar-group mode-seg">
          <div className="seg" role="group" aria-label="Experience mode">
            {["quick", "advanced", "professional"].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={spec.brief.mode === value}
                onClick={() => update({ brief: { mode: value as Spec["brief"]["mode"] } })}
              >
                {value === "professional" ? "Pro" : value === "advanced" ? "Advanced" : "Quick"}
              </button>
            ))}
          </div>
        </div>

        <div className="bar-group">
          <div className="steps-nav">
            {steps.map((step) => (
              <button
                key={step.id}
                type="button"
                className="step-pill"
                data-done={true}
                aria-current={lab === step.target ? "true" : undefined}
                onClick={() => {
                  if (step.target === "handoff") setHandoffOpen(true);
                  else setLab(step.target);
                }}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bar-spacer" />

        <button type="button" className="icon-btn" onClick={undo} disabled={past.length === 0} aria-label="Undo" title="Undo (Ctrl+Z)">
          <Icon name="undo" size={15} />
        </button>
        <button type="button" className="icon-btn" onClick={redo} disabled={future.length === 0} aria-label="Redo" title="Redo (Ctrl+Shift+Z)">
          <Icon name="redo" size={15} />
        </button>

        <div className="bar-group">
          <button
            type="button"
            className="icon-btn"
            aria-pressed={sideTab === "checks" && sideOpen}
            aria-label="Quality checks"
            title="Quality checks"
            onClick={() => {
              setSideTab("checks");
              setSideOpen(true);
            }}
          >
            <Icon name="accessibility" size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={sideOpen}
            aria-label="Toggle settings panel"
            title="Toggle settings panel"
            onClick={() => setSideOpen((v) => !v)}
          >
            <Icon name="layout" size={15} />
          </button>
        </div>

        <button type="button" className="btn sm ghost" onClick={exportSite} aria-label="Export site" title="Export all pages as a ZIP of HTML files">
          <Icon name="download" size={12} />
          Export
        </button>
        <button type="button" className="btn sm" onClick={() => setHandoffOpen(true)}>
          Hand off
          <Icon name="arrow" size={12} />
        </button>
      </div>

      <div className="studio-body" data-side={sideOpen ? "open" : "closed"}>
        <nav className="rail" aria-label="Design laboratories">
          {allowedLabs.map((id) => {
            const item = labs[id];
            if (!item) return null;
            return (
              <button
                key={id}
                type="button"
                className="rail-btn"
                aria-current={lab === id}
                title={item.title}
                aria-label={item.title}
                onClick={() => {
                  setLab(id);
                  setPanelOpen(true);
                }}
              >
                <Icon name={item.icon} size={16} />
              </button>
            );
          })}
          <div className="rail-sep" />
          <button
            type="button"
            className="rail-btn"
            aria-label="Quality checks"
            title="Quality checks"
            onClick={() => {
              setSideTab("checks");
              setSideOpen(true);
            }}
          >
            <Icon name="check" size={16} />
          </button>
          <button
            type="button"
            className="rail-btn"
            aria-label="Handoff"
            title="Handoff"
            onClick={() => setHandoffOpen(true)}
          >
            <Icon name="download" size={16} />
          </button>
        </nav>

        <aside className="panel" data-collapsed={!panelOpen}>
          <div className="panel-head">
            <h2>{currentLab.title}</h2>
            <span>{currentLab.hint}</span>
          </div>
          <div className="panel-search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search settings"
              aria-label="Search settings"
              style={{ paddingLeft: 26 }}
            />
          </div>
          <div className="panel-scroll">
            {query.trim() ? (
              results.length === 0 ? (
                <Empty title="No setting matches">Try “contrast”, “radius” or “motion”.</Empty>
              ) : (
                results.map((entry) => (
                  <button
                    key={`${entry.lab}-${entry.label}`}
                    type="button"
                    className="list-row"
                    style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
                    onClick={() => {
                      if (allowedLabs.includes(entry.lab)) {
                        setLab(entry.lab);
                        setQuery("");
                      } else {
                        toast("Switch to Advanced mode to reach that setting");
                      }
                    }}
                  >
                    <span className="row-name">{entry.label}</span>
                    <span className="row-tag">{labs[entry.lab]?.title ?? entry.lab}</span>
                  </button>
                ))
              )
            ) : (
              <>
                {mode === "quick" ? (
                  <div className="banner">
                    <Icon name="sparkle" size={13} />
                    <span>
                      <strong>Quick mode.</strong> Five decisions are enough for a good page. Switch to Advanced
                      for icons, layout, spacing, shape and structure.
                    </span>
                  </div>
                ) : null}
                {currentLab.render()}
              </>
            )}
          </div>
        </aside>

        <main className="canvas">
          <div className="canvas-bar">
            <div className="page-tabs" role="tablist" aria-label="Pages">
              {spec.pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  className="page-tab"
                  aria-selected={p.id === page.id}
                  onClick={() => setPageId(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <div className="bar-spacer" />
            {tool === "move" ? (
              <span className="mono" style={{ fontSize: 10, color: "var(--blue-3)", paddingLeft: 6 }}>
                drag to move · handles to resize · {snapEnabled ? "snapping on" : "snapping off"}
              </span>
            ) : null}
            {tool === "shape" ? (
              <span className="mono" style={{ fontSize: 10, color: "var(--blue-3)", paddingLeft: 6 }}>
                drag on the page to draw
              </span>
            ) : null}
            <div className="seg" role="group" aria-label="Preview size">
              {([
                ["desktop", "desktop"],
                ["tablet", "tablet"],
                ["mobile", "device"],
              ] as [Device, string][]).map(([value, icon]) => (
                <button key={value} type="button" aria-pressed={device === value} onClick={() => setDevice(value)} title={value}>
                  <Icon name={icon} size={13} />
                </button>
              ))}
            </div>
            <span className="mono" style={{ fontSize: 10, color: "var(--text-3)", paddingLeft: 6 }}>
              {device === "mobile" ? spec.responsive.mobile : device === "tablet" ? spec.responsive.tablet : 1440}px
            </span>
          </div>

          <div className="canvas-stage">
            <div className="toolbox" role="toolbar" aria-label="Tools">
              <button
                type="button"
                className="tool-btn"
                aria-pressed={tool === "select"}
                aria-label="Select tool"
                title="Select (V)"
                onClick={() => setTool("select")}
              >
                <Icon name="cursor" size={15} />
              </button>
              <button
                type="button"
                className="tool-btn"
                aria-pressed={tool === "move"}
                aria-label="Move and resize tool"
                title="Move and resize (V)"
                onClick={() => setTool("move")}
              >
                <Icon name="move" size={15} />
              </button>
              <div className="toolbox-sep" />
              <button
                type="button"
                className="tool-btn"
                aria-pressed={tool === "shape"}
                aria-label="Shape tool"
                title="Draw a shape (R)"
                onClick={() => {
                  setTool("shape");
                  setSelectedId(null);
                  setSelectedShapeId(null);
                }}
              >
                <Icon name="polygon" size={15} />
              </button>
              <div className="toolbox-sep" />
              <button
                type="button"
                className="tool-btn"
                aria-pressed={snapEnabled}
                aria-label="Snap to edges"
                title="Snap to edges"
                onClick={() => setSnapEnabled((value) => !value)}
              >
                <Icon name="magnet" size={15} />
              </button>
            </div>
            {tool === "shape" ? (
              <div className="toolbox-menu" role="group" aria-label="Shape kind">
                {(
                  [
                    ["rect", "Rectangle"],
                    ["ellipse", "Ellipse"],
                    ["polygon", "Polygon"],
                    ["star", "Star"],
                    ["line", "Line"],
                    ["draw", "Draw"],
                  ] as [ShapeKind, string][]
                ).map(([kind, label]) => (
                  <button key={kind} type="button" aria-pressed={shapeKind === kind} onClick={() => setShapeKind(kind)}>
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="device" data-device={device}>
              <div
                className={`device-frame${tool === "move" ? " pv-move" : ""}${tool === "shape" ? " pv-draw" : ""}`}
                onPointerDown={beginCanvasGesture}
              >
                <SitePreview
                  spec={spec}
                  pageId={page.id}
                  selectedId={selectedId}
                  selectedPart={selectedPart}
                  selectedShapeId={selectedShapeId}
                  tool={tool}
                  draft={draft}
                  guides={guides}
                  onSelectShape={(id) => {
                    setSelectedShapeId(id);
                    setSelectedId(null);
                    setSideTab("inspect");
                    setSideOpen(true);
                  }}
                  onSelectSection={(id) => {
                    if (tool === "shape") return;
                    setSelectedId(id);
                    setSelectedShapeId(null);
                    setSideTab("inspect");
                    setSideOpen(true);
                  }}
                  onShapeText={(shapeId, text) =>
                    replace(updateShape(spec, page.id, shapeId, { text }))
                  }
                  onTextChange={(sectionId, field, value) =>
                    replace(updateSection(spec, page.id, sectionId, { [field]: value }))
                  }
                  onNavigate={setPageId}
                />
              </div>
            </div>
          </div>
        </main>

        <aside className="side" aria-label="Inspector">
          <div className="side-tabs" role="tablist">
            {(["inspect", "checks", "handoff"] as SideTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={sideTab === tab}
                onClick={() => {
                  setSideTab(tab);
                  setSideOpen(true);
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="side-scroll">
            {sideTab === "checks" ? (
              <>
                <div className="group-title">
                  <span>Quality report</span>
                  <span>{summary.issues === 0 ? "clean" : `${summary.issues} open`}</span>
                </div>
                <ChecksPanel spec={spec} onApplyIssue={replace} toast={toast} />
              </>
            ) : sideTab === "handoff" ? (
              <HandoffContent spec={spec} status={status} toast={toast} />
            ) : selected ? (
              <>
                <div className="group-title">
                  <span>{SECTION_LIBRARY[selected.type].label}</span>
                  <button type="button" onClick={() => setSelectedId(null)}>
                    clear
                  </button>
                </div>
                <div className="control-hint" style={{ marginBottom: 8 }}>
                  {page.name} · section {(page.sections.findIndex((s) => s.id === selected.id) + 1)} of {page.sections.length}
                </div>
                <div className="divider" />
                <div className="group-title">
                  <span>Placement</span>
                  <button
                    type="button"
                    onClick={() =>
                      replace(
                        updateSection(spec, page.id, selected.id, {
                          layout: { ...DEFAULT_SECTION_LAYOUT, blocks: {} },
                        }),
                      )
                    }
                  >
                    reset
                  </button>
                </div>
                <p className="control-hint" style={{ marginBottom: 6 }}>
                  Turn on the move tool in the canvas bar, then drag any part. The controls below do the same with
                  numbers.
                </p>
                <Segmented
                  label="Align"
                  value={placement.align}
                  options={[
                    { value: "left", label: "Left" },
                    { value: "center", label: "Center" },
                    { value: "right", label: "Right" },
                  ]}
                  onChange={(value) => replace(withLayout(spec, page.id, selected, { align: value as Align }))}
                />
                <Slider
                  label="Move X"
                  value={placement.dx}
                  min={-320}
                  max={320}
                  step={4}
                  suffix="px"
                  onChange={(value) => replace(withLayout(spec, page.id, selected, { dx: value }))}
                />
                <Slider
                  label="Move Y"
                  value={placement.dy}
                  min={-320}
                  max={320}
                  step={4}
                  suffix="px"
                  onChange={(value) => replace(withLayout(spec, page.id, selected, { dy: value }))}
                />
                <Slider
                  label="Text width"
                  value={placement.textWidth}
                  min={16}
                  max={80}
                  suffix="ch"
                  onChange={(value) => replace(withLayout(spec, page.id, selected, { textWidth: value }))}
                />
                <Select
                  label="Image side"
                  value={placement.mediaSide}
                  options={[
                    { value: "left", label: "Left" },
                    { value: "right", label: "Right" },
                  ]}
                  onChange={(value) =>
                    replace(withLayout(spec, page.id, selected, { mediaSide: value as "left" | "right" }))
                  }
                />
                <Slider
                  label="Image width"
                  value={placement.mediaWidth}
                  min={24}
                  max={68}
                  suffix="%"
                  onChange={(value) => replace(withLayout(spec, page.id, selected, { mediaWidth: value }))}
                />
                <div className="divider" />
                <Segmented
                  label="Part"
                  value={selectedPart ?? "heading"}
                  options={[
                    { value: "heading", label: "Title" },
                    { value: "body", label: "Text" },
                    { value: "actions", label: "Button" },
                    { value: "media", label: "Image" },
                    { value: "eyebrow", label: "Label" },
                  ]}
                  onChange={(value) => setSelectedPart(value as BlockKey)}
                />
                <Slider
                  label="Part X"
                  value={partPlacement.dx}
                  min={-320}
                  max={320}
                  step={4}
                  suffix="px"
                  onChange={(value) =>
                    replace(withLayout(spec, page.id, selected, { blocks: { [selectedPart ?? "heading"]: { ...partPlacement, dx: value } } }))
                  }
                />
                <Slider
                  label="Part Y"
                  value={partPlacement.dy}
                  min={-320}
                  max={320}
                  step={4}
                  suffix="px"
                  onChange={(value) =>
                    replace(withLayout(spec, page.id, selected, { blocks: { [selectedPart ?? "heading"]: { ...partPlacement, dy: value } } }))
                  }
                />
                <Slider
                  label="Part rotate"
                  value={partPlacement.rotate ?? 0}
                  min={-180}
                  max={180}
                  suffix="°"
                  onChange={(value) =>
                    replace(
                      withLayout(spec, page.id, selected, {
                        blocks: { [selectedPart ?? "heading"]: { ...partPlacement, rotate: value } },
                      }),
                    )
                  }
                />
                <Segmented
                  label="Part align"
                  value={partPlacement.align ?? "auto"}
                  options={[
                    { value: "auto", label: "Auto" },
                    { value: "left", label: "Left" },
                    { value: "center", label: "Center" },
                    { value: "right", label: "Right" },
                  ]}
                  onChange={(value) =>
                    replace(
                      withLayout(spec, page.id, selected, {
                        blocks: {
                          [selectedPart ?? "heading"]: { ...partPlacement, align: value === "auto" ? undefined : (value as Align) },
                        },
                      }),
                    )
                  }
                />
                <Field label="Eyebrow">
                  <input
                    value={selected.eyebrow ?? ""}
                    onChange={(e) => replace(updateSection(spec, page.id, selected.id, { eyebrow: e.target.value }))}
                  />
                </Field>
                <Field label="Heading">
                  <input
                    value={selected.heading ?? ""}
                    onChange={(e) => replace(updateSection(spec, page.id, selected.id, { heading: e.target.value }))}
                  />
                </Field>
                <Field label="Body">
                  <textarea
                    value={selected.body ?? ""}
                    onChange={(e) => replace(updateSection(spec, page.id, selected.id, { body: e.target.value }))}
                  />
                </Field>
                <Select
                  label="Variant"
                  value={selected.variant ?? SECTION_LIBRARY[selected.type].variants[0]}
                  options={SECTION_LIBRARY[selected.type].variants.map((v) => ({ value: v, label: v }))}
                  onChange={(v) => replace(updateSection(spec, page.id, selected.id, { variant: v }))}
                />
                <Toggle
                  label="Visible"
                  value={selected.visible}
                  onChange={(v) => replace(updateSection(spec, page.id, selected.id, { visible: v }))}
                />
                <Toggle
                  label="Hide on mobile"
                  value={Boolean(selected.hideOnMobile)}
                  onChange={(v) => replace(updateSection(spec, page.id, selected.id, { hideOnMobile: v }))}
                />
                <div className="divider" />
                <Select
                  label="Add section after"
                  value=""
                  options={[
                    { value: "", label: "Choose…" },
                    ...(Object.keys(SECTION_LIBRARY) as SectionType[]).map((type) => ({
                      value: type,
                      label: SECTION_LIBRARY[type].label,
                    })),
                  ]}
                  onChange={(value) => {
                    if (!value) return;
                    const index = page.sections.findIndex((s) => s.id === selected.id);
                    const base = SECTION_LIBRARY[value as SectionType];
                    const next = {
                      id: `sec_${Math.random().toString(36).slice(2, 9)}`,
                      type: value as SectionType,
                      visible: true,
                      variant: base.variants[0],
                      heading: base.label,
                      body: base.description,
                    };
                    const sections = [...page.sections];
                    sections.splice(index + 1, 0, next);
                    replace({ ...spec, pages: spec.pages.map((p) => (p.id === page.id ? { ...p, sections } : p)) });
                    toast(`${base.label} added`);
                  }}
                />
                <button
                  type="button"
                  className="btn sm ghost wide"
                  style={{ marginTop: 8 }}
                  onClick={() => setLab("pages")}
                >
                  Open structure
                </button>
              </>
            ) : (
              <>
                <div className="group-title">
                  <span>Specification</span>
                  <span>v{spec.version}</span>
                </div>
                <p className="control-hint" style={{ marginBottom: 10 }}>
                  Click a section on the canvas to edit it here. Everything below is the current state of the one
                  file the preview renders.
                </p>
                <div className="metric">
                  <div>
                    <b>{spec.pages.length}</b>
                    <span>Pages</span>
                  </div>
                  <div>
                    <b>{spec.pages.reduce((n, p) => n + p.sections.filter((s) => s.visible).length, 0)}</b>
                    <span>Sections</span>
                  </div>
                  <div>
                    <b>{summary.issues}</b>
                    <span>Issues</span>
                  </div>
                </div>
                <div className="check-row">
                  <span className="check-dot info" />
                  <span>
                    <strong>Theme</strong>
                    <p>{spec.theme.name}</p>
                  </span>
                </div>
                <div className="check-row">
                  <span className="check-dot info" />
                  <span>
                    <strong>Type</strong>
                    <p>
                      {spec.typography.heading} / {spec.typography.body}
                    </p>
                  </span>
                </div>
                <div className="check-row">
                  <span className="check-dot info" />
                  <span>
                    <strong>Shape</strong>
                    <p>
                      button {spec.shape.button}px · card {spec.shape.card}px · input {spec.shape.input}px
                    </p>
                  </span>
                </div>
                <div className="check-row">
                  <span className="check-dot info" />
                  <span>
                    <strong>Motion</strong>
                    <p>
                      {spec.motion.style} · {spec.motion.scope} · {spec.motion.duration}ms
                    </p>
                  </span>
                </div>

                <div className="divider" />
                <div className="group-title">
                  <span>Version history</span>
                  <span>
                    {past.length} {past.length === 1 ? "state" : "states"}
                  </span>
                </div>
                {past.length === 0 ? (
                  <div className="control-hint">No earlier states in this session.</div>
                ) : (
                  past
                    .slice(-5)
                    .reverse()
                    .map((snapshot, index) => (
                      <button
                        key={`${snapshot.version}-${index}`}
                        type="button"
                        className="list-row"
                        style={{ width: "100%", cursor: "pointer", textAlign: "left" }}
                        onClick={() => replace(snapshot)}
                      >
                        <span className="row-name">{snapshot.theme.name}</span>
                        <span className="row-tag">v{snapshot.version}</span>
                      </button>
                    ))
                )}
              </>
            )}
          </div>
        </aside>
      </div>

      {handoffOpen ? (
        <HandoffModal spec={spec} status={status} toast={toast} onClose={() => setHandoffOpen(false)} />
      ) : null}
      {newOpen ? (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="New project" onClick={() => setNewOpen(false)}>
          <div className="modal" style={{ width: newTab === "import" ? "min(760px, 100%)" : "min(520px, 100%)" }} onClick={(event) => event.stopPropagation()}>
            <div className="modal-head">
              <div>
                <h2>Create a new project</h2>
                <p>Every project keeps its own specification. They are saved in this browser.</p>
              </div>
              <button type="button" className="icon-btn" onClick={() => setNewOpen(false)} aria-label="Close">
                <Icon name="close" size={15} />
              </button>
            </div>
            <div className="modal-body">
              <div className="seg" role="tablist" aria-label="How to start" style={{ marginBottom: 12 }}>
                <button type="button" role="tab" aria-selected={newTab === "blank"} aria-pressed={newTab === "blank"} onClick={() => setNewTab("blank")}>
                  Blank project
                </button>
                <button type="button" role="tab" aria-selected={newTab === "import"} aria-pressed={newTab === "import"} onClick={() => setNewTab("import")}>
                  Import a website
                </button>
              </div>
              {newTab === "blank" ? (
                <>
              <label className="field">
                <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Project name
                </span>
                <input
                  value={newName}
                  autoFocus
                  placeholder="For example: Northline Studio"
                  onChange={(event) => setNewName(event.target.value)}
                />
              </label>
              <label className="field">
                <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "var(--mono)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Website category
                </span>
                <select value={newCategory} onChange={(event) => setNewCategory(event.target.value as Spec["brief"]["category"])}>
                  {CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="control-hint">
                The project starts with a plain page structure and the current defaults. You choose the theme,
                colour, type, surfaces and structure next.
              </p>
                </>
              ) : (
                <>
                  <p className="control-hint" style={{ marginBottom: 10 }}>
                    Import an existing page as editable values. Sections, text, fonts, sizes, colours, spacing and
                    shapes all open in the side panels afterwards. Scripts are removed and never run.
                  </p>
                  <ImportSite base={BASE_SPEC} onImported={importProject} onCancel={() => setNewTab("blank")} />
                </>
              )}
            </div>
            {newTab === "blank" ? (
            <div className="modal-foot">
              <button type="button" className="btn" onClick={startProject}>
                Create project
              </button>
              <button type="button" className="btn ghost" onClick={() => setNewOpen(false)}>
                Cancel
              </button>
            </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {toastMessage ? <div className="toast">{toastMessage}</div> : null}
    </div>
  );
}
