import { contrastRatio, fixContrast, readableOn } from "./color";
import { SECTION_LIBRARY } from "./defaults";
import { mergeSpec } from "./spec";
import type { Section, Spec } from "./types";

export type IssueGroup = "anti-slop" | "accessibility" | "structure" | "seo";

export type Issue = {
  id: string;
  group: IssueGroup;
  severity: "high" | "medium" | "low";
  title: string;
  location: string;
  problem: string;
  why: string;
  fixLabel: string;
  /** Applied when the user accepts the recommendation. */
  patch?: Record<string, unknown>;
};

export type CheckStatus = "pass" | "fail" | "info" | "manual";

export type Check = {
  id: string;
  group: "accessibility" | "anti-slop" | "seo" | "structure";
  title: string;
  status: CheckStatus;
  detail: string;
};

export type Analysis = {
  checks: Check[];
  issues: Issue[];
};

const DENSITY_PADDING: Record<Spec["spacing"]["density"], number> = {
  compact: 8,
  comfortable: 12,
  spacious: 16,
};

function visibleSections(spec: Spec) {
  const home = spec.pages[0];
  return home ? home.sections.filter((s) => s.visible) : [];
}

function firstHeadingSection(spec: Spec): Section | undefined {
  return visibleSections(spec).find((s) => s.type === "hero") ?? visibleSections(spec)[0];
}

function families(spec: Spec): string[] {
  return Array.from(new Set([spec.typography.display, spec.typography.heading, spec.typography.body]));
}

function buttonHeight(spec: Spec): number {
  const line = spec.typography.bodySize * 1.2;
  return Math.round(line + spec.spacing.buttonPadding + DENSITY_PADDING[spec.spacing.density] / 2 + 4);
}

function placeholderSections(spec: Spec) {
  const pattern = /lorem ipsum|placeholder|tbd|your text here|sample text/i;
  const hits: { page: string; section: Section }[] = [];
  for (const page of spec.pages) {
    for (const section of page.sections) {
      const text = [section.heading, section.body, section.eyebrow, ...(section.items ?? []).flatMap((i) => [i.title, i.body])]
        .filter(Boolean)
        .join(" ");
      if (pattern.test(text)) hits.push({ page: page.name, section });
      if (!section.heading && !section.body && section.type !== "logos" && section.type !== "gallery") {
        hits.push({ page: page.name, section });
      }
    }
  }
  return hits;
}

function duplicateMap(spec: Spec) {
  const out: { page: string; type: string; count: number }[] = [];
  for (const page of spec.pages) {
    const counts = new Map<string, number>();
    for (const section of page.sections) {
      if (!section.visible) continue;
      counts.set(section.type, (counts.get(section.type) ?? 0) + 1);
    }
    for (const [type, count] of counts) {
      if (count > 1) out.push({ page: page.name, type, count });
    }
  }
  return out;
}

export function analyze(spec: Spec): Analysis {
  const c = spec.colors;
  const checks: Check[] = [];
  const issues: Issue[] = [];

  const push = (check: Check) => {
    checks.push(check);
    return check;
  };

  // ---------- Accessibility ----------
  const bodyContrast = contrastRatio(c.foreground, c.background);
  push({
    id: "contrast-body",
    group: "accessibility",
    title: "Body text contrast",
    status: bodyContrast >= 4.5 ? "pass" : "fail",
    detail: `${bodyContrast}:1 against the page background. WCAG AA needs 4.5:1.`,
  });
  if (bodyContrast < 4.5) {
    issues.push({
      id: "contrast-body",
      group: "accessibility",
      severity: "high",
      title: "Body text is too close to the background",
      location: "Global · colors.foreground on colors.background",
      problem: `Contrast is ${bodyContrast}:1.`,
      why: "Readers with low vision cannot separate the text from the page. This is the one failure that makes a page unusable.",
      fixLabel: `Set foreground to ${fixContrast(c.foreground, c.background)}`,
      patch: { colors: { foreground: fixContrast(c.foreground, c.background) } },
    });
  }

  const mutedContrast = contrastRatio(c.muted, c.background);
  push({
    id: "contrast-muted",
    group: "accessibility",
    title: "Secondary text contrast",
    status: mutedContrast >= 4.5 ? "pass" : "fail",
    detail: `${mutedContrast}:1. Secondary text needs the same 4.5:1 as body text when it carries meaning.`,
  });
  if (mutedContrast < 4.5) {
    issues.push({
      id: "contrast-muted",
      group: "accessibility",
      severity: "high",
      title: "Secondary text fails contrast",
      location: "Global · colors.muted on colors.background",
      problem: `Contrast is ${mutedContrast}:1.`,
      why: "Eyebrows, captions and item descriptions become unreadable, not merely quiet.",
      fixLabel: `Set muted to ${fixContrast(c.muted, c.background)}`,
      patch: { colors: { muted: fixContrast(c.muted, c.background) } },
    });
  }

  const linkContrast = contrastRatio(c.link, c.background);
  push({
    id: "contrast-link",
    group: "accessibility",
    title: "Link contrast",
    status: linkContrast >= 4.5 ? "pass" : "fail",
    detail: `${linkContrast}:1 for links on the page background.`,
  });
  if (linkContrast < 4.5) {
    issues.push({
      id: "contrast-link",
      group: "accessibility",
      severity: "medium",
      title: "Links do not stand out enough",
      location: "Global · colors.link",
      problem: `Contrast is ${linkContrast}:1.`,
      why: "Links must be distinguishable from body text by more than colour alone; a low ratio removes even the colour cue.",
      fixLabel: `Set link to ${fixContrast(c.link, c.background)}`,
      patch: { colors: { link: fixContrast(c.link, c.background) } },
    });
  }

  const focusContrast = contrastRatio(c.focus, c.background);
  const focusOnPrimary = contrastRatio(c.focus, c.primary);
  push({
    id: "focus-visible",
    group: "accessibility",
    title: "Focus indicator",
    status: focusContrast >= 3 || focusOnPrimary >= 3 ? "pass" : "fail",
    detail: `Focus colour ${c.focus} is ${focusContrast}:1 on the page and ${focusOnPrimary}:1 on primary controls. 3:1 is the minimum.`,
  });

  const btn = buttonHeight(spec);
  push({
    id: "touch-target",
    group: "accessibility",
    title: "Touch target size",
    status: btn >= 40 ? "pass" : "fail",
    detail: `Buttons compute to ${btn}px high from body size ${spec.typography.bodySize}px and button padding ${spec.spacing.buttonPadding}px. 40px is the floor.`,
  });
  if (btn < 40) {
    issues.push({
      id: "touch-target",
      group: "accessibility",
      severity: "medium",
      title: "Buttons are smaller than a fingertip",
      location: `Global · spacing.buttonPadding ${spec.spacing.buttonPadding}px`,
      problem: `Computed button height is ${btn}px.`,
      why: "Under 40px, people miss the target on a phone. This is a functional problem, not a style preference.",
      fixLabel: "Increase button padding to reach 40px",
      patch: { spacing: { buttonPadding: spec.spacing.buttonPadding + (40 - btn) + 2 } },
    });
  }

  push({
    id: "reduced-motion",
    group: "accessibility",
    title: "Reduced motion respected",
    status: spec.motion.style === "none" || spec.motion.reducedMotion ? "pass" : "fail",
    detail: spec.motion.style === "none"
      ? "Animation is off, so no reduced-motion fallback is needed."
      : spec.motion.reducedMotion
        ? "prefers-reduced-motion is honoured in the preview and in the export rules."
        : "Animation is on and reduced motion is not honoured.",
  });
  if (spec.motion.style !== "none" && !spec.motion.reducedMotion) {
    issues.push({
      id: "reduced-motion",
      group: "accessibility",
      severity: "medium",
      title: "Motion ignores the reduced-motion setting",
      location: "Motion laboratory · reducedMotion",
      problem: "The site animates for every visitor.",
      why: "Some people become dizzy or unwell from movement. The preference exists for them.",
      fixLabel: "Respect prefers-reduced-motion",
      patch: { motion: { reducedMotion: true } },
    });
  }

  push({
    id: "heading-h1",
    group: "accessibility",
    title: "One page heading",
    status: firstHeadingSection(spec) ? "pass" : "fail",
    detail: firstHeadingSection(spec)
      ? `The first visible section of ${spec.pages[0]?.name} renders the page h1, and lower sections use h2 and h3.`
      : "No visible section renders a page heading.",
  });

  const missingAlt = spec.assets.filter((a) => !a.alt.trim());
  push({
    id: "alt-text",
    group: "accessibility",
    title: "Image alt text",
    status: spec.assets.length === 0 ? "info" : missingAlt.length === 0 ? "pass" : "fail",
    detail:
      spec.assets.length === 0
        ? "No images uploaded yet. Add images in the Image laboratory; empty alt text is checked when you do."
        : `${spec.assets.length - missingAlt.length} of ${spec.assets.length} images have alt text.`,
  });
  if (missingAlt.length > 0) {
    issues.push({
      id: "alt-text",
      group: "accessibility",
      severity: "high",
      title: "Images without alt text",
      location: `Image laboratory · ${missingAlt.map((a) => a.name).join(", ")}`,
      problem: `${missingAlt.length} image(s) have no description.`,
      why: "A screen reader will read the file name, or nothing. Blind users lose the content.",
      fixLabel: "Add a description to each image",
      patch: {
        assets: spec.assets.map((a) =>
          a.alt.trim() ? a : { ...a, alt: `Image assigned to ${a.assignTo || "the page"}` },
        ),
      },
    });
  }

  // ---------- Anti-slop ----------
  const radii = [spec.shape.card, spec.shape.button, spec.shape.input];
  const uniformRadii = new Set(radii).size === 1 && radii[0] >= 12;
  push({
    id: "radius-uniform",
    group: "anti-slop",
    title: "Shape hierarchy",
    status: uniformRadii ? "fail" : "pass",
    detail: `Card ${spec.shape.card}px, button ${spec.shape.button}px, input ${spec.shape.input}px.`,
  });
  if (uniformRadii) {
    issues.push({
      id: "radius-uniform",
      group: "anti-slop",
      severity: "low",
      title: "Every component has the same large corner",
      location: `Shape laboratory · card ${spec.shape.card}px / button ${spec.shape.button}px / input ${spec.shape.input}px`,
      problem: "Cards, buttons and inputs share one value, and it is large.",
      why: "One radius everywhere flattens hierarchy; it is also the most recognisable tell of a generated page. Distinction reads as intent.",
      fixLabel: "Give cards, buttons and inputs separate radii",
      patch: { shape: { card: 4, button: 6, input: 4 } },
    });
  }

  push({
    id: "gradient-budget",
    group: "anti-slop",
    title: "Gradient and glow budget",
    status: spec.effects.glow <= 80 ? "pass" : "fail",
    detail: `Background mode ${spec.effects.background}, glow ${spec.effects.glow}px.`,
  });
  if (spec.effects.glow > 80) {
    issues.push({
      id: "gradient-budget",
      group: "anti-slop",
      severity: "low",
      title: "The glow competes with the content",
      location: "Effects laboratory · glow",
      problem: `Glow is ${spec.effects.glow}px on primary surfaces.`,
      why: "A large glow lowers local contrast and pulls the eye away from the heading. Light should support the text, not sit on top of it.",
      fixLabel: "Reduce the glow to 40px",
      patch: { effects: { glow: 40 } },
    });
  }

  push({
    id: "animation-restraint",
    group: "anti-slop",
    title: "Animation restraint",
    status: spec.motion.style === "expressive" && spec.motion.scope === "all" ? "fail" : "pass",
    detail: `Style ${spec.motion.style}, applied to ${spec.motion.scope}.`,
  });
  if (spec.motion.style === "expressive" && spec.motion.scope === "all") {
    issues.push({
      id: "animation-restraint",
      group: "anti-slop",
      severity: "medium",
      title: "Animation runs on every section",
      location: "Motion laboratory · scope",
      problem: "Expressive motion is applied to all sections.",
      why: "When everything moves, nothing signals importance; motion stops meaning. Keep it where it guides attention.",
      fixLabel: "Limit motion to the hero",
      patch: { motion: { scope: "hero" } },
    });
  }

  const fams = families(spec);
  push({
    id: "type-families",
    group: "anti-slop",
    title: "Type family count",
    status: fams.length > 3 ? "fail" : "pass",
    detail: `${fams.length} families in use: ${fams.join(", ")}.`,
  });
  if (fams.length > 3) {
    issues.push({
      id: "type-families",
      group: "anti-slop",
      severity: "medium",
      title: "Too many typefaces",
      location: "Typography laboratory",
      problem: `${fams.length} families drive display, heading and body text.`,
      why: "Each new family adds a visual voice with no job. Two is usually enough: one for structure, one for reading.",
      fixLabel: `Use ${spec.typography.display} for headings too`,
      patch: { typography: { heading: spec.typography.display } },
    });
  }

  push({
    id: "measure",
    group: "anti-slop",
    title: "Reading measure",
    status: spec.typography.textWidth >= 45 && spec.typography.textWidth <= 80 ? "pass" : "fail",
    detail: `${spec.typography.textWidth}ch. Comfortable range is 45–80ch.`,
  });
  if (spec.typography.textWidth < 45 || spec.typography.textWidth > 80) {
    issues.push({
      id: "measure",
      group: "anti-slop",
      severity: "low",
      title: "Paragraph width is outside the reading range",
      location: `Typography laboratory · text width ${spec.typography.textWidth}ch`,
      problem: `Body text is set to ${spec.typography.textWidth}ch.`,
      why: "Longer lines lose the return sweep; shorter lines break rhythm. Both slow reading.",
      fixLabel: "Set the measure to 62ch",
      patch: { typography: { textWidth: 62 } },
    });
  }

  const spacingValues = [spec.spacing.section, spec.spacing.sectionMobile, spec.spacing.cardPadding];
  const offGrid = spacingValues.filter((v) => v % 4 !== 0);
  push({
    id: "spacing-scale",
    group: "anti-slop",
    title: "Spacing on a 4px scale",
    status: offGrid.length === 0 ? "pass" : "fail",
    detail: offGrid.length === 0 ? "Section, mobile section and card padding all land on 4px steps." : `Off-scale values: ${offGrid.join(", ")}.`,
  });
  if (offGrid.length > 0) {
    issues.push({
      id: "spacing-scale",
      group: "anti-slop",
      severity: "low",
      title: "Spacing values are off the scale",
      location: "Spacing laboratory",
      problem: `These values do not land on 4px: ${offGrid.join(", ")}.`,
      why: "An irregular scale is felt as untidiness even when nobody can name it. Small sums of arbitrary values are how a page starts to drift.",
      fixLabel: "Round spacing to the 4px scale",
      patch: {
        spacing: {
          section: Math.round(spec.spacing.section / 4) * 4,
          sectionMobile: Math.round(spec.spacing.sectionMobile / 4) * 4,
          cardPadding: Math.round(spec.spacing.cardPadding / 4) * 4,
        },
      },
    });
  }

  const duplicates = duplicateMap(spec);
  push({
    id: "repeated-sections",
    group: "anti-slop",
    title: "Repeated sections",
    status: duplicates.length === 0 ? "pass" : "fail",
    detail: duplicates.length === 0 ? "No section type repeats on a page." : duplicates.map((d) => `${d.page}: ${d.type} ×${d.count}`).join(" · "),
  });
  if (duplicates.length > 0) {
    issues.push({
      id: "repeated-sections",
      group: "anti-slop",
      severity: "medium",
      title: "A section type repeats on one page",
      location: duplicates.map((d) => `${d.page} · ${SECTION_LIBRARY[d.type as keyof typeof SECTION_LIBRARY]?.label ?? d.type}`).join(", "),
      problem: "The same section appears more than once.",
      why: "Repetition adds length without adding information. Readers stop reading and start scrolling.",
      fixLabel: "Keep the first of each type",
      patch: { __removeDuplicateSections: true },
    });
  }

  const longestPage = spec.pages.reduce((max, p) => (p.sections.filter((s) => s.visible).length > max.count ? { page: p.name, count: p.sections.filter((s) => s.visible).length } : max), { page: "", count: 0 });
  push({
    id: "section-count",
    group: "anti-slop",
    title: "Page length",
    status: longestPage.count <= 10 ? "pass" : "fail",
    detail: `Longest page is ${longestPage.page} with ${longestPage.count} visible sections.`,
  });
  if (longestPage.count > 10) {
    issues.push({
      id: "section-count",
      group: "anti-slop",
      severity: "low",
      title: "A page carries more sections than it needs",
      location: `${longestPage.page} · ${longestPage.count} visible sections`,
      problem: "The page asks for more attention than it has content for.",
      why: "Every added section dilutes the one below it. Overlong generated pages are usually padded, not structured.",
      fixLabel: "Hide the last two non-hero sections",
      patch: { __trimLongestPage: true },
    });
  }

  const placeholders = placeholderSections(spec);
  push({
    id: "placeholder-copy",
    group: "anti-slop",
    title: "Placeholder copy",
    status: placeholders.length === 0 ? "pass" : "fail",
    detail: placeholders.length === 0 ? "No lorem, TBD or empty headings found." : `${placeholders.length} section(s) contain placeholder or empty copy.`,
  });
  if (placeholders.length > 0) {
    issues.push({
      id: "placeholder-copy",
      group: "anti-slop",
      severity: "medium",
      title: "Placeholder text is still in the document",
      location: placeholders.map((h) => `${h.page} · ${SECTION_LIBRARY[h.section.type].label}`).join(", "),
      problem: "Sections contain lorem ipsum, TBD, or no heading at all.",
      why: "Placeholder copy hides the real content problem. It also survives into the export and the generated site.",
      fixLabel: "Replace with a working draft heading",
      patch: { __fillPlaceholderCopy: true },
    });
  }

  push({
    id: "icon-family",
    group: "anti-slop",
    title: "One icon family",
    status: spec.icons.mixLibraries ? "fail" : "pass",
    detail: spec.icons.mixLibraries ? "Mixed icon libraries are enabled." : `${spec.icons.library}, ${spec.icons.style}, ${spec.icons.stroke}px stroke.`,
  });
  if (spec.icons.mixLibraries) {
    issues.push({
      id: "icon-family",
      group: "anti-slop",
      severity: "low",
      title: "Icons come from more than one library",
      location: "Icon laboratory · mix libraries",
      problem: "Mixed families are enabled.",
      why: "Stroke weights and corner shapes differ between families. The mismatch is visible at a glance even when the cause is not.",
      fixLabel: `Use ${spec.icons.library} only`,
      patch: { icons: { mixLibraries: false } },
    });
  }

  // ---------- SEO ----------
  const titleLength = spec.seo.title.trim().length;
  push({
    id: "seo-title",
    group: "seo",
    title: "Page title length",
    status: titleLength >= 20 && titleLength <= 60 ? "pass" : "fail",
    detail: `${titleLength} characters. Aim for 20–60.`,
  });
  if (titleLength < 20 || titleLength > 60) {
    issues.push({
      id: "seo-title",
      group: "seo",
      severity: "low",
      title: "Title tag length is out of range",
      location: `SEO laboratory · title (${titleLength} characters)`,
      problem: "The title is either truncated in search results or too thin to describe the page.",
      why: "The title is the first thing a searcher reads. It needs the brand and the subject.",
      fixLabel: "Build a title from the project name and purpose",
      patch: { seo: { title: `${spec.brief.name} — ${spec.brief.purpose}`.slice(0, 60).trim() } },
    });
  }

  const descLength = spec.seo.description.trim().length;
  push({
    id: "seo-description",
    group: "seo",
    title: "Meta description length",
    status: descLength >= 50 && descLength <= 160 ? "pass" : "fail",
    detail: `${descLength} characters. Aim for 50–160.`,
  });
  if (descLength < 50 || descLength > 160) {
    issues.push({
      id: "seo-description",
      group: "seo",
      severity: "low",
      title: "Meta description length is out of range",
      location: `SEO laboratory · description (${descLength} characters)`,
      problem: "Search engines will rewrite the description.",
      why: "An explicit description is the one place you can state the offer in your own words.",
      fixLabel: "Write a description from the brief",
      patch: { seo: { description: `${spec.brief.purpose}. For ${spec.brief.audience}.`.slice(0, 158).trim() } },
    });
  }

  push({
    id: "seo-canonical",
    group: "seo",
    title: "Canonical URL",
    status: spec.seo.canonical.startsWith("http") ? "pass" : "fail",
    detail: spec.seo.canonical || "No canonical URL set.",
  });
  push({
    id: "seo-robots",
    group: "seo",
    title: "Robots directive",
    status: "info",
    detail: spec.seo.robots,
  });
  push({
    id: "seo-og-image",
    group: "seo",
    title: "Open Graph image",
    status: spec.seo.ogImage ? "pass" : "manual",
    detail: spec.seo.ogImage ? "An image is set for link previews." : "No image set. Upload one in the Image laboratory and assign it to link previews.",
  });
  push({
    id: "seo-headings",
    group: "seo",
    title: "Semantic headings",
    status: "pass",
    detail: "The preview renders one h1 per page, section headings as h2, and card titles as h3.",
  });

  // ---------- Structure ----------
  const badPaths = spec.pages.filter((p) => !p.path.startsWith("/"));
  push({
    id: "page-paths",
    group: "structure",
    title: "Page paths",
    status: badPaths.length === 0 ? "pass" : "fail",
    detail: badPaths.length === 0 ? spec.pages.map((p) => p.path).join(" · ") : `Bad paths: ${badPaths.map((p) => p.path).join(", ")}`,
  });
  push({
    id: "page-links",
    group: "structure",
    title: "Navigation targets",
    status: spec.layout.navItems.every((item) => spec.pages.some((p) => p.name.toLowerCase().includes(item.toLowerCase()) || item.toLowerCase().includes(p.name.toLowerCase()))) ? "pass" : "info",
    detail: `${spec.layout.navItems.length} nav items point at ${spec.pages.length} pages. Items without a matching page are still rendered as anchors.`,
  });
  push({
    id: "empty-page",
    group: "structure",
    title: "Pages with content",
    status: spec.pages.every((p) => p.sections.some((s) => s.visible)) ? "pass" : "fail",
    detail: spec.pages.map((p) => `${p.name} (${p.sections.filter((s) => s.visible).length})`).join(" · "),
  });

  return { checks, issues };
}

/** Apply an accepted recommendation. Returns the spec unchanged for unknown ids. */
export function resolveIssue(issue: Issue, spec: Spec): Spec {
  if (!issue.patch) return spec;
  const patch = { ...issue.patch };

  if (patch.__removeDuplicateSections) {
    const pages = spec.pages.map((page) => {
      const seen = new Set<string>();
      return {
        ...page,
        sections: page.sections.map((s) => {
          if (!s.visible) return s;
          if (seen.has(s.type)) return { ...s, visible: false };
          seen.add(s.type);
          return s;
        }),
      };
    });
    return mergeSpec({ ...spec, pages }, {});
  }

  if (patch.__trimLongestPage) {
    const longest = spec.pages.reduce((best, p) => (p.sections.filter((s) => s.visible).length > best.count ? { id: p.id, count: p.sections.filter((s) => s.visible).length } : best), { id: "", count: 0 });
    const pages = spec.pages.map((page) => {
      if (page.id !== longest.id) return page;
      const candidates = page.sections.filter((s) => s.visible && s.type !== "hero");
      const toHide = new Set(candidates.slice(-2).map((s) => s.id));
      return { ...page, sections: page.sections.map((s) => (toHide.has(s.id) ? { ...s, visible: false } : s)) };
    });
    return { ...spec, pages };
  }

  if (patch.__fillPlaceholderCopy) {
    const pages = spec.pages.map((page) => ({
      ...page,
      sections: page.sections.map((s) => {
        const label = SECTION_LIBRARY[s.type].label;
        const badHeading = !s.heading || /lorem ipsum|placeholder|tbd|your text here|sample text/i.test(s.heading);
        if (!badHeading) return s;
        return {
          ...s,
          heading: s.heading && !/lorem i|placeholder|tbd/i.test(s.heading) ? s.heading : `${label} for ${spec.brief.name}`,
          body: s.body || SECTION_LIBRARY[s.type].description,
        };
      }),
    }));
    return { ...spec, pages };
  }

  for (const key of ["__removeDuplicateSections", "__trimLongestPage", "__fillPlaceholderCopy"]) {
    delete patch[key];
  }
  return mergeSpec(spec, patch);
}

export function scoreSummary(analysis: Analysis) {
  const scored = analysis.checks.filter((c) => c.status === "pass" || c.status === "fail");
  const passed = scored.filter((c) => c.status === "pass").length;
  return {
    passed,
    total: scored.length,
    ratio: scored.length === 0 ? 0 : Math.round((passed / scored.length) * 100),
    manual: analysis.checks.filter((c) => c.status === "manual").length,
    issues: analysis.issues.length,
  };
}

/** Used by the export to state the text colour that is guaranteed to sit on the primary fill. */
export function primaryTextColor(spec: Spec): string {
  return readableOn(spec.colors.primary);
}
