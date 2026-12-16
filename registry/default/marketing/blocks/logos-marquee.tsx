"use client"

import * as React from "react"
import { Pause, Play } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/default/animated/marquee"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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

const MARK = "text-white [zoom:1.06] sm:[zoom:1.28] xl:[zoom:1.45]"

function rowItems(logos: MarketingLogo[]) {
  return logos.map((logo) => (
    <span
      key={logo.name}
      data-mark=""
      className="flex h-20 w-50 items-center justify-center sm:h-25 sm:w-64 lg:h-29 lg:w-72 motion-safe:transition-opacity motion-safe:duration-300"
    >
      <LogoItem logo={logo} className={MARK} />
    </span>
  ))
}

/** Both tracks share a play state. The static layout uses the same marks and links. */
export function LogosMarquee({
  title = "Trusted by over 300 teams.",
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
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="wide">
        <div
          data-theme="dark"
          className="relative isolate overflow-hidden rounded-[24px] bg-[#0e1422] py-9 text-white sm:py-14 lg:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-1 bg-[radial-gradient(ellipse_at_55%_-15%,#264c81,transparent_72%)]"
          />
          <div className="mx-auto flex max-w-[56rem] flex-wrap items-center justify-center gap-x-6 gap-y-4 px-6 text-center">
            <MarketingHeading
              id={titleId}
              size="title"
              className="text-[clamp(1.625rem,1.15rem+1.65vw,2.625rem)] leading-[1.12] tracking-[-0.032em] text-white"
            >
              {title}
            </MarketingHeading>
            {animate && (
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="rounded-full border-white/25 bg-white/5 text-white hover:bg-white/15 motion-reduce:hidden"
                aria-controls={rowsId}
                aria-label={paused ? "Play logo animation" : "Pause logo animation"}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </Button>
            )}
          </div>

          {animate && (
            <div
              id={rowsId}
              data-paused={paused || undefined}
              className={cn(
                "mt-7 flex flex-col divide-y divide-white/15 sm:mt-10 motion-reduce:hidden",
                "data-paused:[&_.animate-marquee]:[animation-play-state:paused]!",
                "[&:is(:hover,:focus-within)_.animate-marquee]:[animation-play-state:paused]!",
                "[&:has([data-mark]:hover)_[data-mark]:not(:hover)]:opacity-65"
              )}
            >
              {rows.map((row, index) => (
                <Marquee
                  key={index}
                  gap="0rem"
                  speed={speed}
                  pauseOnHover={false}
                  direction={index === 0 ? "left" : "right"}
                >
                  {rowItems(row)}
                </Marquee>
              ))}
            </div>
          )}

          <ul
            className={cn(
              "m-0 mt-8 grid grid-cols-2 gap-y-2 px-2 sm:mt-10 sm:grid-cols-3 sm:px-9 lg:grid-cols-5",
              animate && "hidden motion-reduce:grid"
            )}
          >
            {logos.map((logo) => (
              <li key={logo.name} className="flex min-h-17 min-w-0 items-center justify-center sm:min-h-24">
                <LogoItem logo={logo} className={cn(MARK, "max-[410px]:[zoom:0.72] lg:max-xl:[zoom:1.18]")} />
              </li>
            ))}
          </ul>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosMarqueeProps }
