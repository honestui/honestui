"use client";

import React, { useId } from "react";
import { ShaderContainerStyle } from "./shader-container";

export interface DitherWaveProps {
  /** Color of the sea. Any CSS color, including custom properties. */
  color?: string;
  /** Color behind the wave, which the pale edge and the foam fade toward. */
  backgroundColor?: string;
  /** Distance between dots in CSS pixels. */
  dotSize?: number;
  /** How far the edge dissolves into dots, in CSS pixels. 0 is a hard edge. */
  softness?: number;
  /** Draw the pale second wave below the first. */
  foam?: boolean;
  /** Speed of the tide. 0 holds it still. */
  speed?: number;
  /** Hold the tide where it is. */
  paused?: boolean;
  className?: string;
  children?: React.ReactNode;
}

// Drawn in a 1280 by 620 box that stretches to the container. The paths start
// well above and beside the box so their blurred outer edges never show.
const WAVE =
  "M-400 -400H1680V350C1580 315 1150 300 1040 350C960 390 940 430 860 450C700 495 560 500 420 460C280 420 120 400 -400 440Z";
const FOAM =
  "M-400 -400H1680V382C1580 347 1150 332 1040 382C960 422 940 462 860 482C700 527 560 532 420 492C280 452 120 432 -400 472Z";
const SOLID =
  "M-400 -400H1680V240C1580 205 1150 190 1040 240C960 280 940 320 860 340C700 385 560 390 420 350C280 310 120 290 -400 330Z";

// One stylesheet for every instance. React hoists it into <head> once, keyed
// by href. Each instance sets only its duration inline.
const CSS = `@keyframes hui-dither-wave-tide{from{transform:translate3d(0,-6px,0)}to{transform:translate3d(0,22px,0)}}
.hui-dither-wave-tide{animation:hui-dither-wave-tide 7s ease-in-out infinite alternate;will-change:transform}
@media (prefers-reduced-motion:reduce){.hui-dither-wave-tide{animation:none!important}}`;

/** Covers the box plus room for the tide to move without showing an edge. */
const COVER = { x: 0, y: -40, width: "100%", height: "120%" } as const;

/**
 * Room past the edges for the blur, and no more. Safari drops a filter whose
 * pixels outgrow its buffer, which a larger box does on 3x phones and Retina
 * desktops.
 */
const FILTER = { x: "-8%", y: "-5%", width: "116%", height: "112%" } as const;

/** Stretches a path to the container while filters outside it stay in CSS pixels. */
function Stretch({ d, fill }: { d: string; fill: string }) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 1280 620" preserveAspectRatio="none" overflow="visible">
      <path d={d} fill={fill} />
    </svg>
  );
}

/**
 * A sea of color whose lower edge breaks into a grid of dots, rising and
 * falling like a slow tide. Drawn with SVG filters, so it needs no WebGL and
 * appears with the first paint of a server-rendered page.
 */
export function DitherWave({
  color = "#2563ff",
  backgroundColor = "var(--background, #fff)",
  dotSize = 5,
  softness = 30,
  foam = true,
  speed = 1,
  paused = false,
  className,
  children,
}: DitherWaveProps) {
  const id = `dither-wave-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const cell = Math.max(dotSize, 2);
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className ?? "");

  const tide = (seconds: number, delay = 0): React.CSSProperties =>
    speed > 0
      ? {
          animationDuration: `${seconds / speed}s`,
          animationDelay: `${delay / speed}s`,
          animationPlayState: paused ? "paused" : "running",
        }
      : { animation: "none" };

  return (
    <div
      data-slot="dither-wave"
      className={[positioned ? "" : "relative", "hui-effect isolate overflow-hidden", className].filter(Boolean).join(" ")}
      style={
        {
          "--hui-dither-wave-color": color,
          "--hui-dither-wave-background": backgroundColor,
          backgroundColor: "var(--hui-dither-wave-background)",
        } as React.CSSProperties
      }
    >
      <ShaderContainerStyle />
      <style href="hui-dither-wave" precedence="default">
        {CSS}
      </style>
      <svg
        aria-hidden="true"
        focusable="false"
        fill="none"
        width="100%"
        height="100%"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id={`${id}-sea`} x1="0" y1="16%" x2="0" y2="113%" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--hui-dither-wave-color) 82%, #000)" }} />
            <stop offset="0.55" style={{ stopColor: "var(--hui-dither-wave-color)" }} />
            <stop
              offset="1"
              style={{
                stopColor: "color-mix(in srgb, var(--hui-dither-wave-color) 60%, var(--hui-dither-wave-background))",
              }}
            />
          </linearGradient>
          <pattern id={`${id}-dots`} width={cell} height={cell} patternUnits="userSpaceOnUse">
            <rect width={cell * 0.72} height={cell * 0.72} fill="#fff" />
          </pattern>
          {/* Blurs the shape, then keeps only the pixels that outweigh the noise. */}
          <filter
            id={`${id}-dither`}
            {...FILTER}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation={Math.max(softness, 0)} result="blur" />
            <feTurbulence type="fractalNoise" baseFrequency={1.05 / cell} numOctaves="1" seed="11" result="noise" />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.35"
              result="grain"
            />
            <feComposite in="blur" in2="grain" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="sum" />
            <feComponentTransfer in="sum">
              <feFuncA type="linear" slope="60" intercept="0" />
            </feComponentTransfer>
          </filter>
          <filter
            id={`${id}-soft`}
            {...FILTER}
            filterUnits="userSpaceOnUse"
          >
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <mask id={`${id}-grid`} maskUnits="userSpaceOnUse" {...COVER}>
            <rect {...COVER} fill={`url(#${id}-dots)`} />
          </mask>
          {[
            { name: "wave", d: WAVE },
            ...(foam ? [{ name: "foam", d: FOAM }] : []),
          ].map(({ name, d }) => (
            <mask key={name} id={`${id}-${name}`} maskUnits="userSpaceOnUse" {...COVER} style={{ maskType: "alpha" }}>
              <g mask={`url(#${id}-grid)`}>
                <g filter={`url(#${id}-dither)`}>
                  <Stretch d={d} fill="#fff" />
                </g>
              </g>
            </mask>
          ))}
        </defs>
        {/* Open sea that never moves, so a falling tide cannot bare the top edge. */}
        <rect width="100%" height="24%" fill={`url(#${id}-sea)`} />
        {foam ? (
          <rect
            {...COVER}
            className="hui-dither-wave-tide"
            mask={`url(#${id}-foam)`}
            style={{
              fill: "color-mix(in srgb, var(--hui-dither-wave-color) 28%, var(--hui-dither-wave-background))",
              ...tide(9, -3),
            }}
          />
        ) : null}
        <rect
          {...COVER}
          className="hui-dither-wave-tide"
          fill={`url(#${id}-sea)`}
          mask={`url(#${id}-wave)`}
          style={tide(7)}
        />
        <g className="hui-dither-wave-tide" filter={`url(#${id}-soft)`} style={tide(7)}>
          <Stretch d={SOLID} fill={`url(#${id}-sea)`} />
        </g>
      </svg>
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}

export default DitherWave;
