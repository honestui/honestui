"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";
import { GLSL_NOISE } from "./use-fullscreen-shader";

export type TruchetPattern = "arcs" | "lines";
export type TruchetFade = "none" | "radial" | "edges" | "top" | "bottom";

export interface TruchetProps {
  /** Shape drawn on each tile: quarter circles or straight cuts. */
  pattern?: TruchetPattern;
  /** Size of one tile in CSS pixels. */
  tileSize?: number;
  /** Line thickness in CSS pixels. */
  lineWidth?: number;
  /** Line color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Line opacity, from 0 to 1. */
  opacity?: number;
  /** Share of tiles that turn now and then, from 0 to 1. */
  activity?: number;
  /** How often the tiles turn. 0 holds the pattern still. */
  speed?: number;
  /** Turn and tint the tiles under the pointer. */
  interactive?: boolean;
  /** Color of tiles near the pointer. Defaults to `color`. */
  highlightColor?: string;
  /** How far the pointer reaches, in CSS pixels. */
  highlightRadius?: number;
  /** Fade the pattern out toward the edges so it sits softly behind content. */
  fade?: TruchetFade;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
uniform float uPattern;
uniform float uTile;
uniform float uLineWidth;
uniform vec4 uColor;
uniform vec4 uHighlight;
uniform float uOpacity;
uniform float uActivity;
uniform float uSpeed;
uniform float uRadius;
uniform float uFade;
out vec4 fragColor;
${GLSL_NOISE}

float fadeMask(vec2 uv) {
  if (uFade < 0.5) return 1.0;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  if (uFade < 1.5) {
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0) / max(aspect, 1.0);
    return 1.0 - smoothstep(0.16, 0.6, length(p));
  }
  if (uFade < 2.5) {
    vec2 edge = min(uv, 1.0 - uv);
    return smoothstep(0.0, 0.2, edge.x) * smoothstep(0.0, 0.2, edge.y);
  }
  if (uFade < 3.5) return (1.0 - smoothstep(0.25, 1.0, uv.y));
  return smoothstep(0.0, 0.75, uv.y);
}

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}

void main() {
  float dpr = uPixelRatio;
  float tile = max(uTile * dpr, 8.0);
  vec2 origin = mod(uResolution, tile) * 0.5;
  vec2 g = (gl_FragCoord.xy - origin) / tile;
  vec2 id = floor(g);
  vec2 p = fract(g) - 0.5;
  vec2 center = (id + 0.5) * tile + origin;

  float seed = hash12(id);
  float quarters = floor(seed * 4.0);

  // A tile rests, then makes a quarter turn, then rests again. Each keeps its
  // own clock so the pattern rewires one join at a time.
  if (hash12(id + 17.3) < uActivity) {
    float phase = uTime * uSpeed * (0.1 + 0.16 * hash12(id - 5.1)) + seed * 9.0;
    float turn = clamp(fract(phase) / 0.2, 0.0, 1.0);
    quarters += floor(phase) + turn * turn * (3.0 - 2.0 * turn);
  }

  float near = 0.0;
  if (uPointerStrength > 0.001) {
    near = 1.0 - smoothstep(0.0, max(uRadius * dpr, 1.0), distance(center, uPointer));
    near *= uPointerStrength;
    quarters += smoothstep(0.4, 0.6, near);
  }

  p = rot2(quarters * 1.5707963) * p;

  // Both shapes join the middles of neighboring sides and stay inside the
  // tile's inner circle, so a turning tile never pokes into the next one.
  float d = uPattern < 0.5
    ? min(abs(length(p + 0.5) - 0.5), abs(length(p - 0.5) - 0.5))
    : min(segment(p, vec2(-0.5, 0.0), vec2(0.0, -0.5)), segment(p, vec2(0.5, 0.0), vec2(0.0, 0.5)));

  float width = max(uLineWidth * dpr, 0.5);
  float coverage = 1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, d * tile);

  float tint = near * near * (3.0 - 2.0 * near);
  vec3 color = mix(uColor.rgb, uHighlight.rgb, tint);
  float opacity = mix(uOpacity * uColor.a, max(uOpacity, 0.9) * uHighlight.a, tint);
  vec2 uv = gl_FragCoord.xy / uResolution;
  fragColor = vec4(color, coverage * opacity * fadeMask(uv));
}
`;

const PATTERNS: Record<TruchetPattern, number> = { arcs: 0, lines: 1 };
const FADES: Record<TruchetFade, number> = { none: 0, radial: 1, edges: 2, top: 3, bottom: 4 };

export function Truchet({
  pattern = "arcs",
  tileSize = 48,
  lineWidth = 1.25,
  color = "currentColor",
  opacity = 0.3,
  activity = 0.5,
  speed = 1,
  interactive = true,
  highlightColor,
  highlightRadius = 160,
  fade = "none",
  paused = false,
  className,
  children,
}: TruchetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [line, highlight] = useCssColors(containerRef, [color, highlightColor ?? color]);
  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    animated: speed > 0 && activity > 0,
    paused,
    pointer: interactive,
    uniforms: {
      uPattern: PATTERNS[pattern],
      uTile: Math.max(tileSize, 8),
      uLineWidth: Math.max(lineWidth, 0.25),
      uColor: [...rgb(line), line[3] ?? 1],
      uHighlight: [...rgb(highlight), highlight[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uActivity: Math.min(Math.max(activity, 0), 1),
      uSpeed: speed,
      uRadius: highlightRadius,
      uFade: FADES[fade],
    },
  });

  return (
    <div ref={containerRef} className={effectContainerClass(className)} data-slot="truchet">
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity,
        background: `radial-gradient(circle at 0 0, transparent 34%, currentColor 35%, transparent 37%) 0 0 / ${tileSize}px ${tileSize}px, radial-gradient(circle at 100% 100%, transparent 34%, currentColor 35%, transparent 37%) 0 0 / ${tileSize}px ${tileSize}px`,
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default Truchet;
