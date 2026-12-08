import * as React from "react"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/default/animated/marquee"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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

function Row({ logos }: { logos: MarketingLogo[] }) {
  return logos.map((logo) => (
    <span key={logo.name} className="flex h-[5.5rem] items-center px-7 sm:h-24 sm:px-10">
      <LogoItem
        logo={logo}
        className="text-(--mkt-ink-soft) transition-colors duration-200 hover:text-(--mkt-ink) motion-reduce:transition-none"
      />
    </span>
  ))
}

/**
 * Two rows of logos that drift in opposite directions. Both rows stop
 * while the pointer or keyboard focus is inside, and with reduced motion the
 * logos sit still in a grid.
 */
export function LogosMarquee({
  title = "Policy, legal and ops teams at 300 companies approve their documents in Recto.",
  logos = DEFAULT_LOGOS,
  speed = 48,
  id,
  className,
}: LogosMarqueeProps) {
  const titleId = React.useId()
  const half = Math.ceil(logos.length / 2)
  const rows = [logos.slice(0, half), logos.slice(half)]

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={cn("overflow-x-clip", className)}>
      <MarketingContainer>
        <div className="grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12 lg:items-center">
          <h2
            id={titleId}
            className="mkt-title max-w-[22ch] text-(--mkt-ink) lg:col-span-4 lg:max-w-[18ch]"
          >
            {title}
          </h2>

          <div className="-mx-(--mkt-gutter) min-w-0 lg:col-span-8 lg:ms-0 lg:-me-[max(var(--mkt-gutter),calc((100vw-var(--mkt-width))/2))]">
            {/* Moving rows. They start at the column edge and run off the screen edge, with no fade. */}
            <div
              className={cn(
                "flex flex-col gap-2 motion-reduce:hidden",
                "[&:is(:hover,:focus-within)_.animate-marquee]:[animation-play-state:paused]!"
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

            {/* Reduced motion: the same logos, still, in a grid. */}
            <ul className="m-0 mx-(--mkt-gutter) hidden list-none grid-cols-2 lg:mx-0 gap-y-2 p-0 motion-reduce:grid sm:grid-cols-5">
              {logos.map((logo) => (
                <li
                  key={logo.name}
                  className="flex h-20 items-center"
                >
                  <LogoItem logo={logo} className="text-(--mkt-ink-soft)" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosMarqueeProps }
