"use client";

import * as React from "react";
import type { IntelligentNode } from "../../runtime/core/intelligent/types";
import { clamp, number, paint, scalar } from "./common";

const shapes = new Set([
  "g", "defs", "path", "line", "rect", "circle", "ellipse", "polyline",
  "polygon", "text", "linearGradient", "radialGradient", "stop",
]);
const numeric = [
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width",
  "height", "strokeWidth", "strokeDashoffset", "fontSize", "dx", "dy", "offset",
];

// The runtime preserves unchanged nodes. Scope the cache to this SVG so
// gradient IDs cannot be reused by a drawing elsewhere in the conversation.
function shapeRenderer(prefix: string) {
  const cache = new WeakMap<IntelligentNode, React.ReactElement>();
  function shape(child: IntelligentNode | string, index: number): React.ReactNode {
    if (typeof child === "string" || !shapes.has(child.tag)) return null;
    const cached = cache.get(child);
    if (cached) return cached;
    const p = child.props;
    // Build properties from scratch. Fragments can only reference gradients
    // within this one drawing. No hrefs, styles, scripts, or foreign objects.
    const props: Record<string, string | number | undefined> = {};
    for (const key of numeric) {
      const value = scalar(p[key]);
      if (/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?%?$/i.test(value) && Math.abs(parseFloat(value)) < 1e6)
        props[key] = value;
    }
    for (const key of ["opacity", "fillOpacity", "strokeOpacity", "stopOpacity"]) {
      if (p[key] !== undefined) props[key] = clamp(number(p[key], 1), 0, 1);
    }
    for (const key of ["stroke", "fill", "stopColor"]) {
      const id = /^url\(#([\w-]{1,60})\)$/.exec(scalar(p[key]))?.[1];
      props[key] = id ? `url(#${prefix}${id})` : paint(p[key]);
    }
    if (child.tag.endsWith("Gradient") && /^[\w-]{1,60}$/.test(scalar(p.id)))
      props.id = prefix + scalar(p.id);
    if (/^[MmZzLlHhVvCcSsQqTtAaEe.,\s\d+-]{1,8192}$/.test(scalar(p.d))) props.d = scalar(p.d);
    for (const key of ["points", "strokeDasharray"]) {
      if (/^[eE.,\s\d+-]{1,8192}$/.test(scalar(p[key]))) props[key] = scalar(p[key]);
    }
    const transform = scalar(p.transform);
    if (transform.length <= 240 && /^(?:(?:translate|scale|rotate|matrix|skewX|skewY)\([eE.,\s\d+-]+\)\s*)+$/.test(transform))
      props.transform = transform;
    if (/^(?:round|square|butt)$/.test(scalar(p.strokeLinecap))) props.strokeLinecap = scalar(p.strokeLinecap);
    if (/^(?:round|bevel|miter)$/.test(scalar(p.strokeLinejoin))) props.strokeLinejoin = scalar(p.strokeLinejoin);
    if (/^(?:start|middle|end)$/.test(scalar(p.textAnchor))) props.textAnchor = scalar(p.textAnchor);
    if (p.fontWeight) props.fontWeight = clamp(number(p.fontWeight, 500), 100, 900);
    // Keep unstyled annotations legible over a bar, curve or marker.
    if (child.tag === "text" && p.stroke == null && p.fill == null) {
      props.paintOrder = "stroke";
      props.stroke = paint("paper");
      props.strokeWidth = 2.5;
      props.strokeLinejoin = "round";
    }
    const element = React.createElement(child.tag, { ...props, key: child.key ?? index },
      child.tag === "text" ? child.children.map(scalar).join("") : child.children.map(shape));
    cache.set(child, element);
    return element;
  }
  return shape;
}

/** SVG is a drawing vocabulary, never a way to pass raw markup to the DOM. */
export function Drawing({ node }: { node: IntelligentNode }) {
  const prefix = "draw-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "") + "-";
  const view = scalar(node.props.viewBox).trim().split(/[\s,]+/).map(Number);
  const valid = view.length === 4 && view.every(n => Number.isFinite(n) && Math.abs(n) <= 1e6)
    && view[2] > 0 && view[3] > 0;
  const label = scalar(node.props.label ?? node.props["aria-label"]);
  const shape = React.useMemo(() => shapeRenderer(prefix), [prefix]);

  return (
    <svg
      role="img" aria-label={label || "Illustration"}
      viewBox={valid ? view.join(" ") : "0 0 400 200"}
      fill={paint(node.props.fill) ?? "currentColor"}
      className="block max-h-[min(32rem,70vh)] w-full min-w-0 overflow-hidden rounded-[var(--hui-radius-3)]"
    >
      {node.children.map(shape)}
    </svg>
  );
}
