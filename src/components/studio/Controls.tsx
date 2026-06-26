"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

export function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="control">
      <span className="control-label" title={hint}>
        {label}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>{children}</div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="control">
      <span className="control-label">{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <span className="control-value" style={{ minWidth: 38, textAlign: "right" }}>
          {value}
          {suffix}
        </span>
      </div>
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <Row label={label}>
      <input
        className="ctl"
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: 68 }}
      />
    </Row>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
  width,
  disabled,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  width?: number;
  disabled?: boolean;
}) {
  return (
    <div className="control">
      <span className="control-label">{label}</span>
      <select
        className="ctl"
        value={value}
        aria-label={label}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        style={width ? { width } : undefined}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Toggle({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  hint?: string;
}) {
  return (
    <div className="control">
      <span className="control-label" title={hint}>
        {label}
      </span>
      <button
        type="button"
        className="toggle"
        aria-pressed={value}
        aria-label={label}
        onClick={() => onChange(!value)}
      />
    </div>
  );
}

export function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="control">
      {label ? <span className="control-label">{label}</span> : null}
      <div className="seg" role="group" aria-label={label ?? "Options"} style={{ maxWidth: "100%" }}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="control">
      <span className="control-label">{label}</span>
      <div className="color-row">
        <input type="color" value={value} aria-label={`${label} colour`} onChange={(e) => onChange(e.target.value.toUpperCase())} />
        <input
          type="text"
          value={value}
          aria-label={`${label} hex value`}
          onChange={(e) => {
            const next = e.target.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(next)) onChange(next.toUpperCase());
            else if (next === "") onChange("#000000");
          }}
        />
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

export function Group({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="group">
      <div className="group-title">
        <span>{title}</span>
        {action}
      </div>
      {children}
    </div>
  );
}

export function IconAction({
  name,
  label,
  onClick,
  disabled,
  active,
  flip,
}: {
  name: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  flip?: boolean;
}) {
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      aria-pressed={active}
      style={{ width: 26, height: 26 }}
    >
      <Icon name={name} size={13} style={flip ? { transform: "rotate(180deg)" } : undefined} />
    </button>
  );
}
