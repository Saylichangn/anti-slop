"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { handoff, specFile } from "@/lib/design-system/handoff";
import { downloadFile } from "@/lib/design-system/storage";
import type { GenerationStatus } from "@/lib/generation/status";
import type { Spec } from "@/lib/design-system/types";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function DraftPanel({ spec, status, toast }: { spec: Spec; status: GenerationStatus; toast: (message: string) => void }) {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ spec }),
      });
      const data = (await response.json()) as { html?: string; message?: string; code?: string };
      if (!response.ok) {
        setError(data.message ?? "The draft failed.");
      } else if (data.html) {
        setHtml(data.html);
      } else {
        setError("The provider returned an empty document.");
      }
    } catch {
      setError("Could not reach the generation route.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="group" style={{ marginTop: 22 }}>
      <div className="group-title">
        <span>AI draft</span>
        <span style={{ fontSize: 9, letterSpacing: "0.08em" }}>
          {status.configured ? "connected" : "not configured"}
        </span>
      </div>
      {!status.configured ? (
        <div className="banner">
          <Icon name="lock" size={14} />
          <span>
            <strong>Drafting is off.</strong> Set <span className="mono">{status.envVar}</span> in{" "}
            <span className="mono">.env.local</span> and restart the server. The route at{" "}
            <span className="mono">/api/generate</span> is already in place; it sends this specification to the
            model and renders the returned document in a sandboxed frame.
          </span>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn sm" onClick={run} disabled={loading}>
            {loading ? "Drafting…" : "Draft with " + status.model}
          </button>
          <span className="control-hint">One HTML document, rendered in an iframe without same-origin access.</span>
        </div>
      )}
      {error ? (
        <div className="banner" style={{ marginTop: 8, borderColor: "rgba(242,112,95,0.4)" }}>
          <Icon name="alert" size={13} />
          <span>{error}</span>
        </div>
      ) : null}
      {html ? (
        <div style={{ marginTop: 10, border: "1px solid var(--line)", borderRadius: 6, overflow: "hidden" }}>
          <div className="group-title" style={{ padding: "7px 9px", margin: 0, borderBottom: "1px solid var(--line)" }}>
            <span>Draft output · sandboxed</span>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(html);
                toast(ok ? "Draft HTML copied" : "Copy was blocked by the browser");
              }}
              style={{ border: 0, background: "none", color: "var(--blue-3)", cursor: "pointer", fontSize: 10 }}
            >
              Copy HTML
            </button>
            <button
              type="button"
              onClick={() => {
                downloadFile("draft.html", html, "text/html");
                toast("Draft HTML downloaded");
              }}
              style={{ border: 0, background: "none", color: "var(--blue-3)", cursor: "pointer", fontSize: 10 }}
            >
              Download HTML
            </button>
          </div>
          <iframe
            title="Draft website"
            srcDoc={html}
            sandbox="allow-scripts allow-popups"
            style={{ width: "100%", height: 320, border: 0, background: "#fff", display: "block" }}
          />
        </div>
      ) : null}
    </div>
  );
}

export function HandoffContent({
  spec,
  status,
  toast,
}: {
  spec: Spec;
  status: GenerationStatus;
  toast: (message: string) => void;
}) {
  const brief = handoff(spec);

  return (
    <>
      <span className="eyebrow">This is what you will paste to your coding agent</span>
      <p className="summary-line" style={{ marginTop: 10 }}>
        {brief.summary}
      </p>

      <div className="chip-grid">
        {brief.chips.map((chip) => (
          <div className="chip-cell" key={chip.label}>
            <span>{chip.label}</span>
            <strong>{chip.value}</strong>
          </div>
        ))}
      </div>

      <div className="code-block">
        <header>
          <span>design-brief.md</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="btn sm ghost"
              onClick={async () => {
                const ok = await copyText(brief.prompt);
                toast(ok ? "Brief copied" : "Copy was blocked by the browser");
              }}
            >
              <Icon name="copy" size={12} />
              Copy
            </button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                downloadFile(`${spec.brief.name.toLowerCase().replace(/\s+/g, "-")}-brief.md`, brief.prompt, "text/markdown");
                toast("Brief downloaded");
              }}
            >
              <Icon name="download" size={12} />
              .md
            </button>
            <button
              type="button"
              className="btn sm ghost"
              onClick={() => {
                downloadFile("design-spec.json", specFile(spec), "application/json");
                toast("Specification downloaded");
              }}
            >
              <Icon name="download" size={12} />
              .json
            </button>
          </div>
        </header>
        <pre>{brief.prompt}</pre>
      </div>

      <DraftPanel spec={spec} status={status} toast={toast} />
    </>
  );
}

export function HandoffModal({
  spec,
  status,
  toast,
  onClose,
}: {
  spec: Spec;
  status: GenerationStatus;
  toast: (message: string) => void;
  onClose: () => void;
}) {
  const brief = handoff(spec);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Handoff" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{spec.brief.name} — design handoff</h2>
            <p>One line, the selected options, and a brief written for a coding agent.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className="modal-body">
          <HandoffContent spec={spec} status={status} toast={toast} />
        </div>
        <div className="modal-foot">
          <button
            type="button"
            className="btn"
            onClick={async () => {
              const ok = await copyText(brief.prompt);
              toast(ok ? "Brief copied — paste it into your agent" : "Copy was blocked by the browser");
            }}
          >
            <Icon name="copy" size={13} />
            Copy the brief
          </button>
          <button type="button" className="btn ghost" onClick={onClose}>
            Keep editing
          </button>
          <span className="control-hint" style={{ marginLeft: "auto" }}>
            {brief.chips.length} selections · {spec.pages.length} pages
          </span>
        </div>
      </div>
    </div>
  );
}
