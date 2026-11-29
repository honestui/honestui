import * as React from "react"

import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

interface LogosCustomerContextProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Six reads best. Keep each note under about ten words. */
  customers?: { logo: MarketingLogo; note: string }[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CUSTOMERS = [
  { logo: LOGOS.osprey, note: "Safety notices, approved by five depots" },
  { logo: LOGOS.kiln, note: "Returns and warranty terms in 14 languages" },
  { logo: LOGOS.fathom, note: "Test protocols with a named approver" },
  { logo: LOGOS.alder, note: "Engagement letters, signed off the same day" },
  { logo: LOGOS.harrow, note: "One supplier code across 60 shops" },
  { logo: LOGOS.tidewater, note: "Board papers, with every version kept" },
]

/** Each logo with a few words on what that customer uses the product for. */
export function LogosCustomerContext({
  title = "What they approve with Recto",
  description,
  customers = DEFAULT_CUSTOMERS,
  id,
  className,
}: LogosCustomerContextProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />
        <ul className="m-0 mt-(--mkt-head-gap) grid list-none gap-x-(--mkt-column-gap) p-0 sm:grid-cols-2 lg:grid-cols-3">
          {customers.map(({ logo, note }) => (
            <li
              key={logo.name}
              className="border-t-[0.5px] border-(--mkt-line-strong) pt-6 pb-9 lg:pt-7 lg:pb-14"
            >
              <LogoItem logo={logo} className="h-7" />
              <p className="mkt-body mt-4 max-w-[20rem] lg:mt-9">{note}</p>
            </li>
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosCustomerContextProps }
