import * as React from "react"
import { Check as CheckIcon } from "honestui/icons"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

interface PricingSingleOfferProps {
  title?: React.ReactNode
  description?: React.ReactNode
  name?: string
  /** Already formatted, such as "€6,500". */
  price?: string
  /** What the price covers and how it is paid. */
  basis?: string
  actions?: MarketingAction[]
  note?: React.ReactNode
  includesLabel?: string
  includes?: { title: string; description?: string }[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_INCLUDES = [
  {
    title: "Two days on site",
    description: "We walk it with the people who run it, and with a few who visit.",
  },
  {
    title: "Every sign, page and print item, reviewed",
    description: "Photographed, sorted and marked keep, change or remove.",
  },
  {
    title: "A plan in order of effect",
    description: "What to fix first, what it costs, and what can wait a year.",
  },
  {
    title: "One session to hand it over",
    description: "Ninety minutes with whoever needs to agree.",
  },
]

/** One thing to buy, its price, and everything the price includes. */
export function PricingSingleOffer({
  title = "One week, one clear plan.",
  description = "A fixed-price review for museums, hotels and towns that know something is off and want to know where to start.",
  name = "Place review",
  price = "€6,500",
  basis = "One payment, travel inside the EU included",
  actions = [{ label: "Book a week", href: "#book" }],
  note = "If you hire us afterwards, the fee comes off the first invoice.",
  includesLabel = "What you get",
  includes = DEFAULT_INCLUDES,
  id,
  className,
}: PricingSingleOfferProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid gap-2 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-2 lg:grid-cols-12">
          <div className="flex flex-col rounded-[calc(var(--mkt-radius-panel)-0.5rem)] bg-(--mkt-frame) p-6 shadow-[0_0_0_0.5px_var(--mkt-line-strong)] sm:p-9 lg:col-span-5 lg:p-11">
            <h3 data-slot="offer-name" className="mkt-title text-(--mkt-ink)">
              {name}
            </h3>
            <p className="m-0 mt-8 text-[clamp(3.25rem,2.4rem+3.600vw,4.750rem)] leading-none tracking-[-0.055em] text-(--mkt-ink) tabular-nums [font-weight:500] lg:mt-auto lg:pt-24">
              {price}
            </p>
            <p className="mkt-body mt-3">{basis}</p>
            <ActionGroup actions={actions} className="mt-8 *:grow" />
            {note && <p className="mkt-meta mt-5">{note}</p>}
          </div>

          <div className="p-6 sm:p-9 lg:col-span-7 lg:p-11">
            <p className="mkt-meta">{includesLabel}</p>
            <ul className="m-0 mt-3 list-none p-0">
              {includes.map((item) => (
                <li
                  key={item.title}
                  className="flex gap-4 border-b-[0.5px] border-(--mkt-line-strong) py-5 last:border-b-0 last:pb-0"
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-1 size-4.5 shrink-0 text-(--mkt-accent-ink)"
                  />
                  <span>
                    <span className="block text-[1.0625rem] leading-6.5 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500]">
                      {item.title}
                    </span>
                    {item.description && (
                      <span className="mkt-body mt-0.5 block">{item.description}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PricingSingleOfferProps }
