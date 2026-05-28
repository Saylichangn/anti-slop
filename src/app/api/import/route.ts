import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BYTES = 1_500_000;

function blocked(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return true;
  if (host === "0.0.0.0" || host === "[::1]" || host === "::1") return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^169\.254\./.test(host)) return true;
  if (/^192\.168\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return true;
  return false;
}

/**
 * Fetch one public page so the studio can parse it.
 * The client never sees a server fetch error as an empty page: the route explains the failure.
 */
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("url");
  if (!raw) {
    return NextResponse.json({ code: "no_url", message: "Add a URL." }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return NextResponse.json({ code: "bad_url", message: "That is not a valid URL." }, { status: 400 });
  }

  if (!/^https?:$/.test(target.protocol) || blocked(target.hostname)) {
    return NextResponse.json(
      { code: "blocked", message: "Only public http and https addresses can be read." },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(target, {
      signal: controller.signal,
      redirect: "follow",
      headers: { "user-agent": "AntiSlopImporter/1.0 (+design studio)", accept: "text/html" },
    });
    if (!response.ok) {
      return NextResponse.json(
        { code: "status", message: `The site answered with ${response.status}.` },
        { status: 502 },
      );
    }
    const type = response.headers.get("content-type") ?? "";
    if (!type.includes("html") && !type.includes("xml")) {
      return NextResponse.json(
        { code: "type", message: "That address did not return an HTML page." },
        { status: 415 },
      );
    }
    const text = await response.text();
    if (text.length > MAX_BYTES) {
      return NextResponse.json(
        { code: "too_large", message: "The page is larger than 1.5 MB. Save the HTML file and upload it instead." },
        { status: 413 },
      );
    }
    return NextResponse.json({ html: text, url: response.url || target.toString() });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        code: aborted ? "timeout" : "network",
        message: aborted
          ? "The site did not answer in 10 seconds."
          : "The site could not be reached from this computer.",
      },
      { status: 504 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
