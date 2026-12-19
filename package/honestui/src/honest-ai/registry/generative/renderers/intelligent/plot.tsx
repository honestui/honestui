"use client";

import * as React from "react";
import { cn } from "../../../../lib/utils.js";
import type { IntelligentNode } from "../../runtime/core/intelligent/types";
import { clamp, muted, number, paint, quantity, scalar, type Dispatch } from "./common";

/** A compact, selectable series. The index feeds any other part of the answer. */
export function Plot({ node, dispatch }: { node: IntelligentNode; dispatch: Dispatch }) {
  const gradient = React.useId();
  const [cursor, setCursor] = React.useState<number | null>(null);
  const { props: p, change } = node;
  const raw = p.values;
  if (!Array.isArray(raw) || raw.length < 2 || raw.length > 365 || !raw.every(Number.isFinite)) return null;
  const values = raw as number[];
  const total = values.length;
  const labels = Array.isArray(p.labels) ? p.labels.map(scalar) : [];
  const displays = Array.isArray(p.displays) ? p.displays.map(scalar) : [];
  const describe = (i: number) => displays[i] || quantity(values[i], p.unit);
  const label = (i: number) => labels[i] || String(i + 1);
  const selected = clamp(Math.round(number(change == null ? cursor : p.value, total - 1)), 0, total - 1);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const range = high - low;
  const fraction = (i: number) => i / (total - 1);
  const height = (v: number) => high === low ? 50 : 12 + 76 *
    (Number.isFinite(range) ? (high - v) / range : (high / 2 - v / 2) / (high / 2 - low / 2));
  const points = values.map((v, i) => `${fraction(i) * 500},${height(v)}`).join(" ");
  const name = scalar(p.label) || "Series";
  const choose = (i: number) => {
    if (i === selected) return;
    if (change == null) setCursor(i);
    else dispatch(change, i);
  };
  const stride = Math.ceil((total - 1) / 6);
  return (
    <figure className="m-0 grid min-w-0 gap-1" data-slot="intelligent-plot">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-medium">
        <span>{name}</span>
        <span className="tabular-nums"><span className={muted}>{label(selected)} · </span>{describe(selected)}</span>
      </figcaption>
      <div className="mx-2 min-w-0" dir="ltr">
        <div className="relative h-[clamp(7rem,26cqi,11rem)] touch-pan-y rounded-sm has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-4"
          style={{ color: paint(p.color) ?? "var(--hui-accent-9)" }}
          onPointerMove={event => {
            if (event.pointerType !== "mouse" && !event.buttons) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (rect.width) choose(Math.round(clamp((event.clientX - rect.left) / rect.width, 0, 1) * (total - 1)));
          }}
        >
          <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 500 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".18" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
              </linearGradient>
            </defs>
            {[12, 50, 88].map(y => (
              <line key={y} x1="0" x2="500" y1={y} y2={y} stroke="var(--hui-color-border-base-secondary)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
            <polygon points={`0,100 ${points} 500,100`} fill={`url(#${gradient})`} />
            <polyline fill="none" points={points} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute inset-y-0 w-px bg-current opacity-40" style={{ left: `${fraction(selected) * 100}%` }} />
          {values.map((v, i) => (total <= 24 || i === selected) && (
            <span key={i} aria-hidden="true" className={cn("absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--hui-color-background-base-primary)] bg-current",
              i === selected && "size-3.5 shadow-[0_0_0_5px_color-mix(in_srgb,currentColor_16%,transparent)]")}
              style={{ left: `${fraction(i) * 100}%`, top: `${height(v)}%` }} />
          ))}
          <input type="range" aria-label={name} aria-valuetext={`${label(selected)}, ${describe(selected)}`}
            className="absolute inset-0 m-0 size-full cursor-crosshair opacity-0"
            min={0} max={total - 1} step={1} value={selected}
            onChange={event => choose(event.target.valueAsNumber)} />
        </div>
        <div aria-hidden="true" className={cn(muted, "relative h-5 text-xs tabular-nums")}>
          {values.map((_, i) => (i === 0 || i === total - 1 || (i % stride === 0 && i <= total - 1 - stride)) &&
            <span key={i} style={{ left: `${fraction(i) * 100}%` }}
              className={cn("absolute max-w-[45%] truncate @min-[24rem]/answer:max-w-[15%]",
                i === 0 ? "-ms-2" : i === total - 1 ? "ms-2 -translate-x-full" :
                "hidden -translate-x-1/2 @min-[24rem]/answer:inline",
                selected === i && "font-medium text-foreground")}>{label(i)}</span>)}
        </div>
      </div>
      <table className="sr-only" aria-label={name}>
        <tbody>{values.map((_, i) => <tr key={i}><th scope="row">{label(i)}</th><td>{describe(i)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
