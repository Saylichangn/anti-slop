"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { specToCssVars } from "@/lib/design-system/tokens";
import { surfaceStyle } from "@/lib/design-system/surfaces";
import { cornerRadius, sectionLayout } from "@/lib/design-system/spec";
import type { Asset, BlockKey, DrawnShape, Page, Section, SectionLayout, Spec } from "@/lib/design-system/types";

type Tool = "select" | "move" | "shape";

type Props = {
  spec: Spec;
  pageId: string;
  selectedId?: string | null;
  selectedPart?: BlockKey | null;
  selectedShapeId?: string | null;
  tool?: Tool;
  draft?: DrawnShape | null;
  guides?: { x: number[]; y: number[] } | null;
  onSelectSection?: (id: string) => void;
  onSelectShape?: (id: string) => void;
  onShapeText?: (id: string, text: string) => void;
  onTextChange?: (sectionId: string, field: TextField, value: string) => void;
  onNavigate?: (pageId: string) => void;
};

type TextField = "eyebrow" | "heading" | "body";

const CanvasState = createContext<{
  tool: Tool;
  sectionId: string | null;
  part: BlockKey | null;
  onText?: (sectionId: string, field: TextField, value: string) => void;
}>({
  tool: "select",
  sectionId: null,
  part: null,
});

/** Text that you can change in place: double click, type, click away. */
function Editable({
  sectionId,
  field,
  value,
  tag = "span",
  className,
  style,
}: {
  sectionId: string;
  field: TextField;
  value?: string;
  tag?: "span" | "h1" | "h2" | "p";
  className?: string;
  style?: CSSProperties;
}) {
  const canvas = useContext(CanvasState);
  const ref = useRef<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const cancelled = useRef(false);
  const Tag = tag as "span";

  useEffect(() => {
    if (!editing) return;
    const element = ref.current;
    if (!element) return;
    element.focus();
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [editing]);

  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      data-text={field}
      contentEditable={editing}
      suppressContentEditableWarning
      onDoubleClick={(event: React.MouseEvent) => {
        if (!canvas.onText) return;
        event.stopPropagation();
        event.preventDefault();
        cancelled.current = false;
        setEditing(true);
      }}
      onBlur={(event: React.FocusEvent<HTMLElement>) => {
        if (!editing) return;
        setEditing(false);
        if (cancelled.current) {
          event.currentTarget.textContent = value ?? "";
          return;
        }
        const next = (event.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim();
        if (next && next !== value) canvas.onText?.(sectionId, field, next);
        else event.currentTarget.textContent = value ?? "";
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
        if (event.key === "Enter" && !event.shiftKey && field !== "body") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    >
      {value ?? ""}
    </Tag>
  );
}

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

/** The eight resize handles. Studio listens for them and resizes the selected box. */
function ResizeHandles() {
  return (
    <>
      <span className="pv-handle pv-handle-rotate" data-handle="rotate" aria-hidden="true" />
      {HANDLES.map((handle) => (
        <span key={handle} className="pv-handle" data-handle={handle} aria-hidden="true" />
      ))}
    </>
  );
}

const SECTION_NAMES: Record<string, string> = {
  announcement: "Announcement",
  hero: "Hero",
  logos: "Logo row",
  about: "About",
  features: "Features",
  services: "Services",
  products: "Products",
  portfolio: "Portfolio",
  gallery: "Gallery",
  stats: "Statistics",
  testimonials: "Testimonials",
  team: "Team",
  pricing: "Pricing",
  faq: "FAQ",
  blog: "Writing",
  newsletter: "Newsletter",
  contact: "Contact",
  cta: "Call to action",
};

function assetFor(spec: Spec, slot: string): Asset | undefined {
  return spec.assets.find((a) => a.assignTo === slot);
}

function assetStyle(asset: Asset): CSSProperties {
  const filters: string[] = [];
  if (asset.treatment.grayscale) filters.push("grayscale(1)");
  if (asset.treatment.blur > 0) filters.push(`blur(${asset.treatment.blur}px)`);
  return {
    objectFit: asset.treatment.fit,
    opacity: asset.treatment.opacity,
    filter: filters.length ? filters.join(" ") : undefined,
    borderRadius: asset.treatment.radius ? `${asset.treatment.radius}px` : undefined,
  };
}

/** One movable part of a section. Drag on the canvas, or edit X and Y in the inspector. */
function PvBlock({
  block,
  sectionId,
  layout,
  children,
}: {
  block: BlockKey;
  sectionId: string;
  layout: SectionLayout;
  children: ReactNode;
}) {
  const canvas = useContext(CanvasState);
  const offset = layout.blocks[block] ?? { dx: 0, dy: 0 };
  const align = offset.align ?? layout.align;
  const selected = canvas.tool === "move" && canvas.sectionId === sectionId && canvas.part === block;
  return (
    <div
      data-block={block}
      data-selected={selected ? "true" : "false"}
      style={{
        transform: `translate(${offset.dx}px, ${offset.dy}px) rotate(${offset.rotate ?? 0}deg)`,
        transformOrigin: "center center",
        textAlign: align,
        position: "relative",
        zIndex: 2,
        width: offset.w,
        minHeight: offset.h,
        maxWidth: offset.w ? "none" : undefined,
      }}
    >
      {children}
      {selected ? <ResizeHandles /> : null}
    </div>
  );
}

function Glyph({ index, spec }: { index: number; spec: Spec }) {
  const stroke = spec.icons.stroke;
  const filled = spec.icons.style === "filled";
  const rounded = spec.icons.style === "rounded" || spec.icons.library === "Phosphor";
  const paths = [
    <g key="a">
      <circle cx="8" cy="8" r="4.6" />
      <path d="M8 3.4v9.2" />
    </g>,
    <g key="b">
      <rect x="3.2" y="3.2" width="9.6" height="9.6" rx={rounded ? 2.6 : 0.4} />
      <path d="M3.2 8h9.6" />
    </g>,
    <g key="c">
      <path d="M8 2.8 13.4 13H2.6Z" />
    </g>,
    <g key="d">
      <path d="M2.8 12.4 6.4 4.6l3.2 6 2.2-3.2 1.6 5" />
    </g>,
  ];
  return (
    <span className="pv-icon" aria-hidden="true">
      <svg
        viewBox="0 0 16 16"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap={rounded ? "round" : "butt"}
        strokeLinejoin={rounded ? "round" : "miter"}
      >
        {paths[index % paths.length]}
      </svg>
    </span>
  );
}

function Cards({
  spec,
  section,
  columns,
  showIcon,
}: {
  spec: Spec;
  section: Section;
  columns: number;
  showIcon: boolean;
}) {
  const items = section.items ?? [];
  const gridClass =
    spec.layout.grid === "bento" ? "pv-grid pv-bento" : `pv-grid pv-cols-${Math.min(4, Math.max(1, columns))}`;
  return (
    <div className={gridClass}>
      {items.map((item, index) => (
        <article className="pv-card" key={`${item.title}-${index}`}>
          {showIcon ? <Glyph index={index} spec={spec} /> : null}
          <h3>{item.title}</h3>
          {item.body ? <p>{item.body}</p> : null}
          {item.meta ? <span className="pv-card-meta">{item.meta}</span> : null}
        </article>
      ))}
    </div>
  );
}

function SectionHead({ section }: { section: Section }) {
  const layout = sectionLayout(section);
  if (!section.eyebrow && !section.heading && !section.body) return null;
  return (
    <div className="pv-sechead" style={{ justifyContent: layout.align === "center" ? "center" : undefined }}>
      <div style={{ marginInline: layout.align === "center" ? "auto" : undefined }}>
        {section.eyebrow ? (
          <PvBlock block="eyebrow" sectionId={section.id} layout={layout}>
            <Editable sectionId={section.id} field="eyebrow" value={section.eyebrow} className="pv-eyebrow" />
          </PvBlock>
        ) : null}
        {section.heading ? (
          <PvBlock block="heading" sectionId={section.id} layout={layout}>
            <Editable sectionId={section.id} field="heading" value={section.heading} tag="h2" />
          </PvBlock>
        ) : null}
        {section.body ? (
          <PvBlock block="body" sectionId={section.id} layout={layout}>
            <Editable
              sectionId={section.id}
              field="body"
              value={section.body}
              tag="p"
              className="pv-lede"
              style={{ marginInline: (layout.blocks.body?.align ?? layout.align) === "center" ? "auto" : undefined }}
            />
          </PvBlock>
        ) : null}
      </div>
      {section.cta ? (
        <PvBlock block="actions" sectionId={section.id} layout={layout}>
          <button type="button" className="pv-btn ghost">
            {section.cta}
          </button>
        </PvBlock>
      ) : null}
    </div>
  );
}

function SectionBody({ spec, section, page }: { spec: Spec; section: Section; page: Page }) {
  const heroAsset = assetFor(spec, "hero");
  const galleryAssets = spec.assets.filter((a) => a.assignTo === "gallery");
  const items = section.items ?? [];

  switch (section.type) {
    case "announcement":
      return (
        <div className="pv-wrap">
          <span>{section.heading}</span>
          {section.cta ? <a href="#top">{section.cta}</a> : null}
        </div>
      );

    case "hero": {
      const secondary = items[0];
      const meta = items.slice(1);
      const layout = sectionLayout(section);
      const showArt = section.variant !== "centered" && section.variant !== "stacked";
      const columns = showArt
        ? layout.mediaSide === "left"
          ? `${layout.mediaWidth}% minmax(0, 1fr)`
          : `minmax(0, 1fr) ${layout.mediaWidth}%`
        : undefined;
      return (
        <div className="pv-wrap">
          <div className="pv-hero-grid" style={columns ? { gridTemplateColumns: columns } : undefined}>
            <div
              className="pv-hero-copy"
              style={{
                order: layout.mediaSide === "left" ? 2 : 1,
                maxWidth: `calc(${layout.textWidth}ch * ${showArt ? 1 : 1.25})`,
                textAlign: layout.align,
                marginInline: layout.align === "center" ? "auto" : undefined,
              }}
            >
              {section.eyebrow ? (
                <PvBlock block="eyebrow" sectionId={section.id} layout={layout}>
                  <Editable sectionId={section.id} field="eyebrow" value={section.eyebrow} className="pv-eyebrow" />
                </PvBlock>
              ) : null}
              <PvBlock block="heading" sectionId={section.id} layout={layout}>
                <Editable sectionId={section.id} field="heading" value={section.heading} tag="h1" />
              </PvBlock>
              {section.body ? (
                <PvBlock block="body" sectionId={section.id} layout={layout}>
                  <Editable
                    sectionId={section.id}
                    field="body"
                    value={section.body}
                    tag="p"
                    className="pv-lede"
                    style={{ marginInline: (layout.blocks.body?.align ?? layout.align) === "center" ? "auto" : undefined }}
                  />
                </PvBlock>
              ) : null}
              <PvBlock block="actions" sectionId={section.id} layout={layout}>
                <div className="pv-actions" style={{ justifyContent: (layout.blocks.actions?.align ?? layout.align) === "center" ? "center" : undefined }}>
                  <button type="button" className="pv-btn">
                    {section.cta || "Get started"}
                  </button>
                  {secondary?.title ? (
                    <button type="button" className="pv-btn ghost">
                      {secondary.title}
                    </button>
                  ) : null}
                </div>
              </PvBlock>
              {meta.length > 0 ? (
                <div className="pv-meta-row">
                  {meta.map((m) => (
                    <span key={m.title}>{m.title}</span>
                  ))}
                </div>
              ) : null}
            </div>
            {showArt ? (
              <PvBlock block="media" sectionId={section.id} layout={layout}>
                <div className="pv-hero-art" style={{ order: layout.mediaSide === "left" ? 1 : 2 }}>
                  <div className="pv-hero-tile" data-empty={heroAsset ? "false" : "true"}>
                    {heroAsset ? (
                      <img
                        src={heroAsset.dataUrl}
                        alt={heroAsset.alt}
                        style={assetStyle(heroAsset)}
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0";
                        }}
                      />
                    ) : null}
                  </div>
                </div>
              </PvBlock>
            ) : null}
          </div>
        </div>
      );
    }

    case "logos":
      return (
        <div className="pv-wrap">
          {section.eyebrow ? <span className="pv-eyebrow">{section.eyebrow}</span> : null}
          <ul className="pv-logo-list">
            {items.map((item, i) => (
              <li key={`${item.title}-${i}`}>{item.title}</li>
            ))}
          </ul>
        </div>
      );

    case "about":
      return (
        <div className="pv-wrap">
          <div className="pv-about-grid">
            <div>
              {section.eyebrow ? <span className="pv-eyebrow">{section.eyebrow}</span> : null}
              {section.heading ? <h2>{section.heading}</h2> : null}
            </div>
            <div>
              {(section.body ?? "").split("\n\n").map((para, i) => (
                <p className="pv-para" key={i} style={{ marginBottom: 14 }}>
                  {para}
                </p>
              ))}
              {section.cta ? (
                <button type="button" className="pv-btn ghost">
                  {section.cta}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      );

    case "features":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          {section.variant === "list" ? (
            <ul className="pv-list">
              {items.map((item, i) => (
                <li key={`${item.title}-${i}`}>
                  <a href="#top">
                    <span className="pv-list-title">{item.title}</span>
                    <span className="pv-list-meta">{item.meta ?? item.body}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Cards spec={spec} section={section} columns={items.length >= 4 ? 4 : items.length} showIcon />
          )}
        </div>
      );

    case "services":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className={items.length > 2 ? "pv-grid pv-cols-3" : "pv-grid pv-cols-2"}>
            {items.map((item, i) => (
              <article className="pv-card" key={`${item.title}-${i}`}>
                <span className="pv-card-num">{String(i + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.meta ? <span className="pv-card-meta">{item.meta}</span> : null}
              </article>
            ))}
          </div>
        </div>
      );

    case "products":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-grid pv-cols-3">
            {items.map((item, i) => (
              <article className="pv-card" key={`${item.title}-${i}`} style={{ padding: 0, overflow: "hidden" }}>
                <div className="pv-media" data-empty="true" />
                <div style={{ padding: "var(--card-pad)" }}>
                  <h3>{item.title}</h3>
                  <p style={{ marginTop: 6, fontSize: "var(--fs-small)" }}>{item.body}</p>
                  {item.meta ? <span className="pv-card-meta">{item.meta}</span> : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      );

    case "portfolio":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className={section.variant === "editorial" ? "pv-grid pv-cols-2" : "pv-grid pv-cols-3"}>
            {items.map((item, i) => (
              <article className="pv-card" key={`${item.title}-${i}`}>
                <div className="pv-media" data-empty="true" style={{ marginBottom: 10 }} />
                <h3>{item.title}</h3>
                <p style={{ fontSize: "var(--fs-small)" }}>{item.body}</p>
                {item.meta ? <span className="pv-card-meta">{item.meta}</span> : null}
              </article>
            ))}
          </div>
        </div>
      );

    case "gallery": {
      const figures = galleryAssets.length > 0 ? galleryAssets : items;
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-gallery">
            {figures.map((figure, i) => {
              const asset = galleryAssets[i];
              return (
                <figure key={i}>
                  <div className="pv-media" data-empty={asset ? "false" : "true"}>
                    {asset ? (
                      <img
                        src={asset.dataUrl}
                        alt={asset.alt}
                        style={assetStyle(asset)}
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0";
                        }}
                      />
                    ) : null}
                  </div>
                  <figcaption>
                    {"title" in figure ? figure.title : `${page.name} — image ${i + 1}`}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      );
    }

    case "stats":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-grid pv-cols-3">
            {items.map((item, i) => (
              <div className="pv-stat" key={`${item.title}-${i}`}>
                <b>{item.title}</b>
                <span>{item.body}</span>
                {item.meta ? <em>{item.meta}</em> : null}
              </div>
            ))}
          </div>
        </div>
      );

    case "testimonials":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className={section.variant === "single" ? "pv-grid" : "pv-grid pv-cols-3"}>
            {items.map((item, i) => (
              <figure className="pv-card" key={`${item.title}-${i}`}>
                <blockquote className="pv-quote">“{item.title}”</blockquote>
                <figcaption>
                  <p style={{ fontSize: "var(--fs-small)", marginTop: 10 }}>{item.body}</p>
                  {item.meta ? <span className="pv-quote-by" style={{ display: "block", marginTop: 10 }}>{item.meta}</span> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      );

    case "team":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-grid pv-cols-3">
            {items.map((item, i) => (
              <article className="pv-card" key={`${item.title}-${i}`}>
                <div className="pv-media" data-empty="true" style={{ aspectRatio: "1 / 1", marginBottom: 10, borderRadius: "var(--r-img)" }} />
                <h3>{item.title}</h3>
                <p style={{ fontSize: "var(--fs-small)" }}>{item.body}</p>
                {item.meta ? <span className="pv-card-meta">{item.meta}</span> : null}
              </article>
            ))}
          </div>
        </div>
      );

    case "pricing":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-grid pv-cols-3">
            {items.map((item, i) => (
              <article className="pv-card pv-plan" key={`${item.title}-${i}`} data-featured={i === 1 ? "true" : "false"}>
                <h3>{item.title}</h3>
                <div className="pv-price">{item.meta}</div>
                <p style={{ fontSize: "var(--fs-small)" }}>{item.body}</p>
                <ul>
                  <li>Everything in the brief</li>
                  <li>Export and version history</li>
                  <li>Design tokens included</li>
                </ul>
                <button type="button" className="pv-btn" style={{ marginTop: "auto" }}>
                  Choose {item.title}
                </button>
              </article>
            ))}
          </div>
        </div>
      );

    case "faq":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <div className="pv-faq">
            {items.map((item, i) => (
              <details key={`${item.title}-${i}`} open={i === 0}>
                <summary>{item.title}</summary>
                <p>{item.body}</p>
              </details>
            ))}
          </div>
        </div>
      );

    case "blog":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <ul className="pv-list">
            {items.map((item, i) => (
              <li key={`${item.title}-${i}`}>
                <a href="#top">
                  <span className="pv-list-title">{item.title}</span>
                  <span className="pv-list-meta">{item.meta}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      );

    case "newsletter":
      return (
        <div className="pv-wrap">
          <SectionHead section={section} />
          <form className="pv-form" onSubmit={(e) => e.preventDefault()}>
            <div className="pv-field">
              <label htmlFor="pv-news-email">Email address</label>
              <input id="pv-news-email" type="email" placeholder="you@studio.com" />
            </div>
            <button type="submit" className="pv-btn">
              {section.cta || "Subscribe"}
            </button>
          </form>
        </div>
      );

    case "contact":
      return (
        <div className="pv-wrap">
          <div className="pv-about-grid">
            <div>
              {section.eyebrow ? <span className="pv-eyebrow">{section.eyebrow}</span> : null}
              {section.heading ? <h2>{section.heading}</h2> : null}
              {section.body ? <p className="pv-lede" style={{ marginTop: 12 }}>{section.body}</p> : null}
            </div>
            <form className="pv-form" onSubmit={(e) => e.preventDefault()}>
              <div className="pv-field">
                <label htmlFor={`pv-${section.type}-name`}>Name</label>
                <input id={`pv-${section.type}-name`} type="text" placeholder="Your name" />
              </div>
              <div className="pv-field">
                <label htmlFor={`pv-${section.type}-email`}>Email</label>
                <input id={`pv-${section.type}-email`} type="email" placeholder="you@studio.com" />
              </div>
              <div className="pv-field">
                <label htmlFor={`pv-${section.type}-msg`}>Message</label>
                <textarea id={`pv-${section.type}-msg`} placeholder="What are you building?" />
              </div>
              <button type="submit" className="pv-btn">
                {section.cta || "Send"}
              </button>
            </form>
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="pv-wrap pv-cta">
          {section.eyebrow ? <span className="pv-eyebrow">{section.eyebrow}</span> : null}
          {section.heading ? <h2>{section.heading}</h2> : null}
          {section.body ? <p className="pv-lede">{section.body}</p> : null}
          <div className="pv-actions">
            <button type="button" className="pv-btn">
              {section.cta || "Start"}
            </button>
          </div>
        </div>
      );

    default:
      return (
        <div className="pv-wrap">
          <p className="pv-empty-note">Unknown section type: {section.type}</p>
        </div>
      );
  }
}

function Brand({ spec }: { spec: Spec }) {
  const { branding } = spec;
  return (
    <span className="pv-brand" style={{ fontSize: `${(branding.width / 120) * 16}px` }}>
      {branding.logo === "image" && branding.logoImage ? (
        <img src={branding.logoImage} alt={branding.name} style={{ height: 22 }} />
      ) : branding.logo === "icon" || branding.logo === "lettermark" ? (
        <span className="pv-brand-mark" aria-hidden="true">
          {branding.name.slice(0, 1).toUpperCase()}
        </span>
      ) : null}
      {branding.logo !== "image" ? branding.name : null}
    </span>
  );
}

function Nav({ spec, page, onNavigate }: { spec: Spec; page: Page; onNavigate?: (id: string) => void }) {
  return (
    <header className="pv-nav" data-variant={spec.components.nav} data-sticky="true">
      <div className="pv-wrap">
        <a href="#top" onClick={(e) => e.preventDefault()} aria-label={spec.branding.name}>
          <Brand spec={spec} />
        </a>
        <nav className="pv-links" aria-label="Site">
          {spec.layout.navItems.map((item) => {
            const target = spec.pages.find(
              (p) => p.name.toLowerCase().startsWith(item.toLowerCase()) || item.toLowerCase().startsWith(p.name.toLowerCase()),
            );
            return (
              <a
                key={item}
                href={target?.path ?? "#"}
                onClick={(e) => {
                  e.preventDefault();
                  if (target && onNavigate) onNavigate(target.id);
                }}
              >
                {item}
              </a>
            );
          })}
        </nav>
        <div className="pv-navcta">
          <button type="button" className="pv-btn">
            {page.template === "contact" ? "Write to us" : "Get started"}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer({ spec }: { spec: Spec }) {
  const columns = [
    { title: "Site", links: spec.pages.slice(0, 4).map((p) => p.name) },
    { title: "Details", links: ["Specification", "Version history", "Licence"] },
    { title: "Contact", links: ["Email", "Support", "Status"] },
  ];
  return (
    <footer className="pv-foot" data-variant={spec.components.footer}>
      <div className="pv-wrap">
        <div className="pv-foot-grid">
          <div>
            <Brand spec={spec} />
            <p style={{ marginTop: 10, fontSize: "var(--fs-small)", maxWidth: "34ch" }}>{spec.brief.purpose}</p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#top" onClick={(e) => e.preventDefault()}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pv-foot-legal">
          <span>
            © {new Date().getFullYear()} {spec.branding.name}
          </span>
          <span>{spec.theme.name} · built from a specification</span>
        </div>
      </div>
    </footer>
  );
}

function renderBlock(
  spec: Spec,
  section: Section,
  page: Page,
  index: number,
  onSelectSection?: (id: string) => void,
  selectedId?: string | null,
): ReactNode {
  const inner = <SectionBody spec={spec} section={section} page={page} />;
  const reveal = spec.motion.scope === "all" || (spec.motion.scope === "sections" && section.type !== "hero") || (spec.motion.scope === "hero" && section.type === "hero");
  const bg = section.background && section.background !== "inherit" ? section.background : undefined;

  if (section.type === "announcement") {
    return (
      <div
        key={section.id}
        className={reveal && spec.motion.style !== "none" ? "pv-announce pv-reveal" : "pv-announce"}
        data-type={section.type}
        data-section-id={section.id}
        style={section.layout ? { transform: `translate(${section.layout.dx}px, ${section.layout.dy}px)` } : undefined}
        data-selected={selectedId === section.id ? "true" : "false"}
        onClick={onSelectSection ? () => onSelectSection(section.id) : undefined}
      >
        {inner}
      </div>
    );
  }

  return (
    <section
      key={section.id}
      id={section.type === "hero" ? "top" : undefined}
      className={`pv-sec ${reveal && spec.motion.style !== "none" ? "pv-reveal" : ""} ${section.type === "hero" ? "pv-hero" : ""}`}
      data-type={section.type}
      data-variant={section.variant}
      data-bg={bg}
      data-mobile={section.hideOnMobile ? "false" : "true"}
      data-hide-mobile={section.hideOnMobile ? "true" : "false"}
      data-selected={selectedId === section.id ? "true" : "false"}
      data-section-id={section.id}
      data-index={index}
      style={section.layout ? { transform: `translate(${section.layout.dx}px, ${section.layout.dy}px)` } : undefined}
      onClick={onSelectSection ? () => onSelectSection(section.id) : undefined}
    >
      {inner}
    </section>
  );
}

function polygonPoints(kind: "polygon" | "star", sides: number): string {
  const count = kind === "star" ? Math.max(3, sides) * 2 : Math.max(3, Math.min(12, sides));
  const points: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const radius = kind === "star" ? (index % 2 === 0 ? 50 : 21) : 50;
    points.push(`${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`);
  }
  return points.join(" ");
}

/** The label inside a button shape. Double click it to type a new label. */
function ShapeLabel({
  shape,
  onCommit,
}: {
  shape: DrawnShape;
  onCommit?: (text: string) => void;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [editing, setEditing] = useState(false);
  const cancelled = useRef(false);

  useEffect(() => {
    if (!editing) return;
    const element = ref.current;
    if (!element) return;
    element.focus();
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [editing]);

  return (
    <span
      ref={ref}
      className="pv-shape-label"
      contentEditable={editing}
      suppressContentEditableWarning
      onDoubleClick={(event) => {
        if (!onCommit) return;
        event.stopPropagation();
        event.preventDefault();
        cancelled.current = false;
        setEditing(true);
      }}
      onBlur={(event) => {
        if (!editing) return;
        setEditing(false);
        if (cancelled.current) {
          event.currentTarget.textContent = shape.text ?? "";
          return;
        }
        const next = (event.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim();
        if (next && next !== shape.text) onCommit?.(next);
        else event.currentTarget.textContent = shape.text ?? "";
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          cancelled.current = true;
          event.currentTarget.blur();
        }
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    >
      {shape.text}
    </span>
  );
}

function ShapeView({
  shape,
  selected,
  tool,
  onSelectShape,
  onText,
  ghost,
}: {
  shape: DrawnShape;
  selected: boolean;
  tool: Tool;
  onSelectShape?: (id: string) => void;
  onText?: (id: string, text: string) => void;
  ghost?: boolean;
}) {
  const fill = shape.fill;
  const stroke = shape.strokeWidth > 0 ? shape.stroke : "none";
  const box: CSSProperties = {
    position: "absolute",
    left: shape.x,
    top: shape.y,
    width: shape.w,
    height: shape.h,
    opacity: ghost ? 0.55 : shape.opacity,
    transform: shape.rotation ? `rotate(${shape.rotation}deg)` : undefined,
    pointerEvents: ghost || tool === "shape" ? "none" : "auto",
    cursor: tool === "move" ? "grab" : "pointer",
  };

  let body: ReactNode;
  if (shape.kind === "rect" || shape.kind === "ellipse") {
    body = (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: fill,
          borderRadius: cornerRadius(shape),
          border: shape.strokeWidth > 0 ? `${shape.strokeWidth}px solid ${shape.stroke}` : undefined,
        }}
      />
    );
  } else {
    body = (
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: "100%", height: "100%", overflow: "visible", display: "block" }}>
        {shape.kind === "polygon" || shape.kind === "star" ? (
          <polygon
            points={polygonPoints(shape.kind, shape.sides)}
            fill={fill}
            stroke={stroke}
            strokeWidth={shape.strokeWidth || 0}
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        {shape.kind === "line" ? (
          <line x1="0" y1="50" x2="100" y2="50" stroke={stroke === "none" ? fill : shape.stroke} strokeWidth={shape.strokeWidth || 2} vectorEffect="non-scaling-stroke" />
        ) : null}
        {shape.kind === "draw" ? (
          <polyline
            points={(shape.points ?? []).map((point) => `${point.x * 100},${point.y * 100}`).join(" ")}
            fill="none"
            stroke={stroke === "none" ? fill : shape.stroke}
            strokeWidth={shape.strokeWidth || 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>
    );
  }

  return (
    <div
      className={ghost ? "pv-shape pv-shape-draft" : "pv-shape"}
      data-shape-id={ghost ? undefined : shape.id}
      data-selected={selected ? "true" : "false"}
      style={box}
      onClick={onSelectShape && !ghost ? () => onSelectShape(shape.id) : undefined}
    >
      {body}
      {shape.text ? (
        <div
          className="pv-shape-text"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 12px",
            color: shape.textColor ?? "#FFFFFF",
            fontSize: shape.fontSize ?? 16,
            fontWeight: shape.fontWeight ?? 500,
            textAlign: "center",
            lineHeight: 1.2,
            pointerEvents: ghost ? "none" : "auto",
          }}
        >
          <ShapeLabel shape={shape} onCommit={onText ? (text) => onText(shape.id, text) : undefined} />
        </div>
      ) : null}
      {selected && tool === "move" ? <ResizeHandles /> : null}
    </div>
  );
}

export function SitePreview({
  spec,
  pageId,
  selectedId,
  selectedPart,
  selectedShapeId,
  tool = "select",
  draft,
  guides,
  onSelectSection,
  onSelectShape,
  onShapeText,
  onTextChange,
  onNavigate,
}: Props) {
  const page = spec.pages.find((p) => p.id === pageId) ?? spec.pages[0];
  const vars = specToCssVars(spec) as unknown as CSSProperties;
  const backgroundAsset = assetFor(spec, "background");
  const surface = surfaceStyle(spec);

  const dynamicCss = `
.pv-sec[data-selected="true"], .pv-announce[data-selected="true"] { outline: 2px solid ${spec.colors.focus}; outline-offset: -2px; }
${onSelectSection ? ".pv .pv-sec, .pv .pv-announce { cursor: pointer; }" : ""}
@container (max-width: ${spec.responsive.tablet}px) {
  .pv-hero-grid, .pv-about-grid, .pv-foot-grid { grid-template-columns: minmax(0, 1fr); }
  .pv-cols-4, .pv-cols-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pv-bento { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pv-bento > * { grid-column: span 1; }
  .pv-bento > *:first-child, .pv-bento > *:nth-child(2) { grid-column: span 2; }
  .pv-hero { padding-top: calc(var(--section) * 0.85); }
  .pv-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container (max-width: ${spec.responsive.mobile}px) {
  .pv-sec { padding-block: var(--section-sm); }
  .pv-cols-4, .pv-cols-3, .pv-cols-2, .pv-gallery, .pv-bento { grid-template-columns: minmax(0, 1fr); }
  .pv-bento > * { grid-column: span 1 !important; }
  .pv-links { display: ${spec.responsive.mobileNav === "hidden" ? "none" : "flex"}; gap: 14px; font-size: var(--fs-eyebrow); flex-wrap: wrap; }
  .pv-nav .pv-wrap { flex-wrap: wrap; row-gap: 10px; }
  .pv-navcta { margin-left: auto; }
  .pv-sechead { flex-direction: column; align-items: flex-start; }
  .pv-hero-copy { max-width: none; }
  .pv-sec[data-hide-mobile="true"] { display: none; }
  .pv-stat b { font-size: var(--fs-h3); }
}
${spec.advanced.customCss}
`;

  const canvas = {
    tool,
    sectionId: selectedId ?? null,
    part: selectedPart ?? null,
    onText: onTextChange,
  };

  return (
    <CanvasState.Provider value={canvas}>
    <div
      className="pv"
      data-tool={tool}
      style={vars}
      data-grid={spec.layout.grid}
      data-card={spec.components.card}
      data-button={spec.components.button}
      data-input={spec.components.input}
      data-motion={spec.motion.style === "none" ? "none" : spec.motion.style}
      data-reduced={spec.motion.reducedMotion ? "true" : "false"}
      data-align={spec.layout.align}
      data-nav={spec.layout.nav}
    >
      <style>{dynamicCss}</style>
      {spec.effects.noise > 0 ? <div className="pv-noisetop" aria-hidden="true" /> : null}
      {surface ? <div className="pv-surface" aria-hidden="true" style={surface} /> : null}
      <div style={{ position: "relative", zIndex: 1 }}>
        {backgroundAsset ? (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `url(${backgroundAsset.dataUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: 0.14 + spec.effects.overlay / 100,
              zIndex: -1,
            }}
          />
        ) : null}
        <Nav spec={spec} page={page} onNavigate={onNavigate} />
        {page.sections
          .filter((s) => s.visible)
          .map((section, index) => renderBlock(spec, section, page, index, onSelectSection, selectedId))}
        <Footer spec={spec} />
      </div>
      <div className="pv-shapes" style={{ position: "absolute", inset: 0, zIndex: 4, pointerEvents: "none" }}>
        {(page.shapes ?? []).map((shape) => (
          <ShapeView
            key={shape.id}
            shape={shape}
            selected={selectedShapeId === shape.id}
            tool={tool}
            onSelectShape={onSelectShape}
            onText={onShapeText}
          />
        ))}
        {draft ? <ShapeView shape={draft} selected={false} tool="shape" ghost /> : null}
      </div>
      {guides ? (
        <div className="pv-guides" aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
          {guides.x.map((x) => (
            <span key={`gx${x}`} style={{ position: "absolute", left: x, top: 0, width: 1, height: "100%", background: "#2f6fed" }} />
          ))}
          {guides.y.map((y) => (
            <span key={`gy${y}`} style={{ position: "absolute", top: y, left: 0, height: 1, width: "100%", background: "#2f6fed" }} />
          ))}
        </div>
      ) : null}
      <div className="sr-only" aria-live="off">
        Preview of {page.name}. {page.sections.filter((s) => s.visible).length} sections.
      </div>
      <div style={{ display: "none" }}>{SECTION_NAMES[page.template] ?? page.template}</div>
    </div>
    </CanvasState.Provider>
  );
}
