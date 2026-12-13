"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";
import { GLSL_NOISE } from "./use-fullscreen-shader";

export type MagnetFieldFade = "none" | "radial" | "edges" | "top" | "bottom";

export interface MagnetFieldProps {
  /** Distance between needle centers in CSS pixels. */
  gap?: number;
  /** Longest needle in CSS pixels. It never grows past the gap. */
  needleLength?: number;
  /** Needle thickness in CSS pixels. */
  lineWidth?: number;
  /** Needle color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Needle opacity, from 0 to 1. */
  opacity?: number;
  /** Size of the swirls. Larger values draw more, tighter swirls. */
  scale?: number;
  /** Animation speed. 0 holds the field still. */
  speed?: number;
  /** Turn needles toward the pointer. */
  interactive?: boolean;
  /** Color of needles near the pointer. Defaults to `color`. */
  highlightColor?: string;
  /** How far the pointer reaches, in CSS pixels. */
  highlightRadius?: number;
  /** Fade the needles out toward the edges so they sit softly behind content. */
  fade?: MagnetFieldFade;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
uniform float uGap;
uniform float uLength;
uniform float uLineWidth;
uniform vec4 uColor;
uniform vec4 uHighlight;
uniform float uOpacity;
uniform float uScale;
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

void main() {
  float dpr = uPixelRatio;
  float gap = max(uGap * dpr, 4.0);
  // Center the lattice so the outer needles sit the same distance from each edge.
  vec2 origin = mod(uResolution, gap) * 0.5;
  vec2 id = floor((gl_FragCoord.xy - origin) / gap);
  vec2 center = (id + 0.5) * gap + origin;
  vec2 local = gl_FragCoord.xy - center;

  float t = uTime * uSpeed;
  // The field is sampled in CSS pixels, so the swirls keep their size when
  // the gap changes.
  vec2 q = (center / dpr) * 0.0026 * max(uScale, 0.05);
  float angle = gnoise(q + vec2(t * 0.05, -t * 0.035)) * 5.2 + gnoise(q * 2.3 + vec2(7.1, t * 0.045)) * 1.5;
  vec2 dir = vec2(cos(angle), sin(angle));
  float len = clamp(0.72 + 0.6 * gnoise(q * 1.7 + vec2(-3.3, t * 0.06) + 11.0), 0.4, 1.0);

  float near = 0.0;
  if (uPointerStrength > 0.001) {
    vec2 toPointer = uPointer - center;
    float dist = length(toPointer);
    near = 1.0 - smoothstep(0.0, max(uRadius * dpr, 1.0), dist);
    near = near * near * (3.0 - 2.0 * near) * uPointerStrength;
    vec2 aim = dist > 0.5 ? toPointer / dist : dir;
    // A needle has no head, so turn it the short way round.
    if (dot(aim, dir) < 0.0) aim = -aim;
    dir = normalize(mix(dir, aim, near));
    len = mix(len, 1.0, near);
  }

  float width = max(uLineWidth * dpr, 0.5);
  float halfLength = max(min(uLength * dpr * len, gap - width - 1.0) * 0.5 - width * 0.5, 0.0);
  float along = clamp(dot(local, dir), -halfLength, halfLength);
  float d = length(local - dir * along);
  float coverage = 1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, d);

  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 color = mix(uColor.rgb, uHighlight.rgb, near);
  float rest = uOpacity * uColor.a * mix(0.55, 1.0, len);
  float opacity = mix(rest, max(uOpacity, 0.9) * uHighlight.a, near);
  fragColor = vec4(color, coverage * opacity * fadeMask(uv));
}
`;

const FADES: Record<MagnetFieldFade, number> = { none: 0, radial: 1, edges: 2, top: 3, bottom: 4 };

export function MagnetField({
  gap = 26,
  needleLength = 14,
  lineWidth = 1.5,
  color = "currentColor",
  opacity = 0.4,
  scale = 1,
  speed = 1,
  interactive = true,
  highlightColor,
  highlightRadius = 180,
  fade = "none",
  paused = false,
  className,
  children,
}: MagnetFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [needle, highlight] = useCssColors(containerRef, [color, highlightColor ?? color]);
  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    animated: speed > 0,
    paused,
    pointer: interactive,
    uniforms: {
      uGap: Math.max(gap, 4),
      uLength: Math.max(needleLength, 1),
      uLineWidth: Math.max(lineWidth, 0.25),
      uColor: [...rgb(needle), needle[3] ?? 1],
      uHighlight: [...rgb(highlight), highlight[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uScale: scale,
      uSpeed: speed,
      uRadius: highlightRadius,
      uFade: FADES[fade],
    },
  });

  return (
    <div ref={containerRef} className={effectContainerClass(className)} data-slot="magnet-field">
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity,
        background: `linear-gradient(125deg, transparent 46%, currentColor 49% 51%, transparent 54%) center / ${gap}px ${gap}px`,
        maskImage: `radial-gradient(circle, black 28%, transparent 31%) center / ${gap}px ${gap}px`,
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default MagnetField;
