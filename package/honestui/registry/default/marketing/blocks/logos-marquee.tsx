"use client"

import * as React from "react"
import { Pause, Play } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/default/animated/marquee"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

interface LogosMarqueeProps {
  title?: React.ReactNode
  /** Split into two rows that run in opposite directions. Eight to twelve read best. */
  logos?: MarketingLogo[]
  /** Seconds for one row to make a full loop. Higher is slower. */
  speed?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LOGOS: MarketingLogo[] = [
  LOGOS.harrow,
  LOGOS.kiln,
  LOGOS.tidewater,
  LOGOS.osprey,
  LOGOS.fathom,
  LOGOS.nomen,
  LOGOS.alder,
  LOGOS.bract,
  LOGOS.sundial,
  LOGOS.passage,
]

// Marks are drawn at text size; the band sets them larger.
const MARK = "[zoom:1.2] sm:[zoom:1.45] lg:[zoom:1.6]"

function Row({ logos }: { logos: MarketingLogo[] }) {
  return logos.map((logo) => (
    <span
      key={logo.name}
      data-mark=""
      className="flex h-24 items-center px-8 sm:h-28 sm:px-12 lg:h-32 lg:px-16 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-(--mkt-ease)"
    >
      <LogoItem
        logo={logo}
        className={cn(
          MARK,
          "text-(--mkt-ink-soft) motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)"
        )}
      />
    </span>
  ))
}

/**
 * A display line, then two rows of large logos that run edge to edge in
 * opposite directions. Both rows stop while the pointer or keyboard focus is
 * inside, and the mark under the pointer stays in ink while the rest step
 * back. With reduced motion the logos sit still in a grid.
 */
export function LogosMarquee({
  title = "Policy, legal and ops teams at 300 companies approve their documents in Recto.",
  logos = DEFAULT_LOGOS,
  speed = 48,
  id,
  className,
}: LogosMarqueeProps) {
  const titleId = React.useId()
  const rowsId = React.useId()
  const [paused, setPaused] = React.useState(false)
  if (!logos.length) return null
  const animate = logos.length > 1 && Number.isFinite(speed) && speed > 0
  const half = Math.ceil(logos.length / 2)
  const rows = [logos.slice(0, half), logos.slice(half)]

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={cn("overflow-x-clip", className)}>
      <MarketingContainer className="flex flex-wrap items-end justify-between gap-5">
        <MarketingHeading
          id={titleId}
          size="title"
          className="-ms-[0.03em] max-w-[34ch] text-[clamp(1.625rem,1.15rem+1.9vw,2.75rem)] leading-[1.08] tracking-[-0.036em]"
        >
          {title}
        </MarketingHeading>
        {animate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full motion-reduce:hidden"
            aria-controls={rowsId}
            aria-label={paused ? "Play logo animation" : "Pause logo animation"}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {paused ? "Play" : "Pause"}
          </Button>
        )}
      </MarketingContainer>

      {/*
        Two rows that run edge to edge, with no fade. Pointing at a mark stops
        both rows and steps every other mark back, so the one you read stands
        out.
      */}
      {animate && (
        <div
          id={rowsId}
          data-paused={paused || undefined}
          className={cn(
            "data-paused:[&_.animate-marquee]:[animation-play-state:paused]!",
            "mt-[clamp(2rem,1.25rem+2.5vw,3.5rem)] flex flex-col motion-reduce:hidden",
            "[&:is(:hover,:focus-within)_.animate-marquee]:[animation-play-state:paused]!",
            "[&:has([data-mark]:hover)_[data-mark]:not(:hover)]:opacity-30",
            "[&_[data-mark]:hover_[data-slot=logo-item]]:text-(--mkt-ink)"
          )}
        >
          {rows.map((row, index) => (
            <Marquee
              key={index}
              fade={false}
              gap="0rem"
              speed={speed}
              pauseOnHover={false}
              direction={index === 0 ? "left" : "right"}
            >
              {Row({ logos: row })}
            </Marquee>
          ))}
        </div>
      )}

      {/* Reduced motion: the same logos, still, in a grid. */}
      <MarketingContainer className={animate ? "hidden motion-reduce:block" : undefined}>
        <ul className="m-0 mt-10 grid list-none grid-cols-2 gap-x-8 gap-y-4 p-0 sm:grid-cols-3 lg:grid-cols-5">
          {logos.map((logo) => (
            <li key={logo.name} className="flex h-24 items-center">
              <LogoItem logo={logo} className={cn(MARK, "text-(--mkt-ink-soft)")} />
            </li>
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosMarqueeProps }
