import { describe, expect, test } from "bun:test";
import { BASE_SPEC } from "../defaults";
import { DEFAULT_SECTION_LAYOUT, moveSectionTo, sectionLayout, updateBlockOffset } from "../spec";

const page = BASE_SPEC.pages[0];

describe("section placement", () => {
  test("a section without a layout uses the defaults", () => {
    const layout = sectionLayout(page.sections[0]);
    expect(layout.dx).toBe(0);
    expect(layout.dy).toBe(0);
    expect(layout.align).toBe("left");
    expect(layout.blocks).toEqual({});
  });

  test("a block offset adds to its own part only", () => {
    const moved = updateBlockOffset(page.sections[0], "heading", { dx: 40, dy: -8 });
    const layout = sectionLayout(moved);
    expect(layout.blocks.heading).toEqual({ dx: 40, dy: -8 });
    expect(layout.blocks.body).toBeUndefined();
    expect(layout.dx).toBe(0);
  });

  test("the default layout object is never changed", () => {
    const moved = updateBlockOffset(page.sections[0], "body", { dx: 12 });
    expect(moved.layout).not.toBe(DEFAULT_SECTION_LAYOUT);
    expect(DEFAULT_SECTION_LAYOUT.blocks).toEqual({});
    expect(sectionLayout(page.sections[0]).blocks).toEqual({});
  });

  test("a section can move to a new index", () => {
    const first = page.sections[0].id;
    const next = moveSectionTo(BASE_SPEC, page.id, first, 2);
    expect(next.pages[0].sections[2].id).toBe(first);
    expect(next.pages[0].sections.length).toBe(page.sections.length);
  });

  test("an index outside the page is clamped", () => {
    const last = page.sections[page.sections.length - 1].id;
    const next = moveSectionTo(BASE_SPEC, page.id, last, 99);
    expect(next.pages[0].sections[next.pages[0].sections.length - 1].id).toBe(last);
  });
});
