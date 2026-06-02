import { NextResponse } from "next/server";
import { handoff } from "@/lib/design-system/handoff";
import { validateSpec } from "@/lib/design-system/spec";
import type { Spec } from "@/lib/design-system/types";
import { generationStatus } from "@/lib/generation/status";

export const runtime = "nodejs";

/**
 * Draft one HTML document from the design specification.
 * Returns 503 with a clear code when the model key is not set.
 */
export async function POST(request: Request) {
  const status = generationStatus();
  if (!status.configured) {
    return NextResponse.json(
      {
        code: "not_configured",
        message: `Drafting needs ${status.envVar}. Add it to .env.local and restart the server.`,
        envVar: status.envVar,
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "bad_request", message: "The request body is not JSON." }, { status: 400 });
  }

  const spec = (body as { spec?: unknown })?.spec;
  if (!validateSpec(spec)) {
    return NextResponse.json({ code: "bad_spec", message: "The design specification did not validate." }, { status: 422 });
  }

  const brief = handoff(spec as Spec);
  const key = process.env.ANTHROPIC_API_KEY as string;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: status.model,
        max_tokens: 8000,
        system:
          "You write one self-contained HTML document (inline CSS in a style element, inline SVG only, no external scripts) that follows a design specification exactly. Return only the document, starting with <!DOCTYPE html>.",
        messages: [{ role: "user", content: brief.prompt }],
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { code: "provider_error", message: `The model API returned ${response.status}.`, detail: text.slice(0, 500) },
        { status: 502 },
      );
    }

    const data = (await response.json()) as { content?: { type: string; text?: string }[] };
    const html = (data.content ?? [])
      .filter((part) => part.type === "text")
      .map((part) => part.text ?? "")
      .join("\n");

    if (!html.trim()) {
      return NextResponse.json({ code: "empty", message: "The model returned no document." }, { status: 502 });
    }

    return NextResponse.json({ html });
  } catch (error) {
    return NextResponse.json(
      { code: "network", message: "Could not reach the model API.", detail: String(error).slice(0, 300) },
      { status: 502 },
    );
  }
}
