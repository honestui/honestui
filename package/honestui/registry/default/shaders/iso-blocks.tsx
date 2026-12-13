"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";
import { GLSL_NOISE } from "./use-fullscreen-shader";

export type IsoBlocksFade = "none" | "radial" | "edges" | "top" | "bottom";

export interface IsoBlocksProps {
  /** Block color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Opacity of the strongest face, from 0 to 1. The other two faces are fainter. */
  opacity?: number;
  /** Width of one block edge in CSS pixels. */
  blockSize?: number;
  /** Height of the tallest blocks, in block widths. From 0 to 4. */
  depth?: number;
  /** Size of the hills. Larger values draw more, smaller hills. */
  scale?: number;
  /** How strongly the joins between blocks show on the top faces, from 0 to 1. */
  edges?: number;
  /** Animation speed. 0 holds the blocks still. */
  speed?: number;
  /** Raise the blocks under the pointer. */
  interactive?: boolean;
  /** Color of the raised blocks' top faces. Defaults to `color`. */
  highlightColor?: string;
  /** How far the pointer reaches, in CSS pixels. */
  highlightRadius?: number;
  /** Fade the blocks out toward the edges so they sit softly behind content. */
  fade?: IsoBlocksFade;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
uniform vec4 uColor;
uniform vec4 uHighlight;
uniform float uOpacity;
uniform float uBlock;
uniform float uDepth;
uniform float uScale;
uniform float uEdges;
uniform float uSpeed;
uniform float uRadius;
uniform float uFade;
out vec4 fragColor;
${GLSL_NOISE}

// Isometric axes: one block edge runs 0.866 across and 0.5 up the screen.
const float AX = 0.8660254;
const float AY = 0.5;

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

// Screen position (in block widths, from the center) to the floor grid.
vec2 toGrid(vec2 s) {
  return vec2(s.x / AX + s.y / AY, s.y / AY - s.x / AX) * 0.5;
}

// How much the pointer lifts a block, 0..1.
float lift(vec2 cell, vec2 pointerCell, float reach) {
  if (uPointerStrength < 0.001) return 0.0;
  float near = 1.0 - smoothstep(0.0, reach, distance(cell + 0.5, pointerCell));
  return near * near * (3.0 - 2.0 * near) * uPointerStrength;
}

float blockHeight(vec2 cell, float t, float raised) {
  vec2 q = cell * 0.13 * max(uScale, 0.05);
  float hills = gnoise(q + vec2(t * 0.09, -t * 0.06));
  float h = clamp(0.5 + hills * 0.95, 0.0, 1.0);
  h = h * h * (3.0 - 2.0 * h);
  // A few blocks stand a little above their neighbors, like towers in a skyline.
  float tower = hash12(cell);
  h = h * 0.8 + step(0.72, tower) * (tower - 0.72) * 0.7;
  return (h + raised * 0.5) * uDepth;
}

// One sample: walk the grid from the nearest block the view ray could touch
// to the farthest, and stop at the first top or side face it meets.
vec4 shade(vec2 frag, float t, vec2 pointerCell, float reach) {
  float block = max(uBlock * uPixelRatio, 4.0);
  vec2 s = (frag - uResolution * 0.5) / block;
  s.y += uDepth * 0.4;
  float top = uDepth * 1.5 + 0.02;
  // Rising one block width moves a point one cell toward the viewer.
  float z = top;
  vec2 g = toGrid(s) - z;
  vec2 cell = floor(g);
  float face = 0.0;
  float h = 0.0;
  float raised = 0.0;
  vec2 hit = vec2(0.5);

  for (int i = 0; i < 16; i++) {
    raised = lift(cell, pointerCell, reach);
    h = blockHeight(cell, t, raised);
    if (z <= h) break;
    vec2 room = cell + 1.0 - g;
    float step_ = min(room.x, room.y);
    if (h >= z - step_) {
      face = 1.0;
      hit = g + (z - h) - cell;
      break;
    }
    g += step_;
    z -= step_;
    if (room.x < room.y) {
      cell.x += 1.0;
      face = 2.0;
    } else {
      cell.y += 1.0;
      face = 3.0;
    }
  }

  // Three flat tones of ink, one per face: the top is the faintest and the
  // right side the strongest.
  float tone = face < 1.5 ? 0.22 : face < 2.5 ? 0.56 : 1.0;
  // Catch light at the top edge and shade the base of each side wall.
  if (face > 1.5) tone *= 0.76 + 0.24 * smoothstep(0.0, 0.45, h - z);
  if (face < 1.5) {
    vec2 border = min(hit, 1.0 - hit) * block;
    float join = 1.0 - smoothstep(0.4, 1.4, min(border.x, border.y));
    tone += join * uEdges * 0.78;
  }
  vec3 color = mix(uColor.rgb, uHighlight.rgb, face < 1.5 ? raised : raised * 0.6);
  float alpha = mix(uColor.a, uHighlight.a, raised) * uOpacity * tone;
  return vec4(color, alpha);
}

void main() {
  float t = uTime * uSpeed;
  float block = max(uBlock * uPixelRatio, 4.0);
  vec2 pointer = (uPointer - uResolution * 0.5) / block;
  pointer.y += uDepth * 0.4;
  // Aim at mid height, so the lift lands under the cursor rather than behind it.
  vec2 pointerCell = toGrid(pointer) - uDepth * 0.5;
  float reach = max(uRadius / max(uBlock, 1.0), 0.5);

  // Four samples per pixel keep the slanted edges clean.
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 4; i++) {
    vec2 offset = vec2(float(i % 2), float(i / 2)) * 0.5 - 0.25;
    offset = offset.x * vec2(0.9, 0.44) + offset.y * vec2(-0.44, 0.9);
    vec4 c = shade(gl_FragCoord.xy + offset, t, pointerCell, reach);
    sum += vec4(c.rgb * c.a, c.a);
  }
  float alpha = sum.a * 0.25;
  vec2 uv = gl_FragCoord.xy / uResolution;
  fragColor = vec4(sum.a > 0.0 ? sum.rgb / sum.a : uColor.rgb, alpha * fadeMask(uv));
}
`;

const FADES: Record<IsoBlocksFade, number> = { none: 0, radial: 1, edges: 2, top: 3, bottom: 4 };

export function IsoBlocks({
  color = "currentColor",
  opacity = 0.22,
  blockSize = 36,
  depth = 2,
  scale = 1,
  edges = 0.5,
  speed = 1,
  interactive = true,
  highlightColor,
  highlightRadius = 150,
  fade = "none",
  paused = false,
  className,
  children,
}: IsoBlocksProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [block, highlight] = useCssColors(containerRef, [color, highlightColor ?? color]);
  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    animated: speed > 0,
    paused,
    pointer: interactive,
    uniforms: {
      uColor: [...rgb(block), block[3] ?? 1],
      uHighlight: [...rgb(highlight), highlight[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uBlock: Math.max(blockSize, 8),
      uDepth: Math.min(Math.max(depth, 0), 4),
      uScale: scale,
      uEdges: Math.min(Math.max(edges, 0), 1),
      uSpeed: speed,
      uRadius: highlightRadius,
      uFade: FADES[fade],
    },
  });

  return (
    <div ref={containerRef} className={effectContainerClass(className)} data-slot="iso-blocks">
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity,
        background: `repeating-conic-gradient(from 30deg, currentColor 0deg 60deg, transparent 60deg 120deg, color-mix(in srgb, currentColor 45%, transparent) 120deg 180deg) center / ${blockSize}px ${blockSize * 1.73}px`,
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default IsoBlocks;
