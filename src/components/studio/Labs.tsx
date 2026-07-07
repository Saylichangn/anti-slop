"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  ColorField,
  Empty,
  Field,
  Group,
  IconAction,
  NumberField,
  Row,
  Segmented,
  Select,
  Slider,
  Toggle,
} from "./Controls";
import { contrastRatio, hexToHsl, hslToHex, readableOn, shades } from "@/lib/design-system/color";
import { CATEGORIES, PAGE_TEMPLATES, SECTION_LIBRARY } from "@/lib/design-system/defaults";
import { PALETTES, PALETTE_GROUPS } from "@/lib/design-system/palettes";
import { FONTS, FONT_CATEGORIES, FONT_COUNT, ensureFonts, fontStack, type FontCategory } from "@/lib/design-system/fonts";
import {
  PATTERNS,
  PATTERN_COMBINATIONS,
  SURFACE_BLENDS,
  TEXTURES,
  TEXTURE_COMBINATIONS,
  patternBackground,
  surfaceColor,
  textureBackground,
} from "@/lib/design-system/surfaces";
import { INTERFACE_COMBINATIONS, INTERFACE_RECIPES } from "@/lib/design-system/interfaces";
import { THEMES, THEME_CATEGORIES, applyTheme } from "@/lib/design-system/theme-helpers";
import {
  addPage,
  addSection,
  createShape,
  addShape,
  duplicatePage,
  duplicateSection,
  moveSection,
  removePage,
  removeSection,
  removeShape,
  updatePage,
  updateSection,
  updateShape,
} from "@/lib/design-system/spec";
import { specToCssVars } from "@/lib/design-system/tokens";
import { downloadFile } from "@/lib/design-system/storage";
import type { Asset, DeepPartial, DrawnShape, SectionType, ShapeCorners, ShapeKind, Spec } from "@/lib/design-system/types";

export type LabProps = {
  spec: Spec;
  update: (patch: DeepPartial<Spec>) => void;
  replace: (spec: Spec) => void;
  pageId: string;
  setPageId: (id: string) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  selectedShapeId: string | null;
  onSelectShape: (id: string | null) => void;
  toast: (message: string) => void;
  openLab: (lab: string) => void;
};

const COLOR_FIELDS: { key: keyof Spec["colors"]; label: string }[] = [
  { key: "background", label: "Background" },
  { key: "surface", label: "Surface" },
  { key: "card", label: "Card" },
  { key: "foreground", label: "Primary text" },
  { key: "muted", label: "Secondary text" },
  { key: "border", label: "Border" },
  { key: "primary", label: "Primary" },
  { key: "secondary", label: "Secondary" },
  { key: "accent", label: "Accent" },
  { key: "link", label: "Link" },
  { key: "hover", label: "Hover" },
  { key: "success", label: "Success" },
  { key: "warning", label: "Warning" },
  { key: "danger", label: "Error" },
  { key: "focus", label: "Focus" },
  { key: "disabled", label: "Disabled" },
];

function themeSwatchColors(themeId: string, spec: Spec): string[] {
  const theme = THEMES.find((t) => t.id === themeId);
  const colors = (theme?.apply.colors ?? {}) as Partial<Spec["colors"]>;
  return [
    colors.background ?? spec.colors.background,
    colors.primary ?? spec.colors.primary,
    colors.accent ?? spec.colors.accent,
    colors.foreground ?? spec.colors.foreground,
  ];
}

/* ---------------- Brief ---------------- */

const RECOMMEND: Record<string, string> = {
  portfolio: "editorial-luxury",
  saas: "signal-night",
  ecommerce: "editorial",
  agency: "brutalism",
  business: "corporate",
  blog: "editorial",
  landing: "signal-night",
  dashboard: "data-saas",
  documentation: "data-saas",
  personal: "minimalism",
  education: "playful",
  community: "organic",
  entertainment: "maximalism",
  other: "minimalism",
};

export function BriefLab({ spec, update, replace, toast, openLab }: LabProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function importSpec(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.pages || !parsed.colors) throw new Error("Not a specification");
        replace({ ...spec, ...parsed });
        toast("Specification imported");
      } catch {
        toast("That file is not a specification");
      }
    };
    reader.readAsText(file);
  }

  const recommended = THEMES.find((t) => t.id === RECOMMEND[spec.brief.category]);

  return (
    <>
      <Group title="Project">
        <Field label="Project name">
          <input
            value={spec.brief.name}
            onChange={(e) => {
              const name = e.target.value;
              update({ brief: { name }, branding: { name } });
            }}
          />
        </Field>
        <Field label="Website category">
          <select
            value={spec.brief.category}
            onChange={(e) => update({ brief: { category: e.target.value as Spec["brief"]["category"] } })}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Purpose">
          <input
            value={spec.brief.purpose}
            placeholder="What this site must achieve"
            onChange={(e) => update({ brief: { purpose: e.target.value } })}
          />
        </Field>
        <Field label="Audience">
          <input
            value={spec.brief.audience}
            placeholder="Who it is for"
            onChange={(e) => update({ brief: { audience: e.target.value } })}
          />
        </Field>
        <Field label="Direction in your words">
          <textarea
            value={spec.brief.description}
            placeholder="Calm, technical, dark canvas, one accent."
            onChange={(e) => update({ brief: { description: e.target.value } })}
          />
        </Field>
      </Group>

      <Group title="Freedom">
        <Toggle
          label="Creative freedom for the agent"
          value={spec.brief.creativeFreedom}
          onChange={(v) => update({ brief: { creativeFreedom: v } })}
          hint="Off by default. On means composition and copy may vary, tokens may not."
        />
        <p className="control-hint">
          {spec.brief.creativeFreedom
            ? "The agent may compose freely, but the tokens stay binding."
            : "The agent must follow every token exactly."}
        </p>
        <Segmented
          label="Mode"
          value={spec.brief.mode}
          options={[
            { value: "quick", label: "Quick" },
            { value: "advanced", label: "Advanced" },
            { value: "professional", label: "Pro" },
          ]}
          onChange={(v) => update({ brief: { mode: v as Spec["brief"]["mode"] } })}
        />
      </Group>

      <Group title="Import">
        <p className="control-hint">
          Reading a live URL needs a server-side fetch and a parser. That integration is not connected, so paste
          your content into the brief instead — nothing is invented for you.
        </p>
        <Field label="Reference URL (saved with the brief)">
          <input
            value={spec.brief.referenceUrl}
            placeholder="https://"
            onChange={(e) => update({ brief: { referenceUrl: e.target.value } })}
          />
        </Field>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" className="btn sm ghost" onClick={() => fileRef.current?.click()}>
            Import specification
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importSpec(file);
              e.target.value = "";
            }}
          />
        </div>
        <div className="divider" />
        <p className="control-hint">
          {recommended
            ? `For a ${spec.brief.category} site, the studio suggests ${recommended.name}.`
            : "Choose a category to get a starting suggestion."}
        </p>
        {recommended ? (
          <button
            type="button"
            className="btn sm ghost wide"
            onClick={() => {
              replace(applyTheme(spec, recommended));
              toast(`Applied ${recommended.name}`);
              openLab("theme");
            }}
          >
            Apply {recommended.name}
          </button>
        ) : null}
      </Group>

      <Group title="Structure shortcuts">
        <div style={{ display: "flex", gap: 6 }}>
          <button type="button" className="btn sm ghost" onClick={() => openLab("pages")}>
            Pages
          </button>
          <button type="button" className="btn sm ghost" onClick={() => openLab("handoff")}>
            Handoff
          </button>
        </div>
      </Group>
    </>
  );
}

/* ---------------- Theme ---------------- */

export function ThemeLab({ spec, replace, update, toast }: LabProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = THEMES.filter((theme) => {
    const matchesCategory = category === "all" || theme.category === category;
    const haystack = `${theme.name} ${theme.category} ${theme.description} ${theme.tags.join(" ")}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  });

  return (
    <>
      <div className="panel-search" style={{ margin: "-12px -14px 12px", padding: "8px 10px" }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search themes"
          aria-label="Search themes"
        />
      </div>

      <Select
        label="Category"
        value={category}
        onChange={setCategory}
        options={[{ value: "all", label: `All ${THEMES.length}` }, ...THEME_CATEGORIES.map((c) => ({ value: c, label: c }))]}
      />

      <div className="group">
        <div className="theme-grid">
          {filtered.map((theme) => {
            const swatch = themeSwatchColors(theme.id, spec);
            const active = spec.theme.id === theme.id;
            return (
              <button
                type="button"
                key={theme.id}
                className="theme-card"
                aria-pressed={active}
                title={theme.description}
                onClick={() => {
                  replace(applyTheme(spec, theme));
                  toast(`Applied ${theme.name}`);
                }}
              >
                <span className="theme-swatch" style={{ background: swatch[0] }}>
                  <span style={{ background: swatch[0] }} />
                  <span style={{ background: swatch[1] }} />
                  <span style={{ background: swatch[2] }} />
                  <span style={{ background: swatch[3] }} />
                </span>
                <span className="theme-meta">
                  <strong>{theme.name}</strong>
                  <span>{theme.category}</span>
                </span>
              </button>
            );
          })}
        </div>
        {filtered.length === 0 ? <Empty title="No theme matches">Try a different word or category.</Empty> : null}
      </div>

      <Group title="Current direction">
        <Row label="Theme">
          <span className="control-value">{spec.theme.name}</span>
        </Row>
        <p className="control-hint">{THEMES.find((t) => t.id === spec.theme.id)?.description ?? "Custom mix of settings."}</p>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => {
              const theme = THEMES.find((t) => t.id === spec.theme.id);
              if (!theme) return toast("This direction is a custom mix.");
              downloadFile(`${theme.id}.theme.json`, JSON.stringify(theme, null, 2), "application/json");
              toast("Theme exported");
            }}
          >
            Export theme
          </button>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => {
              downloadFile("design-spec.json", JSON.stringify(spec, null, 2), "application/json");
              toast("Specification downloaded");
            }}
          >
            Export spec
          </button>
        </div>
        <p className="control-hint" style={{ marginTop: 8 }}>
          A theme sets colour, type, shape and motion. Every one of those stays editable in its own laboratory,
          so a theme never locks the page into a template.
        </p>
        <button
          type="button"
          className="btn sm ghost wide"
          style={{ marginTop: 8 }}
          onClick={() => {
            update({ theme: { id: "custom", name: "Custom mix", tags: ["custom"] } });
            toast("Marked as a custom mix");
          }}
        >
          Mark as custom mix
        </button>
      </Group>
    </>
  );
}

/* ---------------- Color ---------------- */

async function extractPalette(file: File): Promise<string[]> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const size = 64;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(bitmap, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 200) continue;
    const key = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
    const found = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    buckets.set(key, { count: found.count + 1, r: found.r + r, g: found.g + g, b: found.b + b });
  }
  const sorted = [...buckets.values()].sort((a, b) => b.count - a.count).slice(0, 12);
  return sorted.slice(0, 6).map((bucket) => {
    const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
    return `#${hex(bucket.r / bucket.count)}${hex(bucket.g / bucket.count)}${hex(bucket.b / bucket.count)}`.toUpperCase();
  });
}

export function ColorLab({ spec, update, toast }: LabProps) {
  const [extracted, setExtracted] = useState<string[]>([]);
  const [paletteGroup, setPaletteGroup] = useState<"All" | (typeof PALETTE_GROUPS)[number]>("All");
  const fileRef = useRef<HTMLInputElement>(null);
  const primaryShades = shades(spec.colors.primary);
  const bodyContrast = contrastRatio(spec.colors.foreground, spec.colors.background);

  return (
    <>
      <Group title={`Palette library · ${PALETTES.length}`}>
        <div className="seg" role="group" aria-label="Palette group" style={{ flexWrap: "wrap", marginBottom: 8 }}>
          <button type="button" aria-pressed={paletteGroup === "All"} onClick={() => setPaletteGroup("All")}>
            All {PALETTES.length}
          </button>
          {PALETTE_GROUPS.map((group) => (
            <button key={group} type="button" aria-pressed={paletteGroup === group} onClick={() => setPaletteGroup(group)}>
              {group}
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, maxHeight: 300, overflowY: "auto", paddingRight: 2 }}>
          {PALETTES.filter((palette) => paletteGroup === "All" || palette.group === paletteGroup).map((palette) => (
            <button
              key={palette.id}
              type="button"
              className="theme-card"
              title={`${palette.name} · ${palette.group}`}
              onClick={() => {
                update({ colors: palette.colors });
                toast(`Applied ${palette.name}`);
              }}
            >
              <span className="theme-swatch" style={{ height: 26, background: palette.colors.background }}>
                <span style={{ background: palette.colors.background }} />
                <span style={{ background: palette.colors.primary }} />
                <span style={{ background: palette.colors.accent }} />
                <span style={{ background: palette.colors.foreground }} />
              </span>
              <span className="theme-meta" style={{ padding: "5px 7px 7px" }}>
                <strong style={{ fontSize: 10.5 }}>{palette.name}</strong>
                <span>{palette.group}</span>
              </span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Colour mode">
        <Segmented
          value={spec.colorMode}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onChange={(value) => {
            const mode = value as Spec["colorMode"];
            const nextBg = mode === "light" ? "#FAFAF8" : "#0A0B10";
            const nextFg = readableOn(nextBg);
            update({ colorMode: mode, colors: { background: nextBg, foreground: nextFg } });
          }}
        />
        <p className="control-hint">Switching mode sets the canvas and text, then keeps every other token as it is.</p>
      </Group>

      <Group title="Tokens">
        {COLOR_FIELDS.map((field) => (
          <ColorField
            key={field.key}
            label={field.label}
            value={spec.colors[field.key]}
            onChange={(value) => update({ colors: { [field.key]: value } as DeepPartial<Spec["colors"]> })}
          />
        ))}
      </Group>

      <Group title="Contrast">
        <Row label="Body text">
          <span className="control-value" style={{ color: bodyContrast >= 4.5 ? "var(--ok)" : "var(--bad)" }}>
            {bodyContrast}:1
          </span>
        </Row>
        <Row label="Secondary">
          <span
            className="control-value"
            style={{ color: contrastRatio(spec.colors.muted, spec.colors.background) >= 4.5 ? "var(--ok)" : "var(--bad)" }}
          >
            {contrastRatio(spec.colors.muted, spec.colors.background)}:1
          </span>
        </Row>
        <Row label="Link">
          <span
            className="control-value"
            style={{ color: contrastRatio(spec.colors.link, spec.colors.background) >= 4.5 ? "var(--ok)" : "var(--bad)" }}
          >
            {contrastRatio(spec.colors.link, spec.colors.background)}:1
          </span>
        </Row>
        <button type="button" className="btn sm ghost wide" onClick={() => toast("Open Checks → Accessibility for the full report")}>
          Full check
        </button>
      </Group>

      <Group title="Shades of primary">
        <div style={{ display: "flex", gap: 4 }}>
          {primaryShades.map((shade) => (
            <button
              key={shade}
              type="button"
              title={`Set primary to ${shade}`}
              onClick={() => update({ colors: { primary: shade } })}
              style={{
                flex: 1,
                height: 26,
                border: "1px solid var(--line)",
                borderRadius: 3,
                background: shade,
                cursor: "pointer",
              }}
            />
          ))}
        </div>
        <div className="control-hint" style={{ marginTop: 6 }}>
          <span className="mono">HSL {hexToHsl(spec.colors.primary).h}° {hexToHsl(spec.colors.primary).s}% {hexToHsl(spec.colors.primary).l}%</span>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => {
              const hsl = hexToHsl(spec.colors.primary);
              update({ colors: { primary: hslToHex({ ...hsl, l: Math.min(92, hsl.l + 14) }) } });
            }}
          >
            Lighter
          </button>
          <button
            type="button"
            className="btn sm ghost"
            onClick={() => {
              const hsl = hexToHsl(spec.colors.primary);
              update({ colors: { primary: hslToHex({ ...hsl, l: Math.max(8, hsl.l - 14) }) } });
            }}
          >
            Darker
          </button>
        </div>
      </Group>

      <Group title="Extract from an image">
        <button type="button" className="btn sm ghost wide" onClick={() => fileRef.current?.click()}>
          Choose image
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              const colors = await extractPalette(file);
              setExtracted(colors);
              if (colors.length === 0) toast("Could not read colours from that image");
            } catch {
              toast("Could not read that image");
            }
          }}
        />
        {extracted.length > 0 ? (
          <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
            {extracted.map((color) => (
              <button
                key={color}
                type="button"
                title={`Use ${color} as primary`}
                onClick={() => update({ colors: { primary: color } })}
                style={{ flex: 1, height: 30, background: color, border: "1px solid var(--line)", borderRadius: 3, cursor: "pointer" }}
              />
            ))}
          </div>
        ) : (
          <p className="control-hint" style={{ marginTop: 6 }}>
            Colours are sampled from the file in your browser. Nothing is uploaded.
          </p>
        )}
      </Group>

      <p className="control-hint">
        Every colour above is a token. The checker measures the same values, so a change here is measured here.
      </p>
    </>
  );
}

/* ---------------- Typography ---------------- */

const fontOptions = (category?: FontCategory) =>
  FONTS.filter((font) => !category || font.category === category).map((font) => ({ value: font.name, label: font.name }));

export function TypeLab({ spec, update }: LabProps) {
  const specimens = [spec.typography.display, spec.typography.heading, spec.typography.body, spec.typography.mono];
  const unique = Array.from(new Set(specimens));
  const [fontQuery, setFontQuery] = useState("");
  const [fontCat, setFontCat] = useState<FontCategory | "all">("all");
  const [fontTarget, setFontTarget] = useState<"display" | "heading" | "body" | "mono">("heading");
  const [showAll, setShowAll] = useState(false);

  const fontList = useMemo(() => {
    const query = fontQuery.trim().toLowerCase();
    return FONTS.filter(
      (font) =>
        (fontCat === "all" || font.category === fontCat) &&
        `${font.name} ${font.category}`.toLowerCase().includes(query),
    ).slice(0, showAll ? FONT_COUNT : 24);
  }, [fontCat, fontQuery, showAll]);

  useEffect(() => {
    ensureFonts(fontList.map((font) => font.name));
  }, [fontList]);

  return (
    <>
      <Group title="Families">
        <Select label="Display" value={spec.typography.display} options={fontOptions()} onChange={(v) => update({ typography: { display: v } })} width={132} />
        <Select label="Headings" value={spec.typography.heading} options={fontOptions()} onChange={(v) => update({ typography: { heading: v } })} width={132} />
        <Select label="Body" value={spec.typography.body} options={fontOptions()} onChange={(v) => update({ typography: { body: v } })} width={132} />
        <Select label="Mono" value={spec.typography.mono} options={fontOptions("mono")} onChange={(v) => update({ typography: { mono: v } })} width={132} />
        {unique.length > 3 ? (
          <p className="control-hint" style={{ color: "var(--warn)" }}>
            {unique.length} families in use. Two is usually enough.
          </p>
        ) : null}
      </Group>

      <Group title={`Typeface library · ${FONT_COUNT}`}>
        <input
          className="ctl"
          value={fontQuery}
          placeholder={`Search ${FONT_COUNT} typefaces`}
          aria-label="Search typefaces"
          onChange={(e) => setFontQuery(e.target.value)}
          style={{ width: "100%", marginBottom: 6 }}
        />
        <div className="seg" role="group" aria-label="Typeface category" style={{ flexWrap: "wrap", marginBottom: 6 }}>
          <button type="button" aria-pressed={fontCat === "all"} onClick={() => setFontCat("all")}>
            All {FONT_COUNT}
          </button>
          {FONT_CATEGORIES.map((category) => (
            <button key={category.value} type="button" aria-pressed={fontCat === category.value} onClick={() => setFontCat(category.value)}>
              {category.label.split(" ")[0]}
            </button>
          ))}
        </div>
        <Segmented
          label="Apply to"
          value={fontTarget}
          options={[
            { value: "display", label: "Display" },
            { value: "heading", label: "Head" },
            { value: "body", label: "Body" },
            { value: "mono", label: "Mono" },
          ]}
          onChange={(value) => setFontTarget(value as typeof fontTarget)}
        />
        <div style={{ border: "1px solid var(--line)", borderRadius: 4, maxHeight: 280, overflowY: "auto", padding: 3 }}>
          {fontList.length === 0 ? <Empty title="No typeface matches" /> : null}
          {fontList.map((font) => (
            <button
              key={font.name}
              type="button"
              title={`Set ${fontTarget} to ${font.name}`}
              onClick={() => {
                ensureFonts([font.name]);
                update({ typography: { [fontTarget]: font.name } as DeepPartial<Spec["typography"]> });
              }}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                background: spec.typography[fontTarget] === font.name ? "rgba(59,98,255,0.14)" : "transparent",
                border: 0,
                borderRadius: 3,
                color: "var(--text)",
                padding: "5px 6px",
                cursor: "pointer",
              }}
            >
              <span style={{ fontFamily: fontStack(font.name), fontSize: 17, display: "block", lineHeight: 1.25 }}>{font.name}</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: 9, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                {font.category}
                {font.note ? ` · ${font.note}` : ""}
              </span>
            </button>
          ))}
        </div>
        {!showAll && FONTS.filter((font) => fontCat === "all" || font.category === fontCat).length > fontList.length ? (
          <button type="button" className="btn sm ghost wide" style={{ marginTop: 6 }} onClick={() => setShowAll(true)}>
            Show all {FONT_COUNT} typefaces
          </button>
        ) : null}
      </Group>

      <Group title="Specimen">
        <div
          style={{
            border: "1px solid var(--line)",
            borderRadius: 6,
            padding: 12,
            background: "#0a0d14",
            fontFamily: fontStack(spec.typography.display),
            letterSpacing: `${spec.typography.tracking}em`,
            lineHeight: 1.1,
          }}
        >
          <div style={{ fontSize: 21, fontWeight: spec.typography.headingWeight, color: "#fff" }}>
            {spec.brief.name || "Heading"}
          </div>
          <div
            style={{
              fontFamily: fontStack(spec.typography.body),
              fontSize: 11.5,
              marginTop: 8,
              color: "#a3adbd",
              lineHeight: spec.typography.lineHeight,
            }}
          >
            The quick brown fox jumps over the lazy dog. 0123456789 — set in {spec.typography.body}.
          </div>
        </div>
      </Group>

      <Group title="Scale">
        <Slider label="Ratio" value={spec.typography.scale} min={1.1} max={1.6} step={0.01} onChange={(v) => update({ typography: { scale: v } })} />
        <Slider label="Body size" value={spec.typography.bodySize} min={13} max={20} suffix="px" onChange={(v) => update({ typography: { bodySize: v } })} />
        <Slider label="Line height" value={spec.typography.lineHeight} min={1.2} max={2} step={0.05} onChange={(v) => update({ typography: { lineHeight: v } })} />
        <Slider label="Tracking" value={spec.typography.tracking} min={-0.06} max={0.08} step={0.005} suffix="em" onChange={(v) => update({ typography: { tracking: v } })} />
        <Slider label="Measure" value={spec.typography.textWidth} min={38} max={92} suffix="ch" onChange={(v) => update({ typography: { textWidth: v } })} />
      </Group>

      <Group title="Weights">
        <Select
          label="Heading"
          value={String(spec.typography.headingWeight)}
          options={[300, 400, 500, 600, 700, 800].map((w) => ({ value: String(w), label: String(w) }))}
          onChange={(v) => update({ typography: { headingWeight: Number(v) } })}
        />
        <Select
          label="Body"
          value={String(spec.typography.bodyWeight)}
          options={[300, 400, 500, 600].map((w) => ({ value: String(w), label: String(w) }))}
          onChange={(v) => update({ typography: { bodyWeight: Number(v) } })}
        />
        <Toggle label="Uppercase eyebrows" value={spec.typography.uppercaseEyebrow} onChange={(v) => update({ typography: { uppercaseEyebrow: v } })} />
        <Toggle label="Fluid type" value={spec.typography.fluid} onChange={(v) => update({ typography: { fluid: v } })} />
        <Select
          label="Transform"
          value={spec.typography.textTransform}
          options={[
            { value: "none", label: "None" },
            { value: "uppercase", label: "Uppercase" },
            { value: "capitalize", label: "Capitalize" },
          ]}
          onChange={(v) => update({ typography: { textTransform: v as Spec["typography"]["textTransform"] } })}
        />
      </Group>

      <Group title="Pairing">
        <p className="control-hint">Loading fonts from Google Fonts. Uploaded files need a licence you hold.</p>
        <button
          type="button"
          className="btn sm ghost wide"
          onClick={() => {
            update({ typography: { display: "Fraunces", heading: "Fraunces", body: "Inter" } });
          }}
        >
          Set an editorial pairing
        </button>
      </Group>
    </>
  );
}

/* ---------------- Images ---------------- */

function patternAsset(spec: Spec, kind: 0 | 1 | 2): string {
  const vars = specToCssVars(spec);
  const fg = vars["--fg"];
  const primary = vars["--primary"];
  const bg = vars["--bg"];
  const bodies = [
    `<pattern id="p" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="${fg}" stroke-opacity="0.18" stroke-width="1"/></pattern>`,
    `<pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="${primary}" fill-opacity="0.6"/></pattern>`,
    `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40 Q20 0 40 40" fill="none" stroke="${primary}" stroke-opacity="0.45" stroke-width="1.2"/></pattern>`,
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><defs>${bodies[kind]}</defs><rect width="480" height="320" fill="${bg}"/><rect width="480" height="320" fill="url(#p)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function ImageLab({ spec, update, toast }: LabProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  function addFiles(files: FileList) {
    for (const file of Array.from(files).slice(0, 6)) {
      if (!file.type.startsWith("image/")) {
        toast(`${file.name} is not an image`);
        continue;
      }
      if (file.size > 2_500_000) {
        toast(`${file.name} is larger than 2.5 MB`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const asset: Asset = {
          id: `asset_${Math.random().toString(36).slice(2, 9)}`,
          name: file.name,
          dataUrl: String(reader.result),
          alt: "",
          source: "uploaded",
          assignTo: "hero",
          treatment: { fit: "cover", opacity: 1, grayscale: false, blur: 0, radius: 0 },
        };
        update({ assets: [...spec.assets, asset] });
      };
      reader.readAsDataURL(file);
    }
  }

  function patchAsset(id: string, patch: Partial<Asset>) {
    update({ assets: spec.assets.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
  }

  return (
    <>
      <Group title="Upload">
        <button type="button" className="btn sm ghost wide" onClick={() => fileRef.current?.click()}>
          Add images
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <p className="control-hint" style={{ marginTop: 6 }}>
          Files stay in this browser as data URLs. Maximum 2.5 MB each. You must hold the licence for any image
          you add; the studio never invents a licence.
        </p>
      </Group>

      <Group title="Assigned images">
        {spec.assets.length === 0 ? (
          <Empty title="No images yet">Upload one, or use a generated pattern below.</Empty>
        ) : (
          <div className="asset-grid">
            {spec.assets.map((asset) => (
              <div className="asset-tile" key={asset.id}>
                <img src={asset.dataUrl} alt={asset.alt || asset.name} />
                <div className="meta">
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 4, alignItems: "center" }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{asset.name}</span>
                    <IconAction
                      name="trash"
                      label="Remove image"
                      onClick={() => update({ assets: spec.assets.filter((a) => a.id !== asset.id) })}
                    />
                  </div>
                  <input
                    value={asset.alt}
                    placeholder="Alt text"
                    aria-label={`Alt text for ${asset.name}`}
                    onChange={(e) => patchAsset(asset.id, { alt: e.target.value })}
                  />
                  <select
                    value={asset.assignTo}
                    aria-label={`Assign ${asset.name}`}
                    onChange={(e) => patchAsset(asset.id, { assignTo: e.target.value })}
                  >
                    <option value="hero">Hero image</option>
                    <option value="background">Page background</option>
                    <option value="gallery">Gallery</option>
                    <option value="og">Link preview</option>
                    <option value="unassigned">Unassigned</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </Group>

      {spec.assets.length > 0 ? (
        <Group title="Treatment">
          {(() => {
            const asset = spec.assets[0];
            return (
              <>
                <p className="control-hint">Applied to {asset.name}. Select another image by assigning it first.</p>
                <Slider label="Opacity" value={Math.round(asset.treatment.opacity * 100)} min={10} max={100} suffix="%" onChange={(v) => patchAsset(asset.id, { treatment: { ...asset.treatment, opacity: v / 100 } })} />
                <Slider label="Blur" value={asset.treatment.blur} min={0} max={12} suffix="px" onChange={(v) => patchAsset(asset.id, { treatment: { ...asset.treatment, blur: v } })} />
                <Slider label="Radius" value={asset.treatment.radius} min={0} max={40} suffix="px" onChange={(v) => patchAsset(asset.id, { treatment: { ...asset.treatment, radius: v } })} />
                <Toggle label="Grayscale" value={asset.treatment.grayscale} onChange={(v) => patchAsset(asset.id, { treatment: { ...asset.treatment, grayscale: v } })} />
                <Select
                  label="Fit"
                  value={asset.treatment.fit}
                  options={[
                    { value: "cover", label: "Cover" },
                    { value: "contain", label: "Contain" },
                  ]}
                  onChange={(v) => patchAsset(asset.id, { treatment: { ...asset.treatment, fit: v as "cover" | "contain" } })}
                />
              </>
            );
          })()}
        </Group>
      ) : null}

      <Group title="Generated patterns">
        <div style={{ display: "flex", gap: 6 }}>
          {([0, 1, 2] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              className="theme-card"
              style={{ flex: 1, padding: 0 }}
              onClick={() => {
                update({
                  assets: [
                    ...spec.assets,
                    {
                      id: `asset_${Math.random().toString(36).slice(2, 9)}`,
                      name: `Pattern ${kind + 1}`,
                      dataUrl: patternAsset(spec, kind),
                      alt: `Decorative pattern in ${spec.colors.primary}`,
                      source: "generated-pattern",
                      assignTo: "background",
                      treatment: { fit: "cover", opacity: 0.5, grayscale: false, blur: 0, radius: 0 },
                    },
                  ],
                });
                toast("Pattern generated from your tokens");
              }}
            >
              <img src={patternAsset(spec, kind)} alt="" style={{ width: "100%", height: 44, objectFit: "cover" }} />
            </button>
          ))}
        </div>
        <p className="control-hint" style={{ marginTop: 6 }}>
          These are drawn from your own colours, so they cannot arrive from a stock library with the wrong licence.
        </p>
      </Group>

      <Group title="Stock search">
        <div className="banner">
          <Icon name="lock" size={13} />
          <span>
            Image search needs a stock provider key (for example Unsplash). It is not connected, so no search
            results are shown.
          </span>
        </div>
      </Group>
    </>
  );
}

/* ---------------- Icons ---------------- */

export function IconLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Library">
        <Select
          label="Family"
          value={spec.icons.library}
          options={["Lucide", "Phosphor", "Tabler", "Material Symbols", "Font Awesome", "Custom SVG"].map((v) => ({ value: v, label: v }))}
          onChange={(v) => update({ icons: { library: v } })}
          width={140}
        />
        <Select
          label="Style"
          value={spec.icons.style}
          options={[
            { value: "outline", label: "Outline" },
            { value: "filled", label: "Filled" },
            { value: "duotone", label: "Duotone" },
            { value: "rounded", label: "Rounded" },
            { value: "sharp", label: "Sharp" },
          ]}
          onChange={(v) => update({ icons: { style: v as Spec["icons"]["style"] } })}
          width={140}
        />
        <Slider label="Stroke" value={spec.icons.stroke} min={0.5} max={3} step={0.25} suffix="px" onChange={(v) => update({ icons: { stroke: v } })} />
        <Slider label="Size" value={spec.icons.size} min={12} max={32} suffix="px" onChange={(v) => update({ icons: { size: v } })} />
        <Toggle label="Mix libraries" value={spec.icons.mixLibraries} onChange={(v) => update({ icons: { mixLibraries: v } })} hint="Off keeps one family across the site." />
      </Group>

      <Group title="Preview">
        <div style={{ display: "flex", gap: 10, padding: 12, border: "1px solid var(--line)", borderRadius: 6, background: "#0a0d14" }}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                width: spec.icons.size + 12,
                height: spec.icons.size + 12,
                display: "grid",
                placeItems: "center",
                border: `1px solid ${spec.colors.primary}`,
                borderRadius: spec.shape.input,
                color: spec.colors.primary,
                background: spec.icons.style === "filled" ? `${spec.colors.primary}22` : "transparent",
              }}
            >
              <svg width={spec.icons.size} height={spec.icons.size} viewBox="0 0 16 16" fill={spec.icons.style === "filled" ? "currentColor" : "none"} stroke="currentColor" strokeWidth={spec.icons.stroke} strokeLinecap={spec.icons.style === "rounded" ? "round" : "butt"}>
                {i === 0 ? <circle cx="8" cy="8" r="5" /> : null}
                {i === 1 ? <rect x="3" y="3" width="10" height="10" rx={spec.icons.style === "rounded" ? 3 : 0.5} /> : null}
                {i === 2 ? <path d="M8 2.6 13.4 13H2.6Z" /> : null}
                {i === 3 ? <path d="M2.6 12.4 6.4 4.6l3.2 6 2.2-3.2 1.6 5" /> : null}
              </svg>
            </span>
          ))}
        </div>
        <p className="control-hint" style={{ marginTop: 6 }}>
          The preview uses the same stroke and corner rules the export will state.
        </p>
      </Group>
    </>
  );
}

/* ---------------- Layout ---------------- */

export function LayoutLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Grid">
        <Select
          label="System"
          value={spec.layout.grid}
          options={[
            { value: "single", label: "Single column" },
            { value: "two-column", label: "Two column" },
            { value: "twelve-column", label: "12 column" },
            { value: "asymmetric", label: "Asymmetric" },
            { value: "bento", label: "Bento" },
            { value: "editorial", label: "Editorial" },
            { value: "masonry", label: "Masonry" },
            { value: "split", label: "Split screen" },
            { value: "sidebar", label: "Sidebar" },
          ]}
          onChange={(v) => update({ layout: { grid: v as Spec["layout"]["grid"] } })}
          width={140}
        />
        <Slider label="Content width" value={spec.layout.maxWidth} min={880} max={1440} step={20} suffix="px" onChange={(v) => update({ layout: { maxWidth: v } })} />
        <Slider label="Gap" value={spec.layout.gap} min={8} max={64} suffix="px" onChange={(v) => update({ layout: { gap: v } })} />
        <Select
          label="Alignment"
          value={spec.layout.align}
          options={[
            { value: "left", label: "Left" },
            { value: "center", label: "Centre" },
          ]}
          onChange={(v) => update({ layout: { align: v as "left" | "center" } })}
        />
      </Group>

      <Group title="Navigation">
        <Select
          label="Behaviour"
          value={spec.layout.nav}
          options={[
            { value: "sticky", label: "Sticky" },
            { value: "fixed", label: "Fixed" },
            { value: "floating", label: "Floating" },
            { value: "sidebar", label: "Sidebar" },
            { value: "fullscreen", label: "Full screen" },
          ]}
          onChange={(v) => update({ layout: { nav: v as Spec["layout"]["nav"] } })}
          width={140}
        />
        <Field label="Nav items (comma separated)">
          <input
            value={spec.layout.navItems.join(", ")}
            onChange={(e) =>
              update({
                layout: { navItems: e.target.value.split(",").map((v) => v.trim()).filter(Boolean) },
              })
            }
          />
        </Field>
      </Group>
    </>
  );
}

/* ---------------- Spacing ---------------- */

export function SpacingLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Density">
        <Segmented
          value={spec.spacing.density}
          options={[
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
            { value: "spacious", label: "Spacious" },
          ]}
          onChange={(v) => {
            const density = v as Spec["spacing"]["density"];
            const presets = {
              compact: { section: 72, sectionMobile: 48, cardPadding: 18, gapScale: 0.85 },
              comfortable: { section: 112, sectionMobile: 64, cardPadding: 24, gapScale: 1 },
              spacious: { section: 152, sectionMobile: 84, cardPadding: 30, gapScale: 1.12 },
            } as const;
            update({ spacing: { density, ...presets[density] } });
          }}
        />
      </Group>
      <Group title="Rhythm">
        <Slider label="Section" value={spec.spacing.section} min={40} max={220} step={4} suffix="px" onChange={(v) => update({ spacing: { section: v } })} />
        <Slider label="Section mobile" value={spec.spacing.sectionMobile} min={24} max={120} step={4} suffix="px" onChange={(v) => update({ spacing: { sectionMobile: v } })} />
        <Slider label="Card padding" value={spec.spacing.cardPadding} min={10} max={44} step={2} suffix="px" onChange={(v) => update({ spacing: { cardPadding: v } })} />
        <Slider label="Button padding" value={spec.spacing.buttonPadding} min={4} max={26} suffix="px" onChange={(v) => update({ spacing: { buttonPadding: v } })} />
        <Slider label="Gap scale" value={spec.spacing.gapScale} min={0.5} max={1.8} step={0.05} suffix="×" onChange={(v) => update({ spacing: { gapScale: v } })} />
      </Group>
      <Group title="Scale">
        <div style={{ display: "flex", gap: 1, alignItems: "flex-end", height: 64 }}>
          {[4, 8, 12, 16, 24, 32, 48, 64].map((n) => (
            <div
              key={n}
              title={`${n}px`}
              style={{ flex: 1, height: Math.min(64, n * spec.spacing.gapScale), background: "rgba(127,155,255,0.5)", borderRadius: 2 }}
            />
          ))}
        </div>
        <p className="control-hint" style={{ marginTop: 8 }}>
          Values snap to a 4px scale. Off-scale values are reported by the checker.
        </p>
      </Group>
    </>
  );
}

/* ---------------- Shape ---------------- */

export function ShapeLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Radius per component">
        <Slider label="Buttons" value={spec.shape.button} min={0} max={40} onChange={(v) => update({ shape: { button: v } })} />
        <Slider label="Cards" value={spec.shape.card} min={0} max={40} onChange={(v) => update({ shape: { card: v } })} />
        <Slider label="Inputs" value={spec.shape.input} min={0} max={40} onChange={(v) => update({ shape: { input: v } })} />
        <Slider label="Images" value={spec.shape.image} min={0} max={48} onChange={(v) => update({ shape: { image: v } })} />
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button type="button" className="btn sm ghost" onClick={() => update({ shape: { button: 999, input: 999 } })}>
            Pill controls
          </button>
          <button type="button" className="btn sm ghost" onClick={() => update({ shape: { button: 0, card: 0, input: 0, image: 0 } })}>
            Sharp
          </button>
        </div>
      </Group>
      <Group title="Borders">
        <Select
          label="Style"
          value={spec.shape.border}
          options={[
            { value: "solid", label: "Solid" },
            { value: "dashed", label: "Dashed" },
            { value: "dotted", label: "Dotted" },
            { value: "none", label: "None" },
          ]}
          onChange={(v) => update({ shape: { border: v as Spec["shape"]["border"] } })}
        />
        <Slider label="Width" value={spec.shape.borderWidth} min={0} max={4} step={0.5} suffix="px" onChange={(v) => update({ shape: { borderWidth: v } })} />
      </Group>
      <Group title="Preview">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span
            style={{
              border: `${spec.shape.borderWidth}px ${spec.shape.border} ${spec.colors.border}`,
              borderRadius: spec.shape.card,
              background: spec.colors.card,
              width: 84,
              height: 52,
            }}
          />
          <span
            style={{
              background: spec.colors.primary,
              color: readableOn(spec.colors.primary),
              borderRadius: spec.shape.button,
              padding: "7px 14px",
              fontSize: 11,
            }}
          >
            Button
          </span>
          <span
            style={{
              border: `${spec.shape.borderWidth}px ${spec.shape.border} ${spec.colors.border}`,
              borderRadius: spec.shape.input,
              width: 74,
              height: 30,
              background: spec.colors.surface,
            }}
          />
        </div>
      </Group>
    </>
  );
}

/* ---------------- Components ---------------- */

export function ComponentLab({ spec, update, toast }: LabProps) {
  const states = ["Default", "Hover", "Focus", "Disabled"];
  return (
    <>
      <Group title="Variants">
        <Select
          label="Navigation"
          value={spec.components.nav}
          options={[
            { value: "minimal", label: "Minimal" },
            { value: "centered", label: "Centered" },
            { value: "split", label: "Split" },
            { value: "pill", label: "Pill" },
            { value: "bordered", label: "Bordered" },
          ]}
          onChange={(v) => update({ components: { nav: v as Spec["components"]["nav"] } })}
          width={130}
        />
        <Select
          label="Buttons"
          value={spec.components.button}
          options={[
            { value: "solid", label: "Solid" },
            { value: "outline", label: "Outline" },
            { value: "ghost", label: "Ghost" },
            { value: "editorial", label: "Editorial" },
          ]}
          onChange={(v) => update({ components: { button: v as Spec["components"]["button"] } })}
          width={130}
        />
        <Select
          label="Cards"
          value={spec.components.card}
          options={[
            { value: "flat", label: "Flat" },
            { value: "editorial", label: "Editorial" },
            { value: "bordered", label: "Bordered" },
            { value: "elevated", label: "Elevated" },
            { value: "glass", label: "Glass" },
          ]}
          onChange={(v) => update({ components: { card: v as Spec["components"]["card"] } })}
          width={130}
        />
        <Select
          label="Inputs"
          value={spec.components.input}
          options={[
            { value: "outline", label: "Outline" },
            { value: "filled", label: "Filled" },
            { value: "underline", label: "Underline" },
          ]}
          onChange={(v) => update({ components: { input: v as Spec["components"]["input"] } })}
          width={130}
        />
        <Select
          label="Badges"
          value={spec.components.badge}
          options={[
            { value: "soft", label: "Soft" },
            { value: "outline", label: "Outline" },
            { value: "solid", label: "Solid" },
          ]}
          onChange={(v) => update({ components: { badge: v as Spec["components"]["badge"] } })}
          width={130}
        />
        <Select
          label="Footer"
          value={spec.components.footer}
          options={[
            { value: "columns", label: "Columns" },
            { value: "minimal", label: "Minimal" },
            { value: "editorial", label: "Editorial" },
          ]}
          onChange={(v) => update({ components: { footer: v as Spec["components"]["footer"] } })}
          width={130}
        />
      </Group>

      <Group title="States">
        <div style={{ display: "grid", gap: 8, padding: 12, border: "1px solid var(--line)", borderRadius: 6, background: "#0a0d14" }}>
          {states.map((state) => (
            <div key={state} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 56, fontSize: 10, color: "var(--text-3)", fontFamily: "var(--mono)" }}>{state}</span>
              <span
                style={{
                  background:
                    state === "Hover" ? spec.colors.hover : state === "Disabled" ? spec.colors.disabled : spec.colors.primary,
                  color: readableOn(state === "Hover" ? spec.colors.hover : state === "Disabled" ? spec.colors.disabled : spec.colors.primary),
                  borderRadius: spec.shape.button,
                  padding: "5px 12px",
                  fontSize: 11,
                  border: state === "Focus" ? `2px solid ${spec.colors.focus}` : "2px solid transparent",
                  opacity: state === "Disabled" ? 0.7 : 1,
                }}
              >
                Action
              </span>
            </div>
          ))}
        </div>
        <p className="control-hint" style={{ marginTop: 6 }}>
          These are the real tokens. The preview uses the same values, so a change here is a change everywhere.
        </p>
      </Group>

      <Group title={`Interface recipes · ${INTERFACE_RECIPES.length}`}>
        <p className="control-hint">
          One click sets navigation, buttons, cards, inputs, corner radii, density and motion together. Every
          value stays editable in its own laboratory.
        </p>
        {INTERFACE_RECIPES.map((recipe) => (
          <button
            key={recipe.id}
            type="button"
            className="list-row"
            style={{ width: "100%", textAlign: "left", cursor: "pointer", alignItems: "flex-start", flexDirection: "column", gap: 2 }}
            onClick={() => {
              update(recipe.patch);
              toast(`Applied ${recipe.name}`);
            }}
          >
            <span style={{ fontSize: 11.5, color: "var(--text)" }}>{recipe.name}</span>
            <span style={{ fontSize: 10, color: "var(--text-3)", lineHeight: 1.5 }}>{recipe.description}</span>
            <span className="row-tag" style={{ marginTop: 2 }}>{recipe.tags.join(" · ")}</span>
          </button>
        ))}
        <p className="control-hint" style={{ marginTop: 8 }}>
          {INTERFACE_COMBINATIONS.toLocaleString("en-US")} interface combinations come from these controls
          before colour, type and surfaces are counted.
        </p>
      </Group>
    </>
  );
}

/* ---------------- Pages ---------------- */

export function PageLab({ spec, update, replace, pageId, setPageId, selectedId, onSelect, toast }: LabProps) {
  const [newSection, setNewSection] = useState<SectionType>("features");
  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0];
  const selected = page.sections.find((s) => s.id === selectedId) ?? null;

  return (
    <>
      <Group
        title="Pages"
        action={
          <button
            type="button"
            onClick={() => {
              const name = `Page ${spec.pages.length + 1}`;
              replace(addPage(spec, "custom", name, `/${name.toLowerCase().replace(/\s+/g, "-")}`));
              toast("Page added");
            }}
          >
            + Add
          </button>
        }
      >
        {spec.pages.map((p) => (
          <div className="list-row" key={p.id} style={{ borderColor: p.id === pageId ? "var(--blue)" : undefined }}>
            <button
              type="button"
              onClick={() => setPageId(p.id)}
              style={{ flex: 1, textAlign: "left", background: "none", border: 0, cursor: "pointer", minWidth: 0 }}
            >
              <span className="row-name" style={{ display: "block" }}>{p.name}</span>
              <span className="row-tag">{p.path}</span>
            </button>
            <IconAction name="copy" label={`Duplicate ${p.name}`} onClick={() => replace(duplicatePage(spec, p.id))} />
            <IconAction
              name="trash"
              label={`Delete ${p.name}`}
              disabled={spec.pages.length <= 1}
              onClick={() => {
                replace(removePage(spec, p.id));
                if (pageId === p.id) setPageId(spec.pages[0].id);
              }}
            />
          </div>
        ))}
        <Field label="Page template">
          <select
            value={page.template}
            onChange={(e) => {
              const template = e.target.value as (typeof PAGE_TEMPLATES)[number]["value"];
              const found = PAGE_TEMPLATES.find((t) => t.value === template);
              if (!found) return;
              replace(
                updatePage(spec, page.id, {
                  template,
                  sections: found.sections.map((type) => {
                    const existing = page.sections.find((s) => s.type === type);
                    return existing ?? { id: `sec_${Math.random().toString(36).slice(2, 9)}`, type, visible: true, variant: SECTION_LIBRARY[type].variants[0] };
                  }),
                }),
              );
              toast(`Template applied: ${found.label}`);
            }}
          >
            {PAGE_TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Page path">
          <input value={page.path} onChange={(e) => replace(updatePage(spec, page.id, { path: e.target.value }))} />
        </Field>
      </Group>

      <Group title={`Sections · ${page.name}`}>
        {page.sections.length === 0 ? <Empty title="No sections">Add one below.</Empty> : null}
        {page.sections.map((section, index) => (
          <div className="list-row" key={section.id} data-hidden={!section.visible} style={{ borderColor: section.id === selectedId ? "var(--blue)" : undefined }}>
            <span className="grip">{String(index + 1).padStart(2, "0")}</span>
            <button
              type="button"
              onClick={() => onSelect(section.id)}
              style={{ flex: 1, textAlign: "left", background: "none", border: 0, cursor: "pointer", minWidth: 0 }}
            >
              <span className="row-name" style={{ display: "block" }}>{SECTION_LIBRARY[section.type].label}</span>
              <span className="row-tag">{section.variant ?? "default"}</span>
            </button>
            <IconAction name="chevron" label="Move up" onClick={() => replace(moveSection(spec, page.id, section.id, -1))} disabled={index === 0} />
            <IconAction name="chevron" label="Move down" flip onClick={() => replace(moveSection(spec, page.id, section.id, 1))} disabled={index === page.sections.length - 1} />
            <IconAction name="copy" label="Duplicate section" onClick={() => replace(duplicateSection(spec, page.id, section.id))} />
            <IconAction name="eye" label={section.visible ? "Hide section" : "Show section"} active={!section.visible} onClick={() => replace(updateSection(spec, page.id, section.id, { visible: !section.visible }))} />
            <IconAction name="trash" label="Delete section" onClick={() => replace(removeSection(spec, page.id, section.id))} />
          </div>
        ))}
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          <select className="ctl" value={newSection} aria-label="Section type" onChange={(e) => setNewSection(e.target.value as SectionType)} style={{ flex: 1 }}>
            {(Object.keys(SECTION_LIBRARY) as SectionType[]).map((type) => (
              <option key={type} value={type}>
                {SECTION_LIBRARY[type].label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              replace(addSection(spec, page.id, newSection));
              toast(`${SECTION_LIBRARY[newSection].label} added`);
            }}
          >
            Add
          </button>
        </div>
        <button
          type="button"
          className="btn sm ghost wide"
          style={{ marginTop: 6 }}
          onClick={() => {
            replace({ ...spec, pages: spec.pages.map((p) => (p.id === page.id ? { ...p, sections: [...p.sections].reverse() } : p)) });
            toast("Section order reversed");
          }}
        >
          Reverse order
        </button>
      </Group>

      {selected ? (
        <Group title="Selected section">
          <div className="control-hint">
            {SECTION_LIBRARY[selected.type].label} — {SECTION_LIBRARY[selected.type].description}
          </div>
          <Field label="Eyebrow">
            <input value={selected.eyebrow ?? ""} onChange={(e) => replace(updateSection(spec, page.id, selected.id, { eyebrow: e.target.value }))} />
          </Field>
          <Field label="Heading">
            <input value={selected.heading ?? ""} onChange={(e) => replace(updateSection(spec, page.id, selected.id, { heading: e.target.value }))} />
          </Field>
          <Field label="Body">
            <textarea value={selected.body ?? ""} onChange={(e) => replace(updateSection(spec, page.id, selected.id, { body: e.target.value }))} />
          </Field>
          <Field label="Call to action">
            <input value={selected.cta ?? ""} onChange={(e) => replace(updateSection(spec, page.id, selected.id, { cta: e.target.value }))} />
          </Field>
          <Select
            label="Variant"
            value={selected.variant ?? SECTION_LIBRARY[selected.type].variants[0]}
            options={SECTION_LIBRARY[selected.type].variants.map((v) => ({ value: v, label: v }))}
            onChange={(v) => replace(updateSection(spec, page.id, selected.id, { variant: v }))}
          />
          <Select
            label="Background"
            value={selected.background ?? "inherit"}
            options={[
              { value: "inherit", label: "Inherit" },
              { value: "surface", label: "Surface" },
              { value: "primary", label: "Primary" },
            ]}
            onChange={(v) => replace(updateSection(spec, page.id, selected.id, { background: v as "inherit" | "surface" | "primary" }))}
          />
          <Toggle
            label="Hide on mobile"
            value={Boolean(selected.hideOnMobile)}
            onChange={(v) => replace(updateSection(spec, page.id, selected.id, { hideOnMobile: v }))}
          />
        </Group>
      ) : (
        <p className="control-hint">Select a section to edit its content.</p>
      )}

      <Group title="Metadata">
        <Field label="Page title" hint={`${spec.seo.title.length} characters. 20–60 reads well in a result.`}>
          <input value={spec.seo.title} onChange={(e) => update({ seo: { title: e.target.value } })} />
        </Field>
        <Field label="Meta description" hint={`${spec.seo.description.length} characters. 50–160 is the useful range.`}>
          <textarea value={spec.seo.description} onChange={(e) => update({ seo: { description: e.target.value } })} />
        </Field>
        <Field label="Canonical URL">
          <input value={spec.seo.canonical} placeholder="https://" onChange={(e) => update({ seo: { canonical: e.target.value } })} />
        </Field>
        <Select
          label="Robots"
          value={spec.seo.robots}
          options={[
            { value: "index,follow", label: "Index, follow" },
            { value: "noindex,nofollow", label: "No index" },
          ]}
          onChange={(v) => update({ seo: { robots: v as Spec["seo"]["robots"] } })}
        />
        <p className="control-hint">
          Sitemap, structured data and Open Graph tags are stated as rules in the handoff brief. The OG image is
          an uploaded asset assigned to “Link preview”.
        </p>
      </Group>

      <Group title="Art direction">
        <p className="control-hint">
          Structure belongs to the whole specification. Theme, type, colour and motion stay independent, so two
          projects can share sections and still look unrelated.
        </p>
      </Group>
    </>
  );
}

/* ---------------- Motion ---------------- */

export function MotionLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Style">
        <Segmented
          value={spec.motion.style}
          options={[
            { value: "none", label: "None" },
            { value: "subtle", label: "Subtle" },
            { value: "expressive", label: "Expressive" },
          ]}
          onChange={(v) => update({ motion: { style: v as Spec["motion"]["style"] } })}
        />
        <Select
          label="Scope"
          value={spec.motion.scope}
          options={[
            { value: "hero", label: "Hero only" },
            { value: "sections", label: "Sections" },
            { value: "all", label: "Everything" },
          ]}
          onChange={(v) => update({ motion: { scope: v as Spec["motion"]["scope"] } })}
        />
        <Select
          label="Trigger"
          value={spec.motion.trigger}
          options={[
            { value: "on-load", label: "On load" },
            { value: "on-view", label: "On view" },
            { value: "scroll-linked", label: "Scroll linked" },
          ]}
          onChange={(v) => update({ motion: { trigger: v as Spec["motion"]["trigger"] } })}
        />
      </Group>
      <Group title="Timing">
        <Slider label="Duration" value={spec.motion.duration} min={100} max={900} step={10} suffix="ms" onChange={(v) => update({ motion: { duration: v } })} />
        <Select
          label="Easing"
          value={spec.motion.easing}
          options={[
            { value: "ease-out", label: "Ease out" },
            { value: "ease-in-out", label: "Ease in out" },
            { value: "linear", label: "Linear" },
            { value: "cubic-bezier(0.16,1,0.3,1)", label: "Expo out" },
            { value: "cubic-bezier(0.34,1.56,0.64,1)", label: "Spring" },
            { value: "cubic-bezier(0.2,0.6,0.2,1)", label: "Standard" },
          ]}
          onChange={(v) => update({ motion: { easing: v } })}
          width={130}
        />
        <Toggle
          label="Respect reduced motion"
          value={spec.motion.reducedMotion}
          onChange={(v) => update({ motion: { reducedMotion: v } })}
        />
      </Group>
      <div className="banner">
        <Icon name="alert" size={13} />
        <span>
          Motion appears on the canvas only when its scope includes a section. Nothing is animated automatically.
        </span>
      </div>
    </>
  );
}

/* ---------------- Effects ---------------- */

export function EffectsLab({ spec, update }: LabProps) {
  return (
    <>
      <Group title="Background">
        <Select
          label="Mode"
          value={spec.effects.background}
          options={[
            { value: "solid", label: "Solid" },
            { value: "linear", label: "Linear gradient" },
            { value: "radial", label: "Radial gradient" },
            { value: "mesh", label: "Mesh gradient" },
            { value: "noise", label: "Noise" },
            { value: "pattern", label: "Pattern" },
          ]}
          onChange={(v) => update({ effects: { background: v as Spec["effects"]["background"] } })}
          width={140}
        />
        <Slider label="Angle" value={spec.effects.patternAngle} min={0} max={180} suffix="°" onChange={(v) => update({ effects: { patternAngle: v } })} />
        <Slider label="Glow" value={spec.effects.glow} min={0} max={140} suffix="px" onChange={(v) => update({ effects: { glow: v } })} />
        <Slider label="Backdrop blur" value={spec.effects.blur} min={0} max={24} suffix="px" onChange={(v) => update({ effects: { blur: v } })} />
        <Slider label="Noise" value={spec.effects.noise} min={0} max={30} suffix="%" onChange={(v) => update({ effects: { noise: v } })} />
        <Slider label="Image overlay" value={spec.effects.overlay} min={0} max={80} suffix="%" onChange={(v) => update({ effects: { overlay: v } })} />
      </Group>
      <Group title="Shadows">
        <Select
          label="Style"
          value={spec.effects.shadows}
          options={[
            { value: "none", label: "None" },
            { value: "soft", label: "Soft" },
            { value: "hard", label: "Hard" },
            { value: "layered", label: "Layered" },
          ]}
          onChange={(v) => update({ effects: { shadows: v as Spec["effects"]["shadows"] } })}
        />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <div
            style={{
              flex: 1,
              height: 54,
              borderRadius: spec.shape.card,
              background: spec.colors.card,
              border: `1px solid ${spec.colors.border}`,
              boxShadow:
                spec.effects.shadows === "hard"
                  ? `4px 4px 0 0 ${spec.colors.foreground}`
                  : spec.effects.shadows === "soft"
                    ? "0 10px 24px -12px rgba(0,0,0,0.5)"
                    : spec.effects.shadows === "layered"
                      ? "0 1px 2px rgba(0,0,0,0.3), 0 18px 40px -18px rgba(0,0,0,0.6)"
                      : "none",
            }}
          />
        </div>
      </Group>
    </>
  );
}

/* ---------------- Responsive ---------------- */

export function ResponsiveLab({ spec, update, replace, pageId }: LabProps) {
  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0];
  return (
    <>
      <Group title="Breakpoints">
        <Slider label="Tablet" value={spec.responsive.tablet} min={680} max={1100} step={10} suffix="px" onChange={(v) => update({ responsive: { tablet: v } })} />
        <Slider label="Mobile" value={spec.responsive.mobile} min={380} max={760} step={10} suffix="px" onChange={(v) => update({ responsive: { mobile: v } })} />
        <Select
          label="Mobile nav"
          value={spec.responsive.mobileNav}
          options={[
            { value: "menu", label: "Menu" },
            { value: "stack", label: "Stack" },
            { value: "hidden", label: "Hidden" },
          ]}
          onChange={(v) => update({ responsive: { mobileNav: v as Spec["responsive"]["mobileNav"] } })}
        />
        <Toggle label="Stack columns" value={spec.responsive.stackColumns} onChange={(v) => update({ responsive: { stackColumns: v } })} />
      </Group>
      <Group title="Hidden on mobile">
        {page.sections.map((section) => (
          <Toggle
            key={section.id}
            label={SECTION_LIBRARY[section.type].label}
            value={Boolean(section.hideOnMobile)}
            onChange={(v) => replace(updateSection(spec, pageId, section.id, { hideOnMobile: v }))}
          />
        ))}
      </Group>
      <div className="banner">
        <Icon name="device" size={13} />
        <span>Switch the canvas to Mobile to see these rules apply. The breakpoints are real CSS container widths.</span>
      </div>
    </>
  );
}

/* ---------------- Brand ---------------- */

export function BrandLab({ spec, update, toast }: LabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <Group title="Identity">
        <Field label="Brand name">
          <input value={spec.branding.name} onChange={(e) => update({ branding: { name: e.target.value } })} />
        </Field>
        <Select
          label="Logo type"
          value={spec.branding.logo}
          options={[
            { value: "wordmark", label: "Wordmark" },
            { value: "lettermark", label: "Lettermark" },
            { value: "icon", label: "Icon + name" },
            { value: "image", label: "Uploaded image" },
          ]}
          onChange={(v) => update({ branding: { logo: v as Spec["branding"]["logo"] } })}
        />
        {spec.branding.logo === "image" ? (
          <>
            <button type="button" className="btn sm ghost wide" onClick={() => fileRef.current?.click()}>
              Upload logo (SVG or PNG)
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/svg+xml,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (file.size > 500_000) return toast("Logo must be under 500 KB");
                const reader = new FileReader();
                reader.onload = () => update({ branding: { logoImage: String(reader.result) } });
                reader.readAsDataURL(file);
              }}
            />
          </>
        ) : null}
        <Slider label="Mark size" value={spec.branding.width} min={80} max={200} step={4} suffix="px" onChange={(v) => update({ branding: { width: v } })} />
      </Group>
      <Group title="Preview">
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 12, border: "1px solid var(--line)", borderRadius: 6, background: spec.colors.background }}>
          {spec.branding.logo === "image" && spec.branding.logoImage ? (
            <img src={spec.branding.logoImage} alt={spec.branding.name} style={{ height: 22 }} />
          ) : (
            <>
              {spec.branding.logo !== "wordmark" ? (
                <span
                  style={{
                    width: 20,
                    height: 20,
                    display: "grid",
                    placeItems: "center",
                    border: `1px solid ${spec.colors.primary}`,
                    borderRadius: spec.shape.image,
                    color: spec.colors.primary,
                    fontSize: 10,
                    fontFamily: "var(--mono)",
                  }}
                >
                  {spec.branding.name.slice(0, 1).toUpperCase()}
                </span>
              ) : null}
              <span style={{ color: spec.colors.foreground, fontWeight: 600, fontSize: 14 }}>{spec.branding.name}</span>
            </>
          )}
        </div>
      </Group>
      <Group title="Favicon">
        <p className="control-hint">
          The export uses the lettermark on your background colour. Upload a custom favicon in the Image
          laboratory when you have one.
        </p>
      </Group>
    </>
  );
}

/* ---------------- Advanced ---------------- */

export function AdvancedLab({ spec, update, replace, toast }: LabProps) {
  const vars = specToCssVars(spec);
  const [json, setJson] = useState(() => JSON.stringify(spec, null, 2));

  return (
    <>
      <Group title="Custom CSS">
        <p className="control-hint">
          Scoped to the preview only. Generated and imported code never runs in the studio itself.
        </p>
        <textarea
          className="ctl"
          value={spec.advanced.customCss}
          placeholder=".pv-hero h1 { text-wrap: pretty; }"
          onChange={(e) => update({ advanced: { customCss: e.target.value } })}
          style={{ minHeight: 120 }}
        />
        <button type="button" className="btn sm ghost wide" style={{ marginTop: 6 }} onClick={() => update({ advanced: { customCss: "" } })}>
          Clear CSS
        </button>
      </Group>

      <Group title="Design tokens">
        <div style={{ maxHeight: 220, overflow: "auto", border: "1px solid var(--line)", borderRadius: 4, padding: 8 }}>
          {Object.entries(vars).map(([name, value]) => (
            <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 10, fontFamily: "var(--mono)", padding: "2px 0" }}>
              <span style={{ color: "var(--text-3)" }}>{name}</span>
              <span style={{ color: "var(--text-2)", maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value}</span>
            </div>
          ))}
        </div>
      </Group>

      <Group title="Specification">
        <textarea className="ctl" value={json} onChange={(e) => setJson(e.target.value)} style={{ minHeight: 140 }} aria-label="Specification JSON" />
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              try {
                replace({ ...spec, ...JSON.parse(json) });
                toast("Specification applied");
              } catch {
                toast("That JSON is not valid");
              }
            }}
          >
            Apply JSON
          </button>
          <button type="button" className="btn sm ghost" onClick={() => setJson(JSON.stringify(spec, null, 2))}>
            Reload
          </button>
        </div>
      </Group>

      <Group title="Danger zone">
        <p className="control-hint">Reset returns the project to the starting specification. Undo still works.</p>
        <button
          type="button"
          className="btn sm ghost wide"
          onClick={() => {
            replace({ ...spec, advanced: { customCss: "", tokens: {} } });
            toast("Custom code removed");
          }}
        >
          Remove custom code
        </button>
      </Group>
    </>
  );
}

/* ---------------- Surfaces ---------------- */

export function SurfacesLab({ spec, update, toast }: LabProps) {
  const surface = spec.effects.surface;
  const patch = (next: Partial<Spec["effects"]["surface"]>) =>
    update({ effects: { surface: { ...surface, ...next } } });
  const color = surfaceColor(spec);
  const activePattern = PATTERNS.find((pattern) => pattern.id === surface.generator) ?? PATTERNS[0];

  return (
    <>
      <Group title="Surface layer">
        <Segmented
          value={surface.kind}
          options={[
            { value: "none", label: "None" },
            { value: "pattern", label: "Pattern" },
            { value: "texture", label: "Texture" },
          ]}
          onChange={(value) => {
            if (value === "pattern") patch({ kind: "pattern", generator: activePattern.id });
            else if (value === "texture") patch({ kind: "texture", generator: TEXTURES[0].id });
            else patch({ kind: "none" });
          }}
        />
        <p className="control-hint">
          The surface is drawn from your own colours and seed. It is not an image file, so it costs no download.
        </p>
      </Group>

      {(surface.kind === "pattern" || surface.kind === "none") ? (
        <>
          <Group title={`Patterns · ${PATTERNS.length}`}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4 }}>
              {PATTERNS.map((pattern) => {
                const background = patternBackground({
                  id: pattern.id,
                  size: surface.size,
                  weight: surface.weight,
                  color,
                  angle: surface.angle,
                  seed: surface.seed,
                });
                const active = surface.generator === pattern.id;
                return (
                  <button
                    key={pattern.id}
                    type="button"
                    title={pattern.label}
                    aria-pressed={active}
                    onClick={() => patch({ kind: "pattern", generator: pattern.id })}
                    style={{
                      height: 42,
                      borderRadius: 3,
                      border: `1px solid ${active ? "#3B62FF" : "var(--line)"}`,
                      backgroundColor: spec.colors.background,
                      backgroundImage: background.image,
                      backgroundSize: background.size,
                      backgroundRepeat: "repeat",
                      cursor: "pointer",
                    }}
                  />
                );
              })}
            </div>
            <p className="control-hint" style={{ marginTop: 6 }}>
              {activePattern.label} · {activePattern.linear ? "linear, the angle applies" : "tile, one motif per cell"}
            </p>
          </Group>
          <Group title="Parameters">
            <Slider label="Cell size" value={surface.size} min={6} max={96} suffix="px" onChange={(value) => patch({ size: value })} />
            <Slider label="Weight" value={surface.weight} min={0.5} max={4} step={0.5} suffix="px" onChange={(value) => patch({ weight: value })} />
            {activePattern.linear ? (
              <Slider label="Angle" value={surface.angle} min={0} max={180} suffix="°" onChange={(value) => patch({ angle: value })} />
            ) : null}
            <Slider label="Opacity" value={surface.opacity} min={2} max={60} suffix="%" onChange={(value) => patch({ opacity: value })} />
          </Group>
        </>
      ) : null}

      {(surface.kind === "texture" || surface.kind === "none") ? (
        <>
          <Group title={`Textures · ${TEXTURES.length}`}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
              {TEXTURES.map((texture) => {
                const background = textureBackground({
                  id: texture.id,
                  size: surface.size * 8,
                  color,
                  seed: surface.seed,
                  octaves: surface.octaves,
                  contrast: surface.contrast,
                });
                const active = surface.generator === texture.id;
                return (
                  <button
                    key={texture.id}
                    type="button"
                    title={texture.hint}
                    aria-pressed={active}
                    onClick={() => patch({ kind: "texture", generator: texture.id })}
                    style={{
                      height: 54,
                      borderRadius: 3,
                      border: `1px solid ${active ? "#3B62FF" : "var(--line)"}`,
                      backgroundColor: spec.colors.background,
                      backgroundImage: background.image,
                      backgroundSize: "120px 120px",
                      cursor: "pointer",
                      color: "#fff",
                      fontSize: 9,
                      fontFamily: "var(--mono)",
                      textShadow: "0 1px 2px #000",
                    }}
                  >
                    {texture.label}
                  </button>
                );
              })}
            </div>
          </Group>
          <Group title="Parameters">
            <Slider label="Scale" value={surface.size * 8} min={120} max={640} step={8} suffix="px" onChange={(value) => patch({ size: Math.round(value / 8) })} />
            <Slider label="Octaves" value={surface.octaves} min={1} max={5} onChange={(value) => patch({ octaves: value })} />
            <Slider label="Contrast" value={surface.contrast} min={0.3} max={1} step={0.05} onChange={(value) => patch({ contrast: value })} />
            <Slider label="Opacity" value={surface.opacity} min={2} max={80} suffix="%" onChange={(value) => patch({ opacity: value })} />
          </Group>
        </>
      ) : null}

      {surface.kind !== "none" ? (
        <Group title="Tint, blend and seed">
          <Select
            label="Tint"
            value={surface.tint}
            options={[
              { value: "foreground", label: "Text colour" },
              { value: "primary", label: "Primary" },
              { value: "accent", label: "Accent" },
              { value: "custom", label: "Custom" },
            ]}
            onChange={(value) => patch({ tint: value as Spec["effects"]["surface"]["tint"] })}
          />
          {surface.tint === "custom" ? (
            <ColorField label="Custom tint" value={surface.customTint} onChange={(value) => patch({ customTint: value })} />
          ) : null}
          <Select
            label="Blend"
            value={surface.blend}
            options={SURFACE_BLENDS.map((blend) => ({ value: blend, label: blend }))}
            onChange={(value) => patch({ blend: value as Spec["effects"]["surface"]["blend"] })}
          />
          <NumberField label="Seed" value={surface.seed} min={0} max={999999} onChange={(value) => patch({ seed: Math.max(0, Math.floor(value)) })} />
          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                const generator = PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
                patch({ seed: Math.floor(Math.random() * 999999), generator: generator.id, size: 8 + Math.floor(Math.random() * 64) });
                toast("New surface seed");
              }}
            >
              Shuffle
            </button>
            <button type="button" className="btn sm ghost" onClick={() => patch({ kind: "none" })}>
              Remove
            </button>
          </div>
        </Group>
      ) : null}

      <Group title="How many options">
        <p className="control-hint">
          {PATTERN_COMBINATIONS.toLocaleString("en-US")} pattern settings, {TEXTURE_COMBINATIONS.toLocaleString("en-US")}{" "}
          texture settings, and a seed field that makes both endless. That is{" "}
          <strong style={{ color: "var(--text)" }}>{(PATTERN_COMBINATIONS + TEXTURE_COMBINATIONS).toLocaleString("en-US")}</strong>{" "}
          combinations before any seed is changed.
        </p>
      </Group>
    </>
  );
}

const SHAPE_KINDS: { value: ShapeKind; label: string }[] = [
  { value: "rect", label: "Rectangle" },
  { value: "ellipse", label: "Ellipse" },
  { value: "polygon", label: "Polygon" },
  { value: "star", label: "Star" },
  { value: "line", label: "Line" },
  { value: "draw", label: "Drawn line" },
];

const BUTTON_PRESETS = [
  { id: "filled", label: "Filled" },
  { id: "outline", label: "Outline" },
  { id: "ghost", label: "Ghost" },
  { id: "pill", label: "Pill" },
] as const;

type ButtonPreset = (typeof BUTTON_PRESETS)[number]["id"];

const BUTTON_SIZES = [
  { id: "small", label: "Small", w: 128, h: 40, fontSize: 14 },
  { id: "medium", label: "Medium", w: 196, h: 56, fontSize: 16 },
  { id: "large", label: "Large", w: 260, h: 68, fontSize: 18 },
] as const;

export function ShapesLab({ spec, replace, pageId, toast, selectedShapeId, onSelectShape }: LabProps) {
  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0];
  const shapes = page.shapes ?? [];
  const selected = shapes.find((shape) => shape.id === selectedShapeId) ?? null;
  const corners: ShapeCorners = selected?.corners ?? {
    tl: selected?.radius ?? 0,
    tr: selected?.radius ?? 0,
    br: selected?.radius ?? 0,
    bl: selected?.radius ?? 0,
  };

  const addButton = (preset: ButtonPreset, size: (typeof BUTTON_SIZES)[number] = BUTTON_SIZES[1]) => {
    const round = preset === "pill" ? Math.round(size.h / 2) : 10;
    const base = createShape("rect", { x: 160, y: 340, w: size.w, h: size.h }, spec.colors.primary);
    const button: DrawnShape = {
      ...base,
      corners: { tl: round, tr: round, br: round, bl: round },
      text: "Start a project",
      fontSize: size.fontSize,
      fontWeight: 500,
      textColor: preset === "ghost" ? spec.colors.primary : "#FFFFFF",
      ...(preset === "outline"
        ? { fill: spec.colors.background, stroke: spec.colors.foreground, strokeWidth: 1, textColor: spec.colors.foreground }
        : {}),
      ...(preset === "ghost" ? { fill: spec.colors.background, textColor: spec.colors.primary } : {}),
    };
    replace(addShape(spec, page.id, button));
    onSelectShape(button.id);
    toast(`${BUTTON_PRESETS.find((item) => item.id === preset)?.label ?? "Button"} button added`);
  };

  const add = (kind: ShapeKind, x = 160, y = 260) => {
    const base = createShape(
      kind,
      { x, y, w: kind === "line" ? 260 : 200, h: kind === "line" ? 8 : 200 },
      spec.colors.primary,
    );
    const shape = kind === "line" ? { ...base, strokeWidth: 3, stroke: spec.colors.primary } : base;
    replace(addShape(spec, page.id, shape));
    onSelectShape(shape.id);
    toast(`${SHAPE_KINDS.find((item) => item.value === kind)?.label ?? "Shape"} added`);
  };

  const patch = (value: Parameters<typeof updateShape>[3]) => {
    if (!selected) return;
    replace(updateShape(spec, page.id, selected.id, value));
  };

  return (
    <>
      <Group title="Draw on the page">
        <p className="control-hint" style={{ marginBottom: 8 }}>
          Pick the shape tool in the canvas (R), choose a kind, then drag on the page. Hold and drag for a
          free line with <strong>Draw</strong>.
        </p>
        <div className="chip-grid">
          {SHAPE_KINDS.map((kind) => (
            <button key={kind.value} type="button" className="chip" onClick={() => add(kind.value)}>
              {kind.label}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Buttons">
        <p className="control-hint" style={{ marginBottom: 8 }}>
          Add a button, then set its label, size, colours and each corner. Double click the label on the page to
          type new text. Drag the handles to resize it, or the round handle to turn it.
        </p>
        <div className="chip-grid">
          {BUTTON_PRESETS.map((preset) => (
            <button key={preset.id} type="button" className="chip" onClick={() => addButton(preset.id)}>
              {preset.label}
            </button>
          ))}
        </div>
        <Row label="Size">
          {BUTTON_SIZES.map((size) => (
            <button
              key={size.id}
              type="button"
              className="btn sm ghost"
              onClick={() => {
                if (selected) patch({ w: size.w, h: size.h, fontSize: size.fontSize });
                else addButton("filled", size);
              }}
            >
              {size.label}
            </button>
          ))}
        </Row>
      </Group>

      <Group title={`Shapes on this page (${shapes.length})`}>
        {shapes.length === 0 ? (
          <p className="control-hint">No shapes on this page yet. Draw one on the canvas, or use a button above.</p>
        ) : (
          <div style={{ display: "grid", gap: 4 }}>
            {shapes.map((shape, index) => (
              <div
                key={shape.id}
                className="list-row"
                data-selected={selectedShapeId === shape.id ? "true" : "false"}
                onClick={() => onSelectShape(shape.id)}
                style={{ cursor: "pointer" }}
              >
                <span className="row-name">
                  {index + 1}. {shape.text ? `Button “${shape.text}”` : SHAPE_KINDS.find((item) => item.value === shape.kind)?.label}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete shape ${index + 1}`}
                  title="Delete"
                  onClick={(event) => {
                    event.stopPropagation();
                    replace(removeShape(spec, page.id, shape.id));
                    if (selectedShapeId === shape.id) onSelectShape(null);
                    toast("Shape deleted");
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Group>

      {selected ? (
        <Group title="Selected shape">
          <Segmented
            label="Kind"
            value={selected.kind}
            options={SHAPE_KINDS}
            onChange={(value) => patch({ kind: value as ShapeKind })}
          />
          <ColorField label="Fill" value={selected.fill} onChange={(value) => patch({ fill: value })} />
          <Slider label="Opacity" value={selected.opacity} min={0.05} max={1} step={0.05} onChange={(value) => patch({ opacity: value })} />
          <Slider label="Rotation" value={selected.rotation} min={-180} max={180} suffix="°" onChange={(value) => patch({ rotation: value })} />
          {selected.kind === "polygon" || selected.kind === "star" ? (
            <Slider label="Points" value={selected.sides} min={3} max={12} onChange={(value) => patch({ sides: value })} />
          ) : null}
          {selected.kind === "rect" ? (
            <>
              <Slider label="Top left corner" value={corners.tl} min={0} max={80} suffix="px" onChange={(value) => patch({ corners: { ...corners, tl: value } })} />
              <Slider label="Top right corner" value={corners.tr} min={0} max={80} suffix="px" onChange={(value) => patch({ corners: { ...corners, tr: value } })} />
              <Slider label="Bottom right corner" value={corners.br} min={0} max={80} suffix="px" onChange={(value) => patch({ corners: { ...corners, br: value } })} />
              <Slider label="Bottom left corner" value={corners.bl} min={0} max={80} suffix="px" onChange={(value) => patch({ corners: { ...corners, bl: value } })} />
              <Row label="All corners">
                <button type="button" className="btn sm ghost" onClick={() => patch({ corners: { tl: 0, tr: 0, br: 0, bl: 0 } })}>
                  Sharp
                </button>
                <button type="button" className="btn sm ghost" onClick={() => patch({ corners: { tl: 12, tr: 12, br: 12, bl: 12 } })}>
                  Soft
                </button>
                <button type="button" className="btn sm ghost" onClick={() => patch({ corners: { tl: 24, tr: 24, br: 24, bl: 24 } })}>
                  Round
                </button>
                <button
                  type="button"
                  className="btn sm ghost"
                  onClick={() => {
                    const pill = Math.round(Math.min(selected.w, selected.h) / 2);
                    patch({ corners: { tl: pill, tr: pill, br: pill, bl: pill } });
                  }}
                >
                  Pill
                </button>
              </Row>
              <p className="control-hint">Set each corner on its own: 0 makes it sharp, 80 makes it very round.</p>
            </>
          ) : null}
          <Field label="Label text">
            <input
              className="ctl"
              type="text"
              value={selected.text ?? ""}
              placeholder="Button label"
              onChange={(event) => patch({ text: event.target.value })}
            />
          </Field>
          {selected.text !== undefined ? (
            <>
              <ColorField label="Label colour" value={selected.textColor ?? "#FFFFFF"} onChange={(value) => patch({ textColor: value })} />
              <Slider label="Label size" value={selected.fontSize ?? 16} min={10} max={40} suffix="px" onChange={(value) => patch({ fontSize: value })} />
              <Segmented
                label="Label weight"
                value={String(selected.fontWeight ?? 500)}
                options={[
                  { value: "400", label: "Regular" },
                  { value: "500", label: "Medium" },
                  { value: "600", label: "Semi" },
                  { value: "700", label: "Bold" },
                ]}
                onChange={(value) => patch({ fontWeight: Number(value) })}
              />
            </>
          ) : null}
          <Slider label="Stroke" value={selected.strokeWidth} min={0} max={12} suffix="px" onChange={(value) => patch({ strokeWidth: value })} />
          {selected.strokeWidth > 0 ? (
            <ColorField label="Stroke colour" value={selected.stroke === "none" ? selected.fill : selected.stroke} onChange={(value) => patch({ stroke: value })} />
          ) : null}
          <NumberField label="X" value={selected.x} onChange={(value) => patch({ x: value })} />
          <NumberField label="Y" value={selected.y} onChange={(value) => patch({ y: value })} />
          <NumberField label="Width" value={selected.w} onChange={(value) => patch({ w: Math.max(4, value) })} />
          <NumberField label="Height" value={selected.h} onChange={(value) => patch({ h: Math.max(4, value) })} />
          <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                const copy = { ...selected, id: `shp_${Math.random().toString(36).slice(2, 9)}`, x: selected.x + 24, y: selected.y + 24 };
                replace(addShape(spec, page.id, copy));
                onSelectShape(copy.id);
              }}
            >
              Duplicate
            </button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                replace(removeShape(spec, page.id, selected.id));
                onSelectShape(null);
                toast("Shape deleted");
              }}
            >
              Delete
            </button>
          </div>
        </Group>
      ) : null}

      <p className="control-hint">
        Shapes sit above the page content. Press Delete to remove the selected shape. Undo works with Ctrl+Z.
      </p>
    </>
  );
}

export function useLabMap(props: LabProps): Record<string, { title: string; icon: string; hint: string; render: () => ReactNode }> {
  return useMemo(
    () => ({
      brief: { title: "Project", icon: "sparkle", hint: "Brief", render: () => <BriefLab {...props} /> },
      theme: { title: "Theme", icon: "theme", hint: "25 directions", render: () => <ThemeLab {...props} /> },
      color: { title: "Colour", icon: "palette", hint: "16 tokens", render: () => <ColorLab {...props} /> },
      type: { title: "Typography", icon: "type", hint: "4 families", render: () => <TypeLab {...props} /> },
      images: { title: "Images", icon: "image", hint: "Upload and assign", render: () => <ImageLab {...props} /> },
      shapes: { title: "Shapes and buttons", icon: "polygon", hint: "Draw, buttons, corners", render: () => <ShapesLab {...props} /> },
      icons: { title: "Icons", icon: "icons", hint: "One family", render: () => <IconLab {...props} /> },
      layout: { title: "Layout", icon: "layout", hint: "Grid and width", render: () => <LayoutLab {...props} /> },
      spacing: { title: "Spacing", icon: "spacing", hint: "Density", render: () => <SpacingLab {...props} /> },
      shape: { title: "Shape", icon: "shape", hint: "Radius and border", render: () => <ShapeLab {...props} /> },
      surfaces: { title: "Surfaces", icon: "surfaces", hint: "Textures and patterns", render: () => <SurfacesLab {...props} /> },
      components: { title: "Components", icon: "components", hint: "Variants and states", render: () => <ComponentLab {...props} /> },
      pages: { title: "Structure", icon: "pages", hint: "Pages and sections", render: () => <PageLab {...props} /> },
      motion: { title: "Motion", icon: "motion", hint: "Timing", render: () => <MotionLab {...props} /> },
      effects: { title: "Effects", icon: "effects", hint: "Background and depth", render: () => <EffectsLab {...props} /> },
      nav: { title: "Navigation", icon: "nav", hint: "Nav and links", render: () => <LayoutLab {...props} /> },
      responsive: { title: "Responsive", icon: "responsive", hint: "Breakpoints", render: () => <ResponsiveLab {...props} /> },
      brand: { title: "Brand", icon: "brand", hint: "Logo and name", render: () => <BrandLab {...props} /> },
      advanced: { title: "Advanced", icon: "code", hint: "CSS and tokens", render: () => <AdvancedLab {...props} /> },
    }),
    [props],
  );
}
