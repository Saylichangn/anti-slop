import { BASE_SPEC } from "./defaults";
import { mergeSpec, validateSpec } from "./spec";
import type { Spec } from "./types";

const KEY = "anti-slop.project.v2";

export type SaveMeta = { savedAt: number; version: number };

export function loadSpec(): Spec | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!validateSpec(parsed)) return null;
    // deep merge, so older saved projects gain any new specification fields
    return mergeSpec(structuredClone(BASE_SPEC), parsed as Spec);
  } catch {
    return null;
  }
}

export function saveSpec(spec: Spec): SaveMeta {
  const meta = { savedAt: Date.now(), version: spec.version };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(spec));
    } catch {
      // Storage can be full or blocked. The studio keeps working in memory.
    }
  }
  return meta;
}

export function clearSpec(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
}

export function downloadFile(name: string, content: string, type = "text/plain"): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadBlob(name: string, data: Blob | Uint8Array, type = "application/octet-stream"): void {
  const blob = data instanceof Blob ? data : new Blob([data as BlobPart], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
