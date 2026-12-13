"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";

export type GuillocheVariant = "rosette" | "band";
export type GuillocheFade = "none" | "radial" | "edges" | "top" | "bottom";

export interface GuillocheProps {
  /** A round medallion, or ribbons that run the full width. */
  variant?: GuillocheVariant;
  /** Line color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Line opacity, from 0 to 1. */
  opacity?: number;
  /** Line thickness in CSS pixels. */
  lineWidth?: number;
  /** Number of braids: rings in a rosette, ribbons in a band. From 1 to 4. */
  rings?: number;
  /** Lines woven into each braid, from 2 to 16. */
  lines?: number;
  /** Waves around the outer ring, or across the band. */
  petals?: number;
  /** How far each braid swings, from 0 to 2. */
  amplitude?: number;
  /** Size of the pattern. 1 fills the shorter side. */
  scale?: number;
  /** Animation speed. 0 holds the weave still. */
  speed?: number;
  /** Twist the weave as the pointer moves across it. */
  interactive?: boolean;
  /** Fade the lines out toward the edges. */
  fade?: GuillocheFade;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
uniform float uVariant;
uniform vec4 uColor;
uniform float uOpacity;
uniform float uLineWidth;
uniform float uRings;
uniform float uLines;
uniform float uPetals;
uniform float uAmplitude;
uniform float uScale;
uniform float uSpeed;
uniform float uFade;
out vec4 fragColor;

const float TAU = 6.28318530718;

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
  float unit = min(uResolution.x, uResolution.y) * max(uScale, 0.05);
  vec2 p = (gl_FragCoord.xy - uResolution * 0.5) / unit;
  float t = uTime * uSpeed;
  float width = max(uLineWidth * uPixelRatio, 0.5);
  // Moving the pointer across the surface slides every line along its braid.
  float twist = uPointerStrength * (uPointer.x / uResolution.x - 0.5) * TAU;

  float radius = length(p);
  float theta = atan(p.y, p.x);
  float best = 1e5;

  for (int j = 0; j < 4; j++) {
    float fj = float(j);
    if (fj >= uRings) break;
    // Neighboring braids run opposite ways, like the rings of a watch dial.
    float way = mod(fj, 2.0) < 0.5 ? 1.0 : -1.0;
    float drift = (t * 0.22 + twist) * way + fj * 1.3;

    float along;
    float across;
    float waves;
    float swing;
    float stretch;
    if (uVariant < 0.5) {
      float ring = 0.41 * (1.0 - fj * 0.29);
      waves = max(uPetals - fj * 2.0, 2.0);
      swing = 0.044 * uAmplitude * (1.0 - fj * 0.12);
      along = theta;
      across = radius - ring;
      stretch = max(radius, 1e-3);
    } else {
      waves = uPetals * (1.0 + fj * 0.25) * 2.0;
      swing = 0.06 * uAmplitude;
      along = p.x;
      across = p.y - (fj - (uRings - 1.0) * 0.5) * 0.19;
      stretch = 1.0;
    }
    float slowWaves = uVariant < 0.5 ? floor(waves * 0.5) : waves * 0.5;
    // Skip braids that cannot reach this pixel.
    if (abs(across) > swing * 1.3 + width / unit + 0.01) continue;

    for (int k = 0; k < 16; k++) {
      float fk = float(k);
      if (fk >= uLines) break;
      float phase = waves * along + TAU * fk / uLines + drift;
      // A second, slower wave swells the braid so the weave opens and closes.
      // Every line shares it, and it runs a whole number of times round a ring,
      // so the edge of the braid is evenly scalloped and has no seam.
      float slow = slowWaves * along - drift;
      float swell = 1.0 + 0.14 * sin(slow);
      float curve = swing * sin(phase) * swell;
      float slope = swing * (waves * cos(phase) * swell + 0.14 * slowWaves * sin(phase) * cos(slow));
      // Distance to the curve, corrected for how steeply it crosses here.
      best = min(best, abs(across - curve) / sqrt(1.0 + (slope / stretch) * (slope / stretch)));
    }
  }

  float coverage = 1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, best * unit);
  vec2 uv = gl_FragCoord.xy / uResolution;
  fragColor = vec4(uColor.rgb, coverage * uOpacity * uColor.a * fadeMask(uv));
}
`;

const VARIANTS: Record<GuillocheVariant, number> = { rosette: 0, band: 1 };
const FADES: Record<GuillocheFade, number> = { none: 0, radial: 1, edges: 2, top: 3, bottom: 4 };

export function Guilloche({
  variant = "rosette",
  color = "currentColor",
  opacity = 0.45,
  lineWidth = 1,
  rings = 3,
  lines = 8,
  petals = 12,
  amplitude = 1,
  scale = 1,
  speed = 1,
  interactive = true,
  fade = "none",
  paused = false,
  className,
  children,
}: GuillocheProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [line] = useCssColors(containerRef, [color]);
  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    animated: speed > 0,
    paused,
    pointer: interactive,
    uniforms: {
      uVariant: VARIANTS[variant],
      uColor: [...rgb(line), line[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uLineWidth: Math.max(lineWidth, 0.25),
      uRings: Math.min(Math.max(Math.round(rings), 1), 4),
      uLines: Math.min(Math.max(Math.round(lines), 2), 16),
      // A whole number of waves closes each ring without a seam.
      uPetals: Math.max(Math.round(petals), 2),
      uAmplitude: Math.min(Math.max(amplitude, 0), 2),
      uScale: scale,
      uSpeed: speed,
      uFade: FADES[fade],
    },
  });

  return (
    <div ref={containerRef} className={effectContainerClass(className)} data-slot="guilloche">
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity, margin: "auto", height: "90%", width: "auto", aspectRatio: "1", borderRadius: "50%",
        background: "repeating-conic-gradient(currentColor 0deg, transparent 0.8deg 2deg), repeating-radial-gradient(circle, currentColor 0, transparent 1px 4px)",
        maskImage: "radial-gradient(closest-side, transparent 33%, black 34% 54%, transparent 55% 61%, black 62%)",
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default Guilloche;
