"use client"

import * as React from "react"
import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { CardStack } from "@/registry/default/animated/card-stack"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo, MarketingPerson } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface StackQuote {
  quote: string
  person: MarketingPerson
  logo: MarketingLogo
}

interface TestimonialsCardStackProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to eight. Quotes of one to three sentences fit the card best. */
  quotes?: StackQuote[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_QUOTES: StackQuote[] = [
  {
    quote:
      "We used to find out a policy had changed when a customer told us. Now the people who answer the phone approve it first.",
    person: PEOPLE.hanne,
    logo: LOGOS.kiln,
  },
  {
    quote:
      "An auditor asked for the history of one protocol. I exported it while we were still on the call.",
    person: PEOPLE.sol,
    logo: LOGOS.fathom,
  },
  {
    quote:
      "Every depot prints the same notice now, and it says who signed it. That one line ended a lot of arguments.",
    person: PEOPLE.dario,
    logo: LOGOS.osprey,
  },
  {
    quote: "Our board pack has one owner and one history. That was the whole ask.",
    person: PEOPLE.wren,
    logo: LOGOS.harrow,
  },
  {
    quote:
      "Partners approve engagement letters between meetings. They go out the same day instead of the same week.",
    person: PEOPLE.ted,
    logo: LOGOS.alder,
  },
  {
    quote: "I stopped forwarding PDFs with “final” in the name. Nobody misses them.",
    person: PEOPLE.noor,
    logo: LOGOS.tidewater,
  },
]

function QuoteCard({ item }: { item: StackQuote }) {
  return (
    <figure className="m-0 flex h-full min-h-[22rem] flex-col sm:min-h-[26rem]">
      <LogoItem logo={item.logo} className="self-start" />
      <blockquote className="m-0 mt-10 mb-10">
        <p className="mkt-quote max-w-[24ch] text-(--mkt-ink) sm:max-w-none">
          {item.quote}
        </p>
      </blockquote>
      <figcaption className="mt-auto border-t-[0.5px] border-(--mkt-line-strong) pt-5">
        <PersonAttribution person={item.person} />
      </figcaption>
    </figure>
  )
}

/**
 * Quotes on a stack of cards. Swipe or drag the top card away, use the
 * arrow keys on the focused stack, or step with the buttons beside it.
 */
export function TestimonialsCardStack({
  title = "Heard from the people who sign.",
  description = "Legal, finance and operations leads on what changed once approvals had one home.",
  quotes = DEFAULT_QUOTES,
  id,
  className,
}: TestimonialsCardStackProps) {
  const titleId = React.useId()
  const [index, setIndex] = React.useState(0)
  const count = quotes.length
  const step = (dir: 1 | -1) => setIndex((current) => (current + dir + count) % count)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-12 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col lg:col-span-5">
            <MarketingHeading id={titleId} className="max-w-[16ch]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}

            <div className="mt-10 flex items-center gap-2 lg:mt-16">
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Previous quote"
                onClick={() => step(-1)}
              >
                <ArrowLeftIcon aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Next quote"
                onClick={() => step(1)}
              >
                <ArrowRightIcon aria-hidden="true" />
              </Button>
              <p
                aria-live="polite"
                aria-atomic="true"
                className="mkt-meta ms-3 tabular-nums"
              >
                <span className="text-(--mkt-ink)">{index + 1}</span> of {count}
              </p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <CardStack
              items={quotes}
              index={index}
              onIndexChange={setIndex}
              renderItem={(item) => <QuoteCard item={item} />}
              controls={false}
              fan={false}
              depth={2}
              label="Customer quotes"
              cardClassName="origin-top rounded-(--mkt-radius-panel) border-0 bg-(--mkt-frame) p-7 shadow-(--mkt-frame-shadow) sm:p-10"
            />
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { StackQuote, TestimonialsCardStackProps }
