"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { parseHtmlSite, readHtmlFile, siteToSpec, type ImportReport } from "@/lib/import/website";
import { zipToHtml } from "@/lib/import/zip";
import { SECTION_LIBRARY } from "@/lib/design-system/defaults";
import type { Spec } from "@/lib/design-system/types";

const SAMPLE = `<!doctype html>
<html><head><title>Ferro Steelworks</title>
<meta name="description" content="Precision steel fabrication for architects and engineers." />
<style>
  body { background:#F3F1EC; color:#1B1A17; font-family:"Libre Baskerville", Georgia, serif; font-size:17px; line-height:1.7; }
  h1 { font-size:64px; font-weight:400; font-family:"Libre Baskerville", Georgia, serif; }
  h2 { font-size:34px; font-family:"Libre Baskerville", Georgia, serif; }
  p { color:#44413A; font-size:17px; }
  .btn { background:#B4532E; color:#FFF8F1; border-radius:2px; padding:14px 22px; font-family:Inter, sans-serif; }
  .card { border-radius:0px; border:1px solid #1B1A17; padding:28px; }
  section { padding-top:96px; padding-bottom:96px; }
</style></head>
<body>
  <header><nav><a>Work</a><a>Capability</a><a>About</a><a>Contact</a></nav></header>
  <main>
    <section>
      <h1>Steel, shaped with intent.</h1>
      <p>Precision fabrication for architects who care about the joint, not only the form.</p>
      <p>We work in small runs, from one-off staircases to full facades.</p>
      <a class="btn" href="#contact">Request a quote</a>
    </section>
    <section>
      <h2>Capability</h2>
      <div class="card"><h3>Laser cutting</h3><p>Tolerances to 0.2 mm on sheet from 1 mm to 25 mm.</p></div>
      <div class="card"><h3>Press braking</h3><p>Four-metre bed, tooling for tight radii.</p></div>
      <div class="card"><h3>Finishing</h3><p>Hot-dip galvanising, powder coat and patina.</p></div>
    </section>
    <section>
      <h2>About the works</h2>
      <p>Founded in 1978, the workshop still runs on measured drawings and long relationships.</p>
      <p>Four generations of fabricators, one workshop floor, and a rule that still holds: measure twice.</p>
    </section>
    <section>
      <h2>Tell us about the project.</h2>
      <p>Send drawings and a date. We answer within two working days.</p>
      <a class="btn" href="#contact">Get in touch</a>
    </section>
  </main>
</body></html>`;

type Tab = "paste" | "file" | "zip" | "url";

export function ImportSite({
  base,
  onImported,
  onCancel,
}: {
  base: Spec;
  onImported: (spec: Spec, report: ImportReport) => void;
  onCancel: () => void;
}) {
  const [tab, setTab] = useState<Tab>("paste");
  const [html, setHtml] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<{ spec: Spec; report: ImportReport } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const zipRef = useRef<HTMLInputElement>(null);

  function run(source: string, baseUrl?: string) {
    setError(null);
    if (!source.trim()) {
      setError("There is no HTML to read yet.");
      return;
    }
    try {
      const site = parseHtmlSite(source, baseUrl);
      if (site.sections.length === 0) {
        setError("No text blocks were found. Check that the file contains a page body.");
        return;
      }
      setParsed({ spec: siteToSpec(site, base), report: site.report });
    } catch {
      setError("That HTML could not be read.");
    }
  }

  async function fetchUrl() {
    setBusy(true);
    setError(null);
    setParsed(null);
    try {
      const response = await fetch(`/api/import?url=${encodeURIComponent(url)}`);
      const data = (await response.json()) as { html?: string; url?: string; message?: string };
      if (!response.ok || !data.html) {
        setError(data.message ?? "The page could not be read.");
        return;
      }
      run(data.html, data.url ?? url);
      setHtml(data.html);
    } catch {
      setError("The import route could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="seg" role="tablist" aria-label="Import source" style={{ marginBottom: 10 }}>
        {(
          [
            ["paste", "Paste HTML"],
            ["file", "Upload a file"],
            ["zip", "Upload a ZIP"],
            ["url", "Website address"],
          ] as [Tab, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            aria-pressed={tab === value}
            onClick={() => {
              setTab(value);
              setError(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "paste" ? (
        <>
          <p className="control-hint">
            Paste the page source: view source, select all, copy. Scripts are removed and never run.
          </p>
          <textarea
            className="ctl"
            value={html}
            onChange={(event) => setHtml(event.target.value)}
            placeholder="<!doctype html> …"
            aria-label="Website HTML"
            style={{ minHeight: 150, marginTop: 6 }}
          />
          <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
            <button type="button" className="btn sm" onClick={() => run(html)}>
              Read the page
            </button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                setHtml(SAMPLE);
                setTab("paste");
                run(SAMPLE, "https://example.com");
              }}
            >
              Try a sample page
            </button>
          </div>
        </>
      ) : null}

      {tab === "zip" ? (
        <>
          <p className="control-hint">
            Upload a ZIP of a static site: HTML, CSS, JavaScript, images and fonts. The main page must be named
            index.html. Images and fonts are embedded so they keep working inside the studio.
          </p>
          <button type="button" className="btn sm ghost wide" style={{ marginTop: 6 }} onClick={() => zipRef.current?.click()} disabled={busy}>
            {busy ? "Reading…" : "Choose a ZIP file"}
          </button>
          <input
            ref={zipRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              if (file.size > 20_000_000) {
                setError("The ZIP is larger than 20 MB.");
                return;
              }
              setBusy(true);
              setError(null);
              setParsed(null);
              try {
                const content = await zipToHtml(file);
                setHtml(content);
                run(content);
              } catch (cause) {
                setError(cause instanceof Error ? cause.message : "That ZIP could not be read.");
              } finally {
                setBusy(false);
              }
            }}
          />
          {html && tab === "zip" ? <p className="control-hint" style={{ marginTop: 6 }}>Read {html.length.toLocaleString("en-US")} characters.</p> : null}
        </>
      ) : null}

      {tab === "file" ? (
        <>
          <p className="control-hint">
            Upload a saved page (.html or .htm). The file is read in this browser and is not uploaded anywhere.
          </p>
          <button type="button" className="btn sm ghost wide" style={{ marginTop: 6 }} onClick={() => fileRef.current?.click()}>
            Choose an HTML file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".html,.htm,text/html"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              if (file.size > 1_500_000) {
                setError("The file is larger than 1.5 MB.");
                return;
              }
              try {
                const content = await readHtmlFile(file);
                setHtml(content);
                run(content);
              } catch {
                setError("That file could not be read.");
              }
            }}
          />
          {html ? <p className="control-hint" style={{ marginTop: 6 }}>Read {html.length.toLocaleString("en-US")} characters.</p> : null}
        </>
      ) : null}

      {tab === "url" ? (
        <>
          <p className="control-hint">
            The server fetches one public page. Pages built by scripts may return an empty body; if that happens,
            save the HTML and upload it instead.
          </p>
          <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
            <input
              className="ctl"
              value={url}
              placeholder="https://example.com"
              aria-label="Website address"
              onChange={(event) => setUrl(event.target.value)}
              style={{ flex: 1 }}
            />
            <button type="button" className="btn sm" onClick={fetchUrl} disabled={busy}>
              {busy ? "Reading…" : "Fetch"}
            </button>
          </div>
        </>
      ) : null}

      {error ? (
        <div className="banner" style={{ marginTop: 10, borderColor: "rgba(242,112,95,0.4)" }}>
          <Icon name="alert" size={13} />
          <span>{error}</span>
        </div>
      ) : null}

      {parsed ? (
        <div style={{ marginTop: 12, border: "1px solid var(--line)", borderRadius: 6, padding: 10 }}>
          <div className="group-title" style={{ marginBottom: 6 }}>
            <span>Import report</span>
            <span>{parsed.report.sections} sections</span>
          </div>

          <div className="metric" style={{ marginBottom: 8 }}>
            <div>
              <b>{parsed.report.sections}</b>
              <span>Sections</span>
            </div>
            <div>
              <b>{parsed.report.fonts.length}</b>
              <span>Fonts</span>
            </div>
            <div>
              <b>{parsed.report.images}</b>
              <span>Images</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
            {parsed.report.colours.map((colour) => (
              <span
                key={colour}
                title={colour}
                style={{ flex: 1, height: 16, background: colour, border: "1px solid var(--line)", borderRadius: 2 }}
              />
            ))}
          </div>

          <div style={{ display: "grid", gap: 2, marginBottom: 8 }}>
            {parsed.spec.pages[0].sections.map((section, index) => (
              <div key={section.id} style={{ display: "flex", gap: 6, fontSize: 10.5, color: "var(--text-2)" }}>
                <span style={{ fontFamily: "var(--mono)", color: "var(--text-3)", fontSize: 9.5, paddingTop: 1 }}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span style={{ color: "var(--blue-3)" }}>{SECTION_LIBRARY[section.type].label}</span>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {section.heading ?? "(no heading)"}
                </span>
              </div>
            ))}
          </div>

          <p className="control-hint">
            Fonts: {parsed.report.fonts.join(", ")} · Every value opens in the side panels after import.
          </p>

          {parsed.report.warnings.length > 0 ? (
            <ul style={{ marginTop: 6, display: "grid", gap: 4 }}>
              {parsed.report.warnings.map((warning) => (
                <li key={warning} style={{ fontSize: 10, color: "var(--warn)", lineHeight: 1.5 }}>
                  · {warning}
                </li>
              ))}
            </ul>
          ) : null}

          <button
            type="button"
            className="btn sm wide"
            style={{ marginTop: 10 }}
            onClick={() => onImported(parsed.spec, parsed.report)}
          >
            Use this structure
          </button>
        </div>
      ) : null}

      <div className="modal-foot" style={{ margin: "12px -22px -22px", paddingLeft: 22 }}>
        <button type="button" className="btn ghost" onClick={onCancel}>
          Back to a blank project
        </button>
      </div>
    </div>
  );
}
