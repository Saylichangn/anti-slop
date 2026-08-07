import type { Metadata } from "next";
import { Studio } from "@/components/studio/Studio";
import { generationStatus } from "@/lib/generation/status";

export const metadata: Metadata = {
  title: "Studio — Anti-Slop",
  description: "Design the site in one place, then hand the specification to a coding agent.",
};

export default function StudioPage() {
  const status = generationStatus();
  return <Studio status={status} />;
}
