import React from "react";
import type { LogoEntry } from "./types";

export interface VariationProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export interface Drawing {
  baseId: string;
  name: string;
  category: string;
  solid: boolean;
  outline: string;
  angular: string;
  soft: string;
  sketch: string;
  pixels: string;
  interior: string;
  // Complex drawings need lighter strokes to keep their counters open.
  density?: number;
  stencilDots?: string;
}

export type Style =
  | "default"
  | "rounded"
  | "filled"
  | "doodle"
  | "sharp"
  | "duotone"
  | "bubble"
  | "broken"
  | "pixel"
  | "stencil";

export function describe(
  { baseId, category, name }: Drawing,
  variant: Style,
): LogoEntry["metadata"] {
  return {
    id: variant === "default" ? baseId : `${baseId}_${variant}`,
    baseId,
    name,
    category,
    variant,
    tags: [],
    viewBox: "0 0 24 24",
  };
}

// Keep the paths shared across styles, and the browser out of the render path.
export function draw(displayName: string, art: Drawing, style: Style) {
  const Icon = React.forwardRef<SVGSVGElement, VariationProps>(
    ({ size = 24, strokeWidth = 2, ...props }, ref) => {
      const pixel = style === "pixel";
      const density = art.density ?? 0;
      const square = style === "sharp";
      const width =
        strokeWidth *
        (art.solid ? 0.3 : 1) *
        (style === "rounded" ? 1.14 : style === "sharp" ? 0.87 : 1);
      const path =
        style === "sharp"
          ? art.angular
          : style === "doodle"
            ? art.sketch
            : style === "bubble" || style === "rounded"
              ? art.soft
              : art.outline;
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          ref={ref}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={pixel || art.solid ? "currentColor" : "none"}
          stroke={pixel ? "none" : "currentColor"}
          strokeWidth={width}
          strokeLinecap={square ? "square" : "round"}
          strokeLinejoin={square ? "miter" : "round"}
          strokeMiterlimit={2}
          {...props}
        >
          {pixel ? (
            <path d={art.pixels} />
          ) : style === "stencil" ? (
            <>
              <path
                d={art.angular}
                fill="none"
                strokeWidth={art.solid ? 1.35 : 2.8 - density * 0.7}
                strokeDasharray="9 2.25"
                strokeLinecap="butt"
                strokeLinejoin="bevel"
              />
              {art.stencilDots && (
                <path d={art.stencilDots} fill="currentColor" stroke="none" />
              )}
            </>
          ) : style === "broken" ? (
            <path
              d={path}
              fill="none"
              strokeWidth={art.solid ? width * 2.25 : width * 0.9}
              strokeDasharray="13 4.5"
              strokeDashoffset="4"
            />
          ) : style === "duotone" ? (
            <>
              <path
                d={art.interior || path}
                fill={art.interior && !art.solid ? "currentColor" : "none"}
                fillRule="evenodd"
                opacity="0.25"
                stroke={art.interior && !art.solid ? "none" : "currentColor"}
                strokeWidth={Math.min(width * 1.9, 3.75)}
              />
              <path d={path} />
            </>
          ) : style === "filled" ? (
            <>
              {/* A solid backdrop would hide open details like the plus in CirclePlus. */}
              {art.interior === path && (
                <path
                  d={art.interior}
                  fill="currentColor"
                  fillRule="evenodd"
                  stroke="none"
                />
              )}
              <path d={path} strokeWidth={width * (art.interior === path ? 1.05 : 1.45)} />
            </>
          ) : style === "bubble" ? (
            <path
              d={path}
              strokeWidth={width * (1.6 - density * 0.5)}
              transform="translate(0.72 0.72) scale(.94)"
            />
          ) : style === "doodle" ? (
            <path d={path} strokeWidth={width * 0.78} />
          ) : (
            <path d={path} />
          )}
        </svg>
      );
    },
  );
  Icon.displayName = displayName;
  return Icon;
}

export function variationEntries(
  exports: Record<string, unknown>,
): Record<string, LogoEntry> {
  const entries: Record<string, LogoEntry> = {};
  for (const key of Object.keys(exports)) {
    if (!key.endsWith("Metadata")) continue;
    const name = key.slice(0, -"Metadata".length);
    entries[name] = {
      Component: exports[name] as LogoEntry["Component"],
      metadata: exports[key] as LogoEntry["metadata"],
    };
  }
  return entries;
}
