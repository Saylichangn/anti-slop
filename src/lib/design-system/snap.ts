import type { Handle } from "./spec";

export type SnapTargets = { x: number[]; y: number[] };
export type Guides = { x: number[]; y: number[] };

/** Snap one value to the closest target line, if it is close enough. */
export function snapValue(
  value: number,
  targets: number[],
  threshold = 6,
): { value: number; line: number | null } {
  let line: number | null = null;
  let best = threshold + 1;
  for (const target of targets) {
    const distance = Math.abs(target - value);
    if (distance < best) {
      best = distance;
      line = target;
    }
  }
  return line === null ? { value, line } : { value: line, line };
}

/** Snap a moving box by its left, centre or right edge, and its top, middle or bottom edge. */
export function snapMove(
  box: { x: number; y: number; w: number; h: number },
  targets: SnapTargets,
  threshold = 6,
): { dx: number; dy: number; guides: Guides } {
  const guides: Guides = { x: [], y: [] };
  let dx = 0;
  let dy = 0;

  let bestX = threshold + 1;
  let lineX: number | null = null;
  for (const edge of [box.x, box.x + box.w / 2, box.x + box.w]) {
    for (const target of targets.x) {
      const distance = Math.abs(target - edge);
      if (distance < bestX) {
        bestX = distance;
        dx = target - edge;
        lineX = target;
      }
    }
  }
  if (bestX <= threshold && dx !== 0 && lineX !== null) guides.x.push(lineX);

  let bestY = threshold + 1;
  let lineY: number | null = null;
  for (const edge of [box.y, box.y + box.h / 2, box.y + box.h]) {
    for (const target of targets.y) {
      const distance = Math.abs(target - edge);
      if (distance < bestY) {
        bestY = distance;
        dy = target - edge;
        lineY = target;
      }
    }
  }
  if (bestY <= threshold && dy !== 0 && lineY !== null) guides.y.push(lineY);

  if (bestX > threshold) dx = 0;
  if (bestY > threshold) dy = 0;
  return { dx, dy, guides };
}

/** Snap the edge you are dragging. Only that edge can move. */
export function snapResize(
  box: { dx: number; dy: number; w: number; h: number },
  handle: Handle,
  targets: SnapTargets,
  threshold = 6,
  min = 24,
): { box: { dx: number; dy: number; w: number; h: number }; guides: Guides } {
  let { dx, dy, w, h } = box;
  const right = dx + w;
  const bottom = dy + h;
  const guides: Guides = { x: [], y: [] };

  if (handle.includes("e")) {
    const snapped = snapValue(right, targets.x, threshold);
    w = snapped.value - dx;
    if (snapped.line !== null) guides.x.push(snapped.line);
  }
  if (handle.includes("w")) {
    const snapped = snapValue(dx, targets.x, threshold);
    dx = snapped.value;
    w = right - dx;
    if (snapped.line !== null) guides.x.push(snapped.line);
  }
  if (handle.includes("s")) {
    const snapped = snapValue(bottom, targets.y, threshold);
    h = snapped.value - dy;
    if (snapped.line !== null) guides.y.push(snapped.line);
  }
  if (handle.includes("n")) {
    const snapped = snapValue(dy, targets.y, threshold);
    dy = snapped.value;
    h = bottom - dy;
    if (snapped.line !== null) guides.y.push(snapped.line);
  }

  if (w < min) {
    if (handle.includes("w")) dx = right - min;
    w = min;
  }
  if (h < min) {
    if (handle.includes("n")) dy = bottom - min;
    h = min;
  }

  return {
    box: { dx: Math.round(dx), dy: Math.round(dy), w: Math.round(w), h: Math.round(h) },
    guides,
  };
}
