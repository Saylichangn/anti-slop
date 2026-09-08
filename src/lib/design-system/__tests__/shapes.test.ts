import { describe, expect, test } from "bun:test";
import { BASE_SPEC } from "../defaults";
import { addShape, cornerRadius, createShape, removeShape, resizeBox, updateShape } from "../spec";

describe("resize from a handle", () => {
  const box = { dx: 100, dy: 100, w: 200, h: 100 };

  test("the east handle changes the width only", () => {
    expect(resizeBox(box, "e", 40, 0)).toEqual({ dx: 100, dy: 100, w: 240, h: 100 });
  });

  test("the west handle moves the left edge and keeps the right edge", () => {
    const next = resizeBox(box, "w", -40, 0);
    expect(next.dx).toBe(60);
    expect(next.w).toBe(240);
    expect(next.dx + next.w).toBe(300);
  });

  test("the south handle changes the height only", () => {
    expect(resizeBox(box, "s", 0, 30)).toEqual({ dx: 100, dy: 100, w: 200, h: 130 });
  });

  test("the north west corner moves both edges", () => {
    const next = resizeBox(box, "nw", -20, -10);
    expect(next).toEqual({ dx: 80, dy: 90, w: 220, h: 110 });
  });

  test("a box never gets smaller than 24px", () => {
    const next = resizeBox(box, "e", -500, 0);
    expect(next.w).toBe(24);
    const west = resizeBox(box, "w", 500, 0);
    expect(west.w).toBe(24);
    expect(west.dx).toBe(276);
  });
});

describe("corner radius", () => {
  test("uses one value, four corners, or a full ellipse", () => {
    const shape = createShape("rect", { x: 0, y: 0, w: 200, h: 60 }, "#000000");
    expect(cornerRadius(shape)).toBe("0px");
    expect(cornerRadius({ ...shape, radius: 12 })).toBe("12px");
    expect(cornerRadius({ ...shape, corners: { tl: 4, tr: 0, br: 12.4, bl: -2 } })).toBe("4px 0px 12px 0px");
    expect(cornerRadius({ ...shape, corners: { tl: 8, tr: 8, br: 8, bl: 8 } })).toBe("8px 8px 8px 8px");
    expect(cornerRadius({ ...shape, kind: "ellipse" })).toBe("50%");
  });
});

describe("drawn shapes", () => {
  const page = BASE_SPEC.pages[0];

  test("a shape keeps its kind, box and colour", () => {
    const shape = createShape("star", { x: 10.4, y: 20.6, w: 100, h: 80 }, "#FF0000");
    expect(shape.kind).toBe("star");
    expect(shape.x).toBe(10);
    expect(shape.y).toBe(21);
    expect(shape.fill).toBe("#FF0000");
    expect(shape.sides).toBe(5);
  });

  test("a shape is added to one page only", () => {
    const shape = createShape("rect", { x: 0, y: 0, w: 10, h: 10 }, "#000000");
    const next = addShape(BASE_SPEC, page.id, shape);
    expect(next.pages[0].shapes?.length).toBe(1);
    expect(next.pages[1].shapes).toBeUndefined();
  });

  test("update and remove work by id", () => {
    const shape = createShape("ellipse", { x: 0, y: 0, w: 10, h: 10 }, "#000000");
    const added = addShape(BASE_SPEC, page.id, shape);
    const moved = updateShape(added, page.id, shape.id, { x: 42, w: 240 });
    expect(moved.pages[0].shapes?.[0].x).toBe(42);
    expect(moved.pages[0].shapes?.[0].w).toBe(240);
    const removed = removeShape(moved, page.id, shape.id);
    expect(removed.pages[0].shapes).toEqual([]);
  });
});
