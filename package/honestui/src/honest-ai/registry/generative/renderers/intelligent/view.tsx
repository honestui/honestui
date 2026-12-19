"use client";

import * as React from "react";
import { cn } from "../../../../lib/utils.js";
import { actionName, type IntelligentNode, type IntelligentImage } from "../../runtime/core/intelligent/types";
import type { IntelligentUIProps } from "../../runtime/react/IntelligentUI";
import { validImage } from "../../runtime/core/intelligent/patches";
import { generatedFrame, generatedMeta, generatedTitle } from "../shared";
import { clamp, muted, number, paint, scalar, type Dispatch } from "./common";
import { ActionButton, Control } from "./controls";
import { Drawing } from "./drawing";
import { Playback } from "./playback";
import { InlineText } from "../inline-text";
import { Plot } from "./plot";
import { ComparisonTable } from "./table";

type ViewProps = {
  root: IntelligentNode;
  images?: ReadonlyMap<string, IntelligentImage | null>;
  dispatch: Dispatch;
  actions?: IntelligentUIProps["actions"];
};

function tone(color: unknown) {
  switch (color) {
    case "accent": return "text-[var(--hui-accent-11)]";
    case "success": return "text-[var(--hui-color-foreground-success-primary)]";
    case "danger": return "text-[var(--hui-color-foreground-danger-primary)]";
    case "muted": return muted;
  }
}

function spacing(gap: unknown, fallback: number) {
  if (gap === "sm") return 6;
  if (gap === "md") return 12;
  if (gap === "lg") return 20;
  return clamp(number(gap, fallback), 0, 40);
}

const fields = new Set(["slider", "stepper", "input", "checkbox", "switch", "select", "segments"]);

// Models sometimes write a separate label and repeat it on the control.
// Prefer the field's accessible label. Adopt a standalone one if missing.
function labelFields(children: IntelligentNode["children"]) {
  if (!children.some(child => typeof child !== "string" && child.tag === "label")) return children;
  const result: IntelligentNode["children"] = [];
  for (const child of children) {
    const last = result.at(-1);
    if (typeof child !== "string" && fields.has(child.tag) &&
        last && typeof last !== "string" && last.tag === "label" && last.children.every(c => typeof c === "string")) {
      const label = last.children.join("").trim().replace(/:$/, "").trim();
      const name = scalar(child.props.label);
      const unit = scalar(child.props.unit).trim();
      if (label && (!name || label === name || (unit && label === `${name} (${unit})`))) {
        result[result.length - 1] = name ? child : { ...child, props: { ...child.props, label } };
        continue;
      }
    }
    result.push(child);
  }
  return result;
}

function Illustration({ image, alt }: { image?: IntelligentImage | null; alt: string }) {
  const [failed, setFailed] = React.useState(false);
  if (!image || !validImage(image) || failed) {
    return <span className={generatedMeta}>{alt}</span>;
  }
  return (
    <figure className="m-0 grid min-w-0 gap-1.5">
      {/* The host resolver is the sole source of image addresses. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={alt} width={image.width} height={image.height} loading="lazy" referrerPolicy="no-referrer"
        className="h-auto max-h-80 w-full rounded-[var(--hui-radius-3)] object-contain" onError={() => setFailed(true)} />
      {image.credit && <figcaption className={generatedMeta}>{image.credit}</figcaption>}
    </figure>
  );
}

/** Never spread model props into React, DOM elements, or Honest UI controls. */
export default function WebView({ root, dispatch, images, actions }: ViewProps) {
  function render(node: IntelligentNode | string, index: number, framed = false, inline = false, inControl = false): React.ReactNode {
    if (typeof node === "string") return node;
    const { tag, props: p } = node;
    const key = node.key ?? index;
    if (tag === "button" && p.action !== undefined) {
      if (inControl || typeof p.action !== "string" || !actionName.test(p.action)) return null;
      const action = actions?.get(p.action);
      return action ? <ActionButton key={`${key}-${p.action}`} action={action} value={p.value} disabled={p.disabled === true} /> : null;
    }
    if (tag === "svg") return <Drawing key={key} node={node} />;
    if (tag === "playback") return <Playback key={key} node={node} dispatch={dispatch} />;
    if (tag === "plot") return <Plot key={key} node={node} dispatch={dispatch} />;
    if (tag === "table") return <ComparisonTable key={key} node={node}
      render={(child, i) => render(child, i, true, false, inControl)} />;
    const children = labelFields(node.children).map((child, i) => {
      if (typeof child === "string" && (tag === "text" || tag === "caption" || tag === "heading") &&
          /[*`]/.test(child) && child.length <= 4096)
        return <InlineText key={i} value={child} />;
      return render(child, i, framed || tag === "card", ["text", "heading", "caption", "button", "strong", "em"].includes(tag),
        inControl || tag === "button" || tag === "checkbox" || tag === "switch");
    });
    switch (tag) {
      case "fragment":
        return <React.Fragment key={key}>{children}</React.Fragment>;
      case "card":
      case "box":
      case "row":
      case "grid": {
        const row = tag === "row" || p.direction === "row";
        const grid = tag === "grid" || p.columns != null;
        const gap = spacing(p.gap, row ? 10 : tag === "card" ? 16 : 12);
        const count = clamp(Math.round(number(p.columns, 2)), 1, 6);
        const padded = p.surface === true || tag === "card";
        const layout: React.CSSProperties = {
          gap,
          padding: p.padding == null ? undefined : spacing(p.padding, 0),
          gridTemplateColumns: grid
            ? `repeat(auto-fill,minmax(min(100%,max(${clamp(number(p.minWidth, 144), 96, 480)}px,calc((100% - ${gap * (count - 1)}px) / ${count}))),1fr))`
            : undefined,
        };
        return (
          <div key={key} data-slot={`intelligent-${tag}`} style={layout}
            className={cn("min-w-0", grid ? "grid" : row ? "flex flex-wrap items-center" : "grid grid-cols-[minmax(0,1fr)] content-start",
              p.align === "start" && "items-start", p.align === "center" && "items-center",
              p.align === "end" && "items-end", p.align === "baseline" && "items-baseline",
              p.justify === "between" && "justify-between", p.justify === "center" && "justify-center",
              p.justify === "end" && "justify-end", p.grow === true && "flex-1",
              tag === "card" && !framed && [generatedFrame, "p-4 @min-[30rem]/answer:p-5"],
              padded && (tag !== "card" || framed) && "rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-3.5",
            )}>
            {children}
          </div>
        );
      }
      case "divider":
        return <hr key={key} className="m-0 w-full border-0 border-t border-[var(--hui-color-border-base-primary)]" />;
      case "spacer": return <span key={key} aria-hidden className="flex-1" />;
      case "heading": return <div key={key} role="heading" aria-level={3} className={generatedTitle}>{children.length ? children : scalar(p.value)}</div>;
      case "caption": return <span key={key} className={generatedMeta}>{children.length ? children : scalar(p.value)}</span>;
      case "label":
      case "text":
        return <span key={key} className={cn("min-w-0 whitespace-pre-wrap text-pretty", !inline && "block",
          p.size === "sm" && "text-[13px] leading-[1.45]", p.size === "lg" && "text-lg leading-6 tracking-[-0.02em]",
          p.weight === "medium" && "font-medium", (p.weight === "bold" || p.bold === true) && "font-semibold",
          p.align === "end" && "text-end", p.align === "center" && "text-center", tone(p.tone))}>{children.length ? children : scalar(p.value)}</span>;
      case "strong": return <strong key={key} className="font-semibold">{children}</strong>;
      case "em": return <em key={key}>{children}</em>;
      case "ins": return <ins key={key} className="rounded-sm bg-[var(--hui-success-3)] px-0.5 text-[var(--hui-color-foreground-success-primary)] underline-offset-2">{children}</ins>;
      case "del": return <del key={key} className="rounded-sm bg-[var(--hui-danger-3)] px-0.5 text-[var(--hui-color-foreground-danger-primary)]">{children}</del>;
      case "code": return <code key={key} className="rounded bg-[var(--hui-color-background-neutral-primary)] px-1 py-0.5 font-mono text-[0.9em]">{children}</code>;
      case "badge":
        return <span key={key} className={cn("inline-flex w-fit items-center rounded-full bg-[var(--hui-color-background-neutral-primary)] px-2.5 py-1 text-xs font-medium",
          p.tone === "success" && "bg-[var(--hui-success-3)]", p.tone === "danger" && "bg-[var(--hui-danger-3)]",
          p.tone === "accent" && "bg-[var(--hui-accent-3)]", tone(p.tone))}>{children}</span>;
      case "metric":
        return (
          <dl key={key} className="m-0 grid min-w-0 content-start gap-1">
            <dt className={cn(generatedMeta, "font-medium")}>{scalar(p.label)}</dt>
            <dd className={cn("m-0 text-[clamp(1.5rem,5cqi,2rem)] leading-[1.18] font-semibold tracking-[-0.036em] tabular-nums",
              p.size === "sm" && "text-xl", tone(p.tone))}>
              {scalar(p.value) || (node.children.length ? children : "—")}
              {scalar(p.unit) && <span className={cn(muted, "ms-1 text-sm font-medium tracking-normal")}>{scalar(p.unit)}</span>}
            </dd>
            {scalar(p.detail) && <dd className={generatedMeta}>{scalar(p.detail)}</dd>}
          </dl>
        );
      case "progress": {
        const max = Math.max(0.0001, number(p.max, 100));
        const value = clamp(number(p.value), 0, max);
        const label = scalar(p.label);
        return (
          <div key={key} className="grid min-w-0 gap-2">
            {label && <div className="flex flex-wrap justify-between gap-2 text-sm font-medium">
              {label}<span className="tabular-nums">{scalar(p.display) || `${value} / ${max}`}</span>
            </div>}
            <div role="progressbar" aria-label={label || "Progress"} aria-valuenow={value} aria-valuemax={max}
              className="h-1.5 overflow-hidden rounded-full bg-[var(--hui-color-background-neutral-secondary)]">
              <div className="h-full rounded-full motion-safe:transition-[width]" style={{
                width: `${100 * value / max}%`, backgroundColor: paint(p.color) ?? "var(--hui-accent-9)",
              }} />
            </div>
          </div>
        );
      }
      case "image": {
        const image = images?.get(scalar(p.query));
        return <Illustration key={`${key}-${image?.src ?? ""}`} image={image} alt={scalar(p.alt) || scalar(p.query)} />;
      }
      default:
        return <Control key={key} node={node} dispatch={dispatch}>{children}</Control>;
    }
  }
  return <>{render(root, 0)}</>;
}
