"use client"

import { FlutedGlass } from "honestui/shaders"

import { cn } from "@/lib/utils"

import "./marketing.css"

interface StageBackdropProps {
  /** Width of one rib in pixels. */
  ribSize?: number
  className?: string
}

/**
 * Ribbed glass in tints of the theme's accent color. It drifts slowly, stops
 * off screen, holds one still frame with reduced motion, and falls back to the
 * same tints without WebGL.
 */
function StageBackdrop({ ribSize = 30, className }: StageBackdropProps) {
  return (
    <div
      data-slot="stage-backdrop"
      aria-hidden="true"
      className={cn(
        "mkt-glass pointer-events-none absolute inset-0 -z-1 overflow-hidden",
        className
      )}
    >
      <FlutedGlass
        className="absolute -inset-px bg-transparent!"
        fluteSize={ribSize}
        distortion={0.7}
        frost={0.5}
        shading={0.18}
        highlight={0.12}
        dispersion={0}
        speed={0.35}
        sourceColors={["var(--mkt-glass-1)", "var(--mkt-glass-2)", "var(--mkt-glass-3)"]}
      />
    </div>
  )
}

export { StageBackdrop }
export type { StageBackdropProps }
