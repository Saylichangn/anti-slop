import { describe, expect, test } from "bun:test";
import { BASE_SPEC } from "../defaults";
import { INTERFACE_COMBINATIONS, INTERFACE_RECIPES } from "../interfaces";
import { PALETTES } from "../palettes";
import {
  PATTERN_COMBINATIONS,
  PATTERNS,
  TEXTURE_COMBINATIONS,
  patternBackground,
  surfaceColor,
  surfaceStyle,
  textureBackground,
} from "../surfaces";
import type { Spec } from "../types";

function clone(): Spec {
  return JSON.parse(JSON.stringify(BASE_SPEC)) as Spec;
}

describe("patterns", () => {
  test("tile patterns return an svg with a cell size", () => {
    const layer = patternBackground({ id: "dots", size: 24, weight: 1, color: "#000000", angle: 45, seed: 3 });
    expect(layer.image.startsWith('url("data:image/svg+xml')).toBe(true);
    expect(layer.size).toBe("24px 24px");
  });

  test("linear patterns return a repeating gradient and no fixed size", () => {
    const layer = patternBackground({ id: "diagonals", size: 16, weight: 2, color: "#FF0000", angle: 30, seed: 1 });
    expect(layer.image).toContain("repeating-linear-gradient(30deg");
    expect(layer.size).toBe("auto");
  });

  test("different seeds and generators produce different images", () => {
    const a = patternBackground({ id: "speckle", size: 24, weight: 1, color: "#000000", angle: 0, seed: 1 });
    const b = patternBackground({ id: "speckle", size: 24, weight: 1, color: "#000000", angle: 0, seed: 2 });
    const c = patternBackground({ id: "grid", size: 24, weight: 1, color: "#000000", angle: 0, seed: 1 });
    expect(a.image).not.toBe(b.image);
    expect(a.image).not.toBe(c.image);
  });

  test("textures return an svg filter tile", () => {
    const layer = textureBackground({ id: "grain", size: 240, color: "#FFFFFF", seed: 5, octaves: 3, contrast: 0.6 });
    expect(layer.image.startsWith('url("data:image/svg+xml')).toBe(true);
    expect(layer.image).toContain("feTurbulence");
  });
});

describe("surface layer", () => {
  test("no layer when the surface is none", () => {
    const spec = clone();
    expect(surfaceStyle(spec)).toBeNull();
  });

  test("a pattern layer carries its own properties", () => {
    const spec = clone();
    spec.effects.surface = { ...spec.effects.surface, kind: "pattern", generator: "waves", opacity: 20, blend: "multiply" };
    const style = surfaceStyle(spec);
    expect(style).not.toBeNull();
    expect(String(style?.backgroundImage)).toContain("data:image/svg+xml");
    expect(style?.opacity).toBe(0.2);
    expect(style?.mixBlendMode).toBe("multiply");
  });

  test("the tint follows the token it points at", () => {
    const spec = clone();
    spec.effects.surface.tint = "primary";
    expect(surfaceColor(spec)).toBe(spec.colors.primary);
    spec.effects.surface.tint = "custom";
    spec.effects.surface.customTint = "#123456";
    expect(surfaceColor(spec)).toBe("#123456");
  });

  test("the option counts match the generators", () => {
    expect(PATTERNS.length).toBe(16);
    expect(PATTERN_COMBINATIONS).toBe(16 * 10 * 5 * 4 * 10 * 4);
    expect(TEXTURE_COMBINATIONS).toBeGreaterThan(0);
  });
});

describe("palettes and interfaces", () => {
  test("every palette is complete and valid", () => {
    expect(PALETTES.length).toBeGreaterThanOrEqual(40);
    for (const palette of PALETTES) {
      for (const value of Object.values(palette.colors)) {
        expect(value).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  test("interface recipes all set components and shape", () => {
    expect(INTERFACE_RECIPES.length).toBe(12);
    for (const recipe of INTERFACE_RECIPES) {
      expect(recipe.patch.components).toBeDefined();
      expect(recipe.patch.shape).toBeDefined();
    }
    expect(INTERFACE_COMBINATIONS).toBeGreaterThan(500000);
  });
});
