import { describe, expect, test } from "bun:test";
import { contrastRatio, fixContrast, normalizeHex } from "../color";
import { analyze, resolveIssue } from "../analyze";
import { BASE_SPEC, createSection } from "../defaults";
import { handoff } from "../handoff";
import { applyTheme, mergeSpec, validateSpec } from "../spec";
import { THEMES } from "../themes";
import { specToCssVars } from "../tokens";
import type { Spec } from "../types";

function clone(): Spec {
  return JSON.parse(JSON.stringify(BASE_SPEC)) as Spec;
}

describe("colour", () => {
  test("black on white is 21:1", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBe(21);
  });

  test("short hex expands", () => {
    expect(normalizeHex("#fff")).toBe("#FFFFFF");
  });

  test("fixContrast reaches the target", () => {
    const fixed = fixContrast("#333333", "#111111", 4.5);
    expect(contrastRatio(fixed, "#111111")).toBeGreaterThanOrEqual(4.5);
  });
});

describe("specification", () => {
  test("merge keeps values that the patch does not mention", () => {
    const spec = clone();
    const next = mergeSpec(spec, { colors: { primary: "#FF0000" } });
    expect(next.colors.primary).toBe("#FF0000");
    expect(next.colors.background).toBe(spec.colors.background);
    expect(next.pages).toBe(spec.pages);
  });

  test("arrays are replaced, not merged", () => {
    const spec = clone();
    const next = mergeSpec(spec, { layout: { navItems: ["Only"] } });
    expect(next.layout.navItems).toEqual(["Only"]);
  });

  test("every theme applies its own colours and keeps the pages", () => {
    const spec = clone();
    for (const theme of THEMES) {
      const next = applyTheme(spec, theme);
      expect(next.pages.length).toBe(spec.pages.length);
      expect(next.theme.id).toBe(theme.id);
      expect(next.colors.background).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  test("validation rejects a broken document", () => {
    expect(validateSpec({ version: 1 })).toBe(false);
    expect(validateSpec(clone())).toBe(true);
  });
});

describe("tokens", () => {
  test("tokens follow the specification", () => {
    const spec = clone();
    spec.colors.primary = "#123456";
    spec.shape.button = 2;
    spec.typography.body = "Fraunces";
    const vars = specToCssVars(spec);
    expect(vars["--primary"]).toBe("#123456");
    expect(vars["--r-btn"]).toBe("2px");
    expect(vars["--f-body"]).toContain("Fraunces");
  });
});

describe("analysis", () => {
  test("finds the contrast failure and the fix repairs it", () => {
    const spec = clone();
    spec.colors.foreground = "#111111";
    spec.colors.background = "#0E0E0E";
    const { issues, checks } = analyze(spec);
    const issue = issues.find((i) => i.id === "contrast-body");
    expect(issue).toBeDefined();
    const failing = checks.find((c) => c.id === "contrast-body");
    expect(failing?.status).toBe("fail");

    const fixed = resolveIssue(issue!, spec);
    expect(contrastRatio(fixed.colors.foreground, fixed.colors.background)).toBeGreaterThanOrEqual(4.5);
  });

  test("flags one large radius used everywhere", () => {
    const spec = clone();
    spec.shape.card = 20;
    spec.shape.button = 20;
    spec.shape.input = 20;
    const issue = analyze(spec).issues.find((i) => i.id === "radius-uniform");
    expect(issue).toBeDefined();
    const fixed = resolveIssue(issue!, spec);
    expect(new Set([fixed.shape.card, fixed.shape.button, fixed.shape.input]).size).toBeGreaterThan(1);
  });

  test("repeated sections are found and hidden by the fix", () => {
    const spec = clone();
    spec.pages[0].sections.push(createSection("features"));
    const issue = analyze(spec).issues.find((i) => i.id === "repeated-sections");
    expect(issue).toBeDefined();
    const fixed = resolveIssue(issue!, spec);
    const visibleFeatures = fixed.pages[0].sections.filter((s) => s.type === "features" && s.visible);
    expect(visibleFeatures.length).toBe(1);
  });

  test("placeholder copy is reported", () => {
    const spec = clone();
    spec.pages[0].sections[1].heading = "Lorem ipsum dolor";
    expect(analyze(spec).issues.some((i) => i.id === "placeholder-copy")).toBe(true);
  });
});

describe("handoff", () => {
  test("summary names the theme and the chips carry the selections", () => {
    const spec = clone();
    const brief = handoff(spec);
    expect(brief.summary).toContain(spec.theme.name);
    expect(brief.chips.length).toBeGreaterThan(10);
    expect(brief.prompt).toContain("Binding design specification");
    expect(brief.prompt).toContain(spec.colors.primary);
    expect(brief.prompt).toContain("Machine-readable specification");
  });

  test("two different themes produce different briefs", () => {
    const first = applyTheme(clone(), THEMES[0]);
    const second = applyTheme(clone(), THEMES.find((t) => t.id === "brutalism")!);
    expect(handoff(first).prompt).not.toBe(handoff(second).prompt);
    expect(handoff(first).summary).not.toBe(handoff(second).summary);
  });

  test("the embedded JSON parses", () => {
    const prompt = handoff(clone()).prompt;
    const start = prompt.indexOf("```json") + 7;
    const end = prompt.lastIndexOf("```");
    const parsed = JSON.parse(prompt.slice(start, end));
    expect(parsed.colors.primary).toBe(BASE_SPEC.colors.primary);
    expect(Array.isArray(parsed.pages)).toBe(true);
  });
});
