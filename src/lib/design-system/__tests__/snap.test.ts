import { describe, expect, test } from "bun:test";
import { snapMove, snapResize, snapValue } from "../snap";

describe("snapValue", () => {
  test("takes a target line that is within the threshold", () => {
    expect(snapValue(103, [0, 100, 500])).toEqual({ value: 100, line: 100 });
  });

  test("leaves the value alone when nothing is near", () => {
    expect(snapValue(140, [0, 100])).toEqual({ value: 140, line: null });
  });
});

describe("snapMove", () => {
  const targets = { x: [0, 400, 800], y: [0, 300, 900] };

  test("the left edge snaps to a guide", () => {
    const result = snapMove({ x: 396, y: 100, w: 200, h: 100 }, targets);
    expect(result.dx).toBe(4);
    expect(result.guides.x).toEqual([400]);
  });

  test("the middle snaps to a guide", () => {
    // box centre at 798, page middle 800
    const result = snapMove({ x: 698, y: 100, w: 200, h: 100 }, { x: [800], y: [] });
    expect(result.dx).toBe(2);
    expect(result.guides.x).toEqual([800]);
  });

  test("both axes can snap at the same time", () => {
    const result = snapMove({ x: 397, y: 903, w: 100, h: 50 }, targets);
    expect(result.dx).toBe(3);
    expect(result.dy).toBe(-3);
    expect(result.guides.y).toEqual([900]);
  });

  test("a far box does not move", () => {
    const result = snapMove({ x: 210, y: 500, w: 100, h: 50 }, targets);
    expect(result.dx).toBe(0);
    expect(result.dy).toBe(0);
    expect(result.guides).toEqual({ x: [], y: [] });
  });
});

describe("snapResize", () => {
  const targets = { x: [0, 640], y: [0, 480] };

  test("the east edge snaps and the width follows", () => {
    const result = snapResize({ dx: 400, dy: 100, w: 236, h: 120 }, "e", targets);
    expect(result.box.dx).toBe(400);
    expect(result.box.w).toBe(240);
    expect(result.guides.x).toEqual([640]);
  });

  test("the west edge snaps and the dx moves", () => {
    const result = snapResize({ dx: 3, dy: 100, w: 200, h: 120 }, "w", targets);
    expect(result.box.dx).toBe(0);
    expect(result.box.w).toBe(203);
  });

  test("the south edge snaps", () => {
    const result = snapResize({ dx: 100, dy: 300, w: 200, h: 176 }, "s", targets);
    expect(result.box.h).toBe(180);
    expect(result.guides.y).toEqual([480]);
  });

  test("the smallest size still wins over a snap", () => {
    const result = snapResize({ dx: 0, dy: 0, w: 20, h: 50 }, "e", { x: [2], y: [] });
    expect(result.box.w).toBe(24);
  });
});
