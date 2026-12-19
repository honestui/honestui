import type { IntelligentEventValue } from "../../runtime/core/intelligent/runtime";

export type Dispatch = (id: number, value?: IntelligentEventValue) => void;

export const scalar = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

export function quantity(value: string | number, unit: unknown) {
  const suffix = scalar(unit).trim();
  if (!suffix) return String(value);
  if (/^[$€£¥₹₩]$/.test(suffix)) return suffix + value;
  return value + (/^[°%‰′″]/.test(suffix) ? "" : " ") + suffix;
}

export function number(value: unknown, fallback = 0) {
  const n = Number(scalar(value));
  return scalar(value) && Number.isFinite(n) ? n : fallback;
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export const muted = "text-[var(--hui-color-foreground-base-secondary)]";

const colors = new Map(Object.entries({
  accent: "var(--hui-accent-9)",
  ink: "var(--hui-color-foreground-base-primary)",
  muted: "var(--hui-color-foreground-base-secondary)",
  paper: "var(--hui-color-background-base-primary)",
  surface: "var(--hui-color-background-base-secondary)",
  border: "var(--hui-color-border-base-secondary)",
  blue: "var(--hui-color-viz-sky-9)",
  green: "var(--hui-color-viz-jade-9)",
  orange: "var(--hui-color-viz-orange-9)",
  purple: "var(--hui-color-viz-purple-9)",
  pink: "var(--hui-color-viz-pink-9)",
  red: "var(--hui-danger-9)",
}));

// No arbitrary CSS, external paint servers, or references to the host DOM.
export function paint(value: unknown) {
  const color = scalar(value);
  if (/^(?:none|currentColor|white|black|transparent|#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8})$/i.test(color))
    return color;
  return colors.get(color);
}
