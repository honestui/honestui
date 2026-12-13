"use client";

import { ShaderContainerStyle, ShaderStill } from "./shader-container";
import React, { useRef, useState } from "react";
import { CORE_UNIFORMS, effectContainerClass, rgb, useCssColors, useEffectCanvas } from "./effect-canvas";

export interface DottedGlobePoint {
  /** Latitude in degrees, from -90 (south) to 90 (north). */
  lat: number;
  /** Longitude in degrees, from -180 (west) to 180 (east). */
  lng: number;
}

export interface DottedGlobeArc {
  from: DottedGlobePoint;
  to: DottedGlobePoint;
}

export interface DottedGlobeProps {
  /** Dot color. Any CSS color; `currentColor` follows the text color and theme. */
  color?: string;
  /** Color of markers and arcs. */
  accentColor?: string;
  /** Opacity of the brightest dots, from 0 to 1. */
  opacity?: number;
  /** Dot diameter as a share of the space between dots, from 0.1 to 0.9. */
  dotSize?: number;
  /** Number of dot rows from pole to pole. */
  density?: number;
  /** Opacity of the dots on the far side, seen through the globe. 0 hides them. */
  backOpacity?: number;
  /** How far the north pole leans toward the viewer, in degrees. */
  tilt?: number;
  /** Longitude facing the viewer at the start, in degrees. */
  rotation?: number;
  /** Rotation speed. 0 holds the globe still; negative values spin the other way. */
  speed?: number;
  /** Up to 16 places drawn as accent dots with a soft pulse. */
  markers?: readonly DottedGlobePoint[];
  /** Up to 8 great-circle arcs lifted above the surface, with a light traveling along each. */
  arcs?: readonly DottedGlobeArc[];
  /** Height of the arcs, from 0 (flat on the surface) to 2. */
  arcHeight?: number;
  /** Draw dots only on land, so the continents show. `false` covers the whole sphere. */
  land?: boolean;
  /** With `land`, the opacity of the ocean dots as a share of the land dots, from 0 to 1. */
  oceanOpacity?: number;
  /** Let people drag horizontally to turn the globe. */
  interactive?: boolean;
  /** Render one still frame. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const MAX_MARKERS = 16;
const MAX_ARCS = 8;
const ARC_SEGMENTS = 36;

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${CORE_UNIFORMS}
#define PI 3.14159265359
#define MAX_MARKERS ${MAX_MARKERS}
#define MAX_ARCS ${MAX_ARCS}
#define ARC_SEGMENTS ${ARC_SEGMENTS}
uniform vec4 uColor;
uniform vec4 uAccent;
uniform float uOpacity;
uniform float uDotSize;
uniform float uDensity;
uniform float uBack;
uniform float uTilt;
uniform float uSpinBase;
uniform float uSpinRate;
uniform vec2 uMarkers[MAX_MARKERS];
uniform int uMarkerCount;
uniform vec4 uArcs[MAX_ARCS];
uniform int uArcCount;
uniform float uArcHeight;
uniform sampler2D uLand;
uniform float uHasLand;
uniform float uOcean;
out vec4 fragColor;

float gSpinC;
float gSpinS;
float gTiltC;
float gTiltS;

// Globe space: y is north, longitude 0 faces +z. View space: +z faces the viewer.
vec3 toView(vec3 p) {
  vec3 q = vec3(gSpinC * p.x + gSpinS * p.z, p.y, -gSpinS * p.x + gSpinC * p.z);
  return vec3(q.x, gTiltC * q.y - gTiltS * q.z, gTiltS * q.y + gTiltC * q.z);
}
vec3 toGlobe(vec3 v) {
  vec3 q = vec3(v.x, gTiltC * v.y + gTiltS * v.z, -gTiltS * v.y + gTiltC * v.z);
  return vec3(gSpinC * q.x - gSpinS * q.z, q.y, gSpinS * q.x + gSpinC * q.z);
}
vec3 fromLatLng(vec2 ll) {
  float c = cos(ll.x);
  return vec3(c * sin(ll.y), sin(ll.x), c * cos(ll.y));
}

// Coverage of the nearest lattice dot. Rows are evenly spaced in latitude and
// each row holds as many dots as fit its circumference, with alternate rows
// offset by half a step, so spacing stays even from the equator to the poles.
float lattice(vec3 p, float aa, out vec2 cell) {
  float lat = asin(clamp(p.y, -1.0, 1.0));
  float lng = atan(p.x, p.z);
  float rowStep = PI / uDensity;
  float row = clamp(floor(lat / rowStep + 0.5), -floor(uDensity * 0.5), floor(uDensity * 0.5));
  float rowLat = row * rowStep;
  float count = max(1.0, floor(2.0 * PI * cos(rowLat) / rowStep + 0.5));
  float lngStep = 2.0 * PI / count;
  float offset = mod(row, 2.0) * 0.5 * lngStep;
  float rowLng = floor((lng - offset) / lngStep + 0.5) * lngStep + offset;
  cell = vec2(rowLat, rowLng);
  float d = length(p - fromLatLng(cell));
  float radius = rowStep * 0.5 * uDotSize;
  return 1.0 - smoothstep(radius - aa, radius + aa, d);
}

// Whether a dot's center is on land, read from an equirectangular mask with
// north at the top. Ocean dots keep uOcean of their strength.
float landAt(vec2 cell) {
  if (uHasLand < 0.5) return 1.0;
  float lng = mod(cell.y + PI, 2.0 * PI) - PI;
  vec2 uv = vec2(lng / (2.0 * PI) + 0.5, 0.5 - cell.x / PI);
  return mix(uOcean, 1.0, step(0.5, texture(uLand, uv).r));
}

void over(inout vec4 acc, vec3 color, float alpha) {
  alpha = clamp(alpha, 0.0, 1.0);
  acc.rgb = color * alpha + acc.rgb * (1.0 - alpha);
  acc.a = alpha + acc.a * (1.0 - alpha);
}

float segmentDistance(vec2 p, vec2 a, vec2 b, out float h) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  float dpr = uPixelRatio;
  float spin = uSpinBase + uTime * uSpinRate;
  gSpinC = cos(spin);
  gSpinS = sin(spin);
  gTiltC = cos(uTilt);
  gTiltS = sin(uTilt);

  vec2 center = uResolution * 0.5;
  float radiusPx = min(uResolution.x, uResolution.y) * 0.5 * 0.86;
  vec2 q = (gl_FragCoord.xy - center) / radiusPx;
  float r2 = dot(q, q);
  float r = sqrt(r2);

  vec4 acc = vec4(0.0);
  vec3 base = uColor.rgb;
  float baseAlpha = uOpacity * uColor.a;

  // A faint halo just outside the edge, so the sphere reads against any surface.
  if (r > 1.0) {
    float halo = exp(-(r - 1.0) * 22.0) * 0.07;
    over(acc, base, halo * baseAlpha / max(uOpacity, 1e-3));
  }

  if (r2 < 1.0) {
    float z = sqrt(1.0 - r2);
    // One pixel spans more of the surface near the edge, where it is foreshortened.
    float aaFront = 1.1 / (radiusPx * max(z, 0.12));

    if (uBack > 0.0) {
      vec3 back = toGlobe(vec3(q, -z));
      vec2 backCell;
      float c = lattice(back, aaFront, backCell) * landAt(backCell);
      over(acc, base, c * uBack * uColor.a * (0.55 + 0.45 * z));
    }

    vec3 normal = vec3(q, z);
    vec3 front = toGlobe(normal);
    vec2 frontCell;
    float c = lattice(front, aaFront, frontCell) * landAt(frontCell);
    vec3 light = normalize(vec3(-0.45, 0.55, 0.7));
    float shade = mix(0.32, 1.0, clamp(dot(normal, light) * 0.5 + 0.5, 0.0, 1.0));
    float limb = mix(0.35, 1.0, smoothstep(0.0, 0.35, z));
    over(acc, base, c * baseAlpha * shade * limb);

    // A thin rim inside the edge.
    float rim = smoothstep(0.9, 1.0, r) * (1.0 - smoothstep(0.995, 1.0, r));
    over(acc, base, rim * 0.08 * uColor.a);
  }

  // Arcs: a polyline through the lifted great circle, drawn in screen space and
  // dimmed where the globe hides it. A short light travels from start to end.
  for (int j = 0; j < MAX_ARCS; j++) {
    if (j >= uArcCount) break;
    vec3 a = fromLatLng(uArcs[j].xy);
    vec3 b = fromLatLng(uArcs[j].zw);
    float omega = acos(clamp(dot(a, b), -1.0, 1.0));
    if (omega < 1e-3) continue;
    float lift = (0.04 + 0.34 * omega / PI) * uArcHeight;
    float best = 1e9;
    float bestS = 0.0;
    float bestHidden = 0.0;
    vec3 prevView = toView(a);
    vec2 prev = center + prevView.xy * radiusPx;
    for (int k = 1; k <= ARC_SEGMENTS; k++) {
      float s = float(k) / float(ARC_SEGMENTS);
      vec3 p = (sin((1.0 - s) * omega) * a + sin(s * omega) * b) / sin(omega);
      p *= 1.0 + lift * sin(PI * s);
      vec3 v = toView(p);
      vec2 next = center + v.xy * radiusPx;
      float h;
      float d = segmentDistance(gl_FragCoord.xy, prev, next, h);
      if (d < best) {
        best = d;
        bestS = (float(k - 1) + h) / float(ARC_SEGMENTS);
        vec3 m = mix(prevView, v, h);
        bestHidden = m.z < 0.0 ? 1.0 - smoothstep(0.985, 1.02, length(m.xy)) : 0.0;
      }
      prev = next;
      prevView = v;
    }
    float halfWidth = 0.8 * dpr;
    float line = 1.0 - smoothstep(halfWidth - 0.6, halfWidth + 0.6, best);
    float head = fract(uTime * 0.22 + float(j) * 0.37) * 1.5 - 0.25;
    float trail = smoothstep(head - 0.3, head, bestS) * step(bestS, head);
    float alpha = line * (0.3 + 0.7 * trail) * mix(1.0, 0.12, bestHidden);
    over(acc, uAccent.rgb, alpha * uAccent.a);
  }

  // Markers: a solid dot and a ring that grows and fades.
  float markerRadius = max(PI / uDensity * radiusPx * 0.32, 2.2 * dpr);
  for (int i = 0; i < MAX_MARKERS; i++) {
    if (i >= uMarkerCount) break;
    vec3 v = toView(fromLatLng(uMarkers[i]));
    float visible = mix(min(uBack * 2.0, 0.35), 1.0, smoothstep(-0.06, 0.06, v.z));
    float d = length(gl_FragCoord.xy - (center + v.xy * radiusPx));
    float dotAlpha = 1.0 - smoothstep(markerRadius - 0.75, markerRadius + 0.75, d);
    float phase = fract(uTime * 0.45 + float(i) * 0.173);
    float ringRadius = markerRadius * (1.4 + phase * 3.2);
    float ring = (1.0 - smoothstep(0.5 * dpr, 1.3 * dpr, abs(d - ringRadius))) * (1.0 - phase) * 0.6;
    over(acc, uAccent.rgb, max(dotAlpha, ring) * visible * uAccent.a);
  }

  fragColor = acc.a > 0.0 ? vec4(acc.rgb / acc.a, acc.a) : vec4(0.0);
}
`;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

function packMarkers(markers: readonly DottedGlobePoint[]) {
  const values = new Array<number>(MAX_MARKERS * 2).fill(0);
  markers.slice(0, MAX_MARKERS).forEach((marker, index) => {
    values[index * 2] = toRadians(marker.lat);
    values[index * 2 + 1] = toRadians(marker.lng);
  });
  return values;
}

function packArcs(arcs: readonly DottedGlobeArc[]) {
  const values = new Array<number>(MAX_ARCS * 4).fill(0);
  arcs.slice(0, MAX_ARCS).forEach((arc, index) => {
    values[index * 4] = toRadians(arc.from.lat);
    values[index * 4 + 1] = toRadians(arc.from.lng);
    values[index * 4 + 2] = toRadians(arc.to.lat);
    values[index * 4 + 3] = toRadians(arc.to.lng);
  });
  return values;
}

// Land at one degree, 360 by 180, north first, from Natural Earth's 1:110m
// land (public domain). Alternating water and land run lengths, water first;
// each run is 5-bit groups, most significant first, and a character at or
// past "W" (32) means more groups follow.
const LAND_RUNS = "YdTCfD21LFPf3P4X729eK76D3XJX3213M4X96b7L8XFU824Y47aJ35513341D2XLX07YH5a8341G16A9XIX1441YG2a548273252A9XHYM4X0Ba371353221615MX7YD6RON8Z52M611PX5YC3ROZU8924415232213MX3YB3OX01544D3YS6191335124931MX1YA4D48XGA6X31XN41E53133G11HX1YA4C4121XL31221DXGAX5B743KET21XF7X461YMX5O4F3E3414545AD21RXAFR4361YU2821CXL6371362567GOXCME23A251ZDCYC164229ALXFR322P2ZE13612YF9C9IXGK263S1ZB174YH11B632ADH9QA3A5aC61813Y9244318EBJ7QA3B2aDA29Y6522197EAXIB2aTGY9824173H7XHC3aS11FY8G6N6XGC4a82329MH2XKG8O3XGD4a579R822AXDH932Y5D721ZP2453X83GXDFA14XQ293267ZLI3X8213IX9GFXO4C115511ZKH6X52QXCBFXO3B3145ZLI7X22TXE8IXM4A2137ZJJ7X11X1XH2NXG323A1631ZLJ5Y213XF3NXF3337a611D4Y8XE3NXF2362a911D2YAXG1M11XJ53a911E1YA11Y231XJ24aC12YP21XP324211XKaE22YTXM1366XGaH21YT11XP9111XIaE31YTXR1121XQX1133Z442YSXVXSE1G322Z4Z3XO22XVD3E9Z261YTXMXU339342CCYV64YRXLXUC834AEYP94YSXLXUBA439454YPZAXIY1A725315212YS17B2YUXIY198261333YT3123C2YVXGY29L33YR73C1Z0XFY38E2624YS124393Z1XEY616AB162122YL5375Z2XDY613DPYK7248Z3XBY6HQYK614312Z9X7Y7JOYM94ZDX5Y7O62CYM92ZF21X1Y7Q47314YN81ZH12X0Y7T1Z5ZS12H4262Y7XA1F2Y8ZS11GD2Y6XD1D3Y7ZR31EE3Y3XE3D4Y4ZU13CF211Y0XG2E7XVa012CG1Y1XI2D117XSa113AYJXI2E33AXK21a39YIXK3K9XH31a58E113XVXK3LAL1N51a68I2XSXM2KBH5G12aF973A2XRXL3JEE6EZ11XI954E3XMXL4HFC9C32aH925E611XIXM3GGBAC31aLDY8XN3DIABDD2aBBY7XO4AK9CEC2aH9Y3XP39M6IBB2aI9Y2XQ26P6IBB2aK6Y3XR14S5IBD2aL4Y2XSX05I227F1aL2B1XOXR62P4J136D121aK3741523XEXR16P4I153C1aS221341AXFY1P311H161C161aM42IXFXVR121H2N111aP12JXEXVU2H1M113aSJXFXSV2I2E261aTPXBA5XCXJ3D3b4PXC1DXAXG232B5b4QXTX5XI222A4b4SXTX4XK22277b3TXRX4XM31159A1aNUXRX2XO4692441aNVXQX1XQ459E1aIX4XMX1XR3672393aHX411XLVXS54723B124aCX9XITXU482311141312Aa8XBXHSY03G1D9a6XEXFRY12G1B1382112ZVXEXFRY33P13A71ZSXDXGQY46P9B1ZQXCXGQYB122111131D332a5XBXHRYF141M2B2ZOXAXHRZE1a4X8XJQYS191aCX7XJS81YH651aDX5XKS81YG662aCX5XJT72YC21763aCX4XJS73YAC63aEX2XJS46YAE35L1B1ZDX0XJQ65Y9I15X01ZFUXKO85Y9OaGUXLM95Y8QaFUXLM95Y5VF1ZTTXNL85Y3X2G1ZSSXOM75Y2X4aCPXRL94Y2X5aAOXUK93Y2X7a9NXVIC1Y4X7a8MY0IYGX8a8MY0IYHX7a8MY1GYJX7a7LY3EYKX6a7MY3EYKX6a7LY5CYMX5a8JY6BYNA8Ia8JY79YO9B21Da9E13Y92YV3G11Ea8Gc3CN1ZHGc5AO1ZFHc5AP1ZFEcA112S3ZDBdC3ZDCdD2ZD9cI3O211ZEBcG3N3ZH8cJ1N3ZH9d93ZI8dA4ZI8dB2ZJ9gU9gV8a91cN6h2683gO4h46h46h51Yw92h31h51c61aT3ZJ6XC464F6aS3ZHCMY0aI3ZCQAY7aA225YV62U7YHa2316Y442A2XC5YOZS716XI22YB4Z3ZQ6XGbOXU222I53A435CXDbPXNA132711AX6XFbMXGYHXEbNXIYCXAc0X6YJXBc4X034YFT58cBV3AY8Q8DbVJZmG";
const LAND_DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

let landMask: HTMLCanvasElement | null = null;
function getLandMask() {
  if (landMask || typeof document === "undefined") return landMask;
  const width = 360;
  const height = 180;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(width, height);
  let cell = 0;
  let isLand = false;
  let run = 0;
  for (const char of LAND_RUNS) {
    const digit = LAND_DIGITS.indexOf(char);
    run = run * 32 + (digit & 31);
    if (digit >= 32) continue;
    if (isLand) {
      for (let i = cell; i < cell + run; i++) {
        image.data[i * 4] = 255;
        image.data[i * 4 + 3] = 255;
      }
    }
    cell += run;
    run = 0;
    isLand = !isLand;
  }
  context.putImageData(image, 0, 0);
  landMask = canvas;
  return landMask;
}

const NO_POINTS: readonly DottedGlobePoint[] = [];
const NO_ARCS: readonly DottedGlobeArc[] = [];

export function DottedGlobe({
  color = "currentColor",
  accentColor = "#3b82f6",
  opacity = 0.75,
  dotSize = 0.38,
  density = 56,
  backOpacity = 0.08,
  tilt = 18,
  rotation = 0,
  speed = 1,
  markers = NO_POINTS,
  arcs = NO_ARCS,
  arcHeight = 1,
  land = true,
  oceanOpacity = 0,
  interactive = true,
  paused = false,
  className,
  children,
}: DottedGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragTurn, setDragTurn] = useState(0);
  const dragRef = useRef<{ id: number; x: number } | null>(null);
  const [dot, accent] = useCssColors(containerRef, [color, accentColor]);
  // Built once in the browser. It only feeds the canvas, never the markup.
  const [mask] = useState(getLandMask);

  useEffectCanvas(containerRef, {
    fragment: FRAGMENT,
    textures: { uLand: land ? mask : null },
    animated: speed !== 0 || markers.length > 0 || arcs.length > 0,
    paused,
    uniforms: {
      uColor: [...rgb(dot), dot[3] ?? 1],
      uAccent: [...rgb(accent), accent[3] ?? 1],
      uOpacity: Math.min(Math.max(opacity, 0), 1),
      uDotSize: Math.min(Math.max(dotSize, 0.1), 0.9),
      uDensity: Math.round(Math.min(Math.max(density, 8), 160)),
      uBack: Math.min(Math.max(backOpacity, 0), 1),
      uTilt: toRadians(Math.min(Math.max(tilt, -90), 90)),
      uSpinBase: -toRadians(rotation) + dragTurn,
      uSpinRate: 0.12 * speed,
      uMarkers: packMarkers(markers),
      uMarkerCount: Math.min(markers.length, MAX_MARKERS),
      uArcs: packArcs(arcs),
      uArcCount: Math.min(arcs.length, MAX_ARCS),
      uArcHeight: Math.min(Math.max(arcHeight, 0), 2),
      uHasLand: land && mask ? 1 : 0,
      uOcean: Math.min(Math.max(oceanOpacity, 0), 1),
    },
  });

  const dragHandlers = interactive
    ? {
        onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
          if (event.button !== 0) return;
          dragRef.current = { id: event.pointerId, x: event.clientX };
          event.currentTarget.setPointerCapture(event.pointerId);
        },
        onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
          const drag = dragRef.current;
          if (!drag || drag.id !== event.pointerId) return;
          const size = Math.min(event.currentTarget.clientWidth, event.currentTarget.clientHeight) || 1;
          const delta = event.clientX - drag.x;
          drag.x = event.clientX;
          // Dragging across the globe's diameter turns it about half a revolution.
          setDragTurn((turn) => turn + (delta / size) * Math.PI * 1.15);
        },
        onPointerUp: () => {
          dragRef.current = null;
        },
        onPointerCancel: () => {
          dragRef.current = null;
        },
      }
    : {};

  return (
    <div
      ref={containerRef}
      className={effectContainerClass(
        className,
        interactive ? "cursor-grab touch-pan-y select-none active:cursor-grabbing" : "",
      )}
      {...dragHandlers}
    >
      <ShaderContainerStyle />
      <ShaderStill style={{
        color, opacity, margin: "auto", height: "86%", width: "auto", aspectRatio: "1", borderRadius: "50%",
        background: "radial-gradient(circle, currentColor 0.85px, transparent 1.25px) center / 5px 5px",
        maskImage: "radial-gradient(circle at 34% 29%, #000, #0004 66%, #000b 83%)",
        boxShadow: "inset 0 0 16px currentColor",
      }} />
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default DottedGlobe;
