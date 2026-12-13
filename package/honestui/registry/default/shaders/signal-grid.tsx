"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";
import { GLSL_NOISE } from "./use-fullscreen-shader";

export type SignalGridFade = "none" | "radial" | "edges" | "top" | "bottom";

export interface SignalGridProps {
  /** Size of one grid square in CSS pixels. */
  cellSize?: number;
  /** Line thickness in CSS pixels. */
  lineWidth?: number;
  /** Grid line color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Grid line opacity, from 0 to 1. */
  opacity?: number;
  /** Color of the signals that travel along the lines. Defaults to `color`. */
  signalColor?: string;
  /** Length of a signal's tail in CSS pixels. */
  signalLength?: number;
  /** Share of lines that carry a signal, from 0 to 1. */
  density?: number;
  /** How fast the signals travel. 0 holds them still. */
  speed?: number;
  /** Brighten the grid near the pointer. */
  interactive?: boolean;
  /** How far the pointer reaches, in CSS pixels. */
  highlightRadius?: number;
  /** Fade the grid out toward the edges so it sits softly behind content. */
  fade?: SignalGridFade;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
uniform float uCell;
uniform float uLineWidth;
uniform vec4 uColor;
uniform vec4 uSignal;
uniform float uOpacity;
uniform float uSignalLength;
uniform float uDensity;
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

// Brightness of the signal on one line at a position along it (CSS pixels).
// Each line has its own direction, speed, and gap between signals.
float signal(float line, float along, float axis, float t) {
  if (hash12(vec2(line, axis)) >= uDensity) return 0.0;
  float a = hash12(vec2(line + 31.7, axis * 1.7 + 3.1));
  float b = hash12(vec2(line - 12.3, axis + 9.4));
  float direction = a < 0.5 ? -1.0 : 1.0;
  float period = max(uCell * (6.0 + floor(b * 8.0)), uSignalLength * 1.6);
  // Stagger first-frame arrivals around the visible center. Long periods
  // should not leave all pulses outside the viewport on a short grid.
  float span = (axis < 1.5 ? uResolution.y : uResolution.x) / uPixelRatio;
  float origin = span * (0.12 + a * 0.76) * direction;
  float head = t * uCell * (1.5 + fract(a * 2.0) * 1.6) + origin;
  float behind = mod(head - along * direction, period);
  float tail = 1.0 - clamp(behind / max(uSignalLength, 1.0), 0.0, 1.0);
  // Taper the trail and add a short luminous pulse at the leading edge.
  return tail * tail * 0.86 + 0.14 * smoothstep(0.89, 1.0, tail);
}

void main() {
  float dpr = uPixelRatio;
  float cell = max(uCell, 4.0);
  vec2 p = gl_FragCoord.xy / dpr;
  vec2 size = uResolution / dpr;
  // Center the grid so both edges cut their squares the same way.
  vec2 origin = mod(size, cell) * 0.5;
  vec2 g = (p - origin) / cell;
  vec2 line = floor(g + 0.5);
  vec2 dist = abs(g - line) * cell * dpr;

  float width = max(uLineWidth * dpr, 0.5);
  vec2 coverage = 1.0 - smoothstep(width * 0.5 - 0.5, width * 0.5 + 0.5, dist);
  // A signal is drawn a little heavier than the line it rides on.
  float heavy = width + dpr;
  vec2 trace = 1.0 - smoothstep(heavy * 0.5 - 0.5, heavy * 0.5 + 0.5, dist);

  float t = uTime * uSpeed;
  vec2 pulse = vec2(signal(line.x, p.y, 1.0, t), signal(line.y, p.x, 2.0, t));
  float lit = max(trace.x * pulse.x, trace.y * pulse.y);

  vec2 halo = exp(-dist * dist / (18.0 * dpr * dpr));
  float glow = max(halo.x * pulse.x, halo.y * pulse.y);
  lit = max(lit, glow * 0.24);
  float near = 0.0;
  if (uPointerStrength > 0.001) {
    near = 1.0 - smoothstep(0.0, max(uRadius * dpr, 1.0), distance(gl_FragCoord.xy, uPointer));
    near = near * near * uPointerStrength;
  }

  float base = clamp(uOpacity * (1.0 + near * 3.0), 0.0, 1.0) * uColor.a;
  float grid = max(coverage.x, coverage.y) * base;
  float alpha = max(grid, lit * uSignal.a);
  vec3 color = mix(uColor.rgb, uSignal.rgb, alpha > 0.0 ? clamp(lit * uSignal.a / alpha, 0.0, 1.0) : 0.0);

  vec2 uv = gl_FragCoord.xy / uResolution;
  fragColor = vec4(color, alpha * fadeMask(uv));
}
`;

const FADES: Record<SignalGridFade, number> = { none: 0, radial: 1, edges: 2, top: 3, bottom: 4 };

export function SignalGrid({
  cellSize = 48,
  lineWidth = 1,
  color = "currentColor",
  opacity = 0.12,
  signalColor,
  signalLength = 140,
  density = 0.4,
  speed = 1,
  interactive = true,
  highlightRadius = 200,
  fade = "none",
  paused = false,
  className,
  children,
}: SignalGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [line, signal] = useCssColors(containerRef, [color, signalColor ?? color]);
  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    animated: speed > 0 && density > 0,
    paused,
    pointer: interactive,
    uniforms: {
      uCell: Math.max(cellSize, 4),
      uLineWidth: Math.max(lineWidth, 0.25),
      uColor: [...rgb(line), line[3] ?? 1],
      uSignal: [...rgb(signal), signal[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uSignalLength: Math.max(signalLength, 1),
      uDensity: Math.min(Math.max(density, 0), 1),
      uSpeed: speed,
      uRadius: highlightRadius,
      uFade: FADES[fade],
    },
  });

  return (
    <div ref={containerRef} className={effectContainerClass(className)} data-slot="signal-grid">
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity,
        background: `linear-gradient(currentColor 1px, transparent 1px) center / 100% ${cellSize}px, linear-gradient(90deg, currentColor 1px, transparent 1px) center / ${cellSize}px 100%`,
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default SignalGrid;
