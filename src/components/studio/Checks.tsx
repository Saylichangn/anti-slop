"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { analyze, resolveIssue, scoreSummary, type Issue, type IssueGroup } from "@/lib/design-system/analyze";
import type { Spec } from "@/lib/design-system/types";

const GROUPS: { id: IssueGroup | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "anti-slop", label: "Anti-slop" },
  { id: "accessibility", label: "Access" },
  { id: "structure", label: "Structure" },
  { id: "seo", label: "SEO" },
];

export function ChecksPanel({
  spec,
  onApplyIssue,
  toast,
}: {
  spec: Spec;
  onApplyIssue: (next: Spec) => void;
  toast: (message: string) => void;
}) {
  const analysis = useMemo(() => analyze(spec), [spec]);
  const summary = scoreSummary(analysis);
  const [filter, setFilter] = useState<IssueGroup | "all">("all");
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [openCheck, setOpenCheck] = useState<string | null>("contrast-body");

  const issues = analysis.issues.filter((i) => !dismissed.includes(i.id) && (filter === "all" || i.group === filter));
  const groups: ("accessibility" | "anti-slop" | "seo" | "structure")[] = ["anti-slop", "accessibility", "seo", "structure"];

  function accept(issue: Issue) {
    onApplyIssue(resolveIssue(issue, spec));
    toast("Recommendation applied");
  }

  return (
    <>
      <div className="metric">
        <div>
          <b style={{ color: summary.issues === 0 ? "var(--ok)" : "var(--warn)" }}>{summary.issues}</b>
          <span>Issues</span>
        </div>
        <div>
          <b>{summary.passed}/{summary.total}</b>
          <span>Checks</span>
        </div>
        <div>
          <b>{summary.manual}</b>
          <span>Manual</span>
        </div>
      </div>

      <p className="control-hint" style={{ marginBottom: 10 }}>
        These results are computed from the current specification. They are not a score from a model.
      </p>

      <div className="seg" role="group" aria-label="Filter issues" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        {GROUPS.map((g) => (
          <button key={g.id} type="button" aria-pressed={filter === g.id} onClick={() => setFilter(g.id)}>
            {g.label}
          </button>
        ))}
      </div>

      {issues.length === 0 ? (
        <div className="empty">
          <strong>No open issues</strong>
          {filter === "all" ? "The specification passes every rule the checker knows." : "This group has no open issues."}
        </div>
      ) : (
        issues.map((issue) => (
          <div className="issue" data-severity={issue.severity} key={issue.id}>
            <h4>{issue.title}</h4>
            <div className="loc">{issue.location}</div>
            <p>{issue.problem}</p>
            <p className="why">{issue.why}</p>
            <div className="issue-actions">
              <button type="button" className="btn sm" onClick={() => accept(issue)}>
                <Icon name="check" size={12} />
                {issue.fixLabel}
              </button>
              <button type="button" className="btn sm quiet" onClick={() => setDismissed([...dismissed, issue.id])}>
                Reject
              </button>
            </div>
          </div>
        ))
      )}

      <div className="divider" />

      {groups.map((group) => (
        <div key={group}>
          <div className="group-title" style={{ marginTop: 8 }}>
            <span>{group.replace("-", " ")}</span>
          </div>
          {analysis.checks
            .filter((check) => check.group === group)
            .map((check) => (
              <button
                key={check.id}
                type="button"
                className="check-row"
                onClick={() => setOpenCheck(openCheck === check.id ? null : check.id)}
                style={{ width: "100%", textAlign: "left", background: "none", border: 0, borderBottom: "1px solid var(--line)", cursor: "pointer", color: "inherit" }}
              >
                <span className={`check-dot ${check.status}`} />
                <span style={{ flex: 1 }}>
                  <strong>{check.title}</strong>
                  {openCheck === check.id ? <p>{check.detail}</p> : null}
                </span>
              </button>
            ))}
        </div>
      ))}

      <div className="divider" />
      <div className="group-title">
        <span>Performance</span>
      </div>
      <div className="banner">
        <Icon name="alert" size={13} />
        <span>
          <strong>Not measured.</strong> No performance score is shown because nothing here loads the rendered
          page in a browser. Image weight, font loading and layout shift are checked after a build, not guessed
          from settings.
        </span>
      </div>
      <div className="group-title" style={{ marginTop: 10 }}>
        <span>What would be measured</span>
      </div>
      <ul style={{ display: "grid", gap: 6, fontSize: 11, color: "var(--text-3)", lineHeight: 1.5 }}>
        <li>· Image bytes and responsive sources ({spec.assets.length} uploaded)</li>
        <li>· Font requests ({new Set([spec.typography.display, spec.typography.heading, spec.typography.body]).size} families)</li>
        <li>· Animated elements ({spec.motion.style === "none" ? "none" : `scope ${spec.motion.scope}`})</li>
        <li>· Cumulative layout shift after the real build</li>
      </ul>
    </>
  );
}
