import * as React from "react"

import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

interface LogosDividedGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Eight fills the grid: four columns on desktop, two on a phone. */
  logos?: MarketingLogo[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LOGOS: MarketingLogo[] = [
  LOGOS.harrow,
  LOGOS.tidewater,
  LOGOS.kiln,
  LOGOS.osprey,
  LOGOS.sundial,
  LOGOS.alder,
  LOGOS.passage,
  LOGOS.bract,
]

/** Two rows of logos in one frame, for a page with a longer customer list. */
export function LogosDividedGrid({
  title = "Retailers, railways and one research lab.",
  description = "They publish different things. They all need the right people to agree first.",
  logos = DEFAULT_LOGOS,
  id,
  className,
}: LogosDividedGridProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />
        <div className="mt-(--mkt-head-gap) overflow-hidden rounded-(--mkt-radius-panel) border-[0.5px] border-(--mkt-line-strong)">
          {/* Rules on two sides of every cell; the frame crops the outer ones. */}
          <ul className="m-0 -me-px -mb-px grid list-none grid-cols-2 p-0 lg:grid-cols-4">
            {logos.map((logo) => (
              <li
                key={logo.name}
                className="flex h-28 items-center justify-center border-e-[0.5px] border-b-[0.5px] border-(--mkt-line-strong) px-4 sm:h-36 lg:h-40"
              >
                <LogoItem logo={logo} />
              </li>
            ))}
          </ul>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosDividedGridProps }
