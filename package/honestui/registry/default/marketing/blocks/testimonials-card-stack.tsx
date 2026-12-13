"use client"

import * as React from "react"
import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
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
    quote: "I stopped forwarding PDFs with ‘final’ in the name. Nobody misses them.",
    person: PEOPLE.noor,
    logo: LOGOS.tidewater,
  },
]

// Every card in the stack is as tall as the tallest, so a short quote is set
// larger, and the quote sits on its attribution at the foot of the card, so
// the open space reads as the top margin of a poster, not a dead bottom.
function quoteSize(quote: string) {
  if (quote.length <= 80) return "text-[clamp(2rem,1.1rem+3vw,4rem)] leading-[1.04]"
  if (quote.length <= 110) return "text-[clamp(1.75rem,1.1rem+2.2vw,3.125rem)] leading-[1.1]"
  return "text-[clamp(1.625rem,1.05rem+1.9vw,2.75rem)] leading-[1.14]"
}

function QuoteCard({ item }: { item: StackQuote }) {
  return (
    <figure className="m-0 flex flex-1 min-h-[24rem] flex-col sm:min-h-[28rem]">
      <LogoItem logo={item.logo} className="self-start sm:[zoom:1.2]" />
      <blockquote className="m-0 mt-auto pt-10 sm:pt-14">
        <p className={cn("m-0 tracking-[-0.034em]", quoteSize(item.quote), "text-(--mkt-ink) [font-family:var(--mkt-font-display)] [font-weight:var(--mkt-weight-display)] -indent-[0.42em] [hanging-punctuation:first] [text-wrap:pretty] supports-[hanging-punctuation:first]:indent-0")}>
          “{item.quote}”
        </p>
      </blockquote>
      <figcaption className="mt-10 sm:mt-12">
        <PersonAttribution person={item.person} />
      </figcaption>
    </figure>
  )
}

/**
 * Quotes on a stack of cards, set large. Beside the stack, an index of the
 * people quoted: choose a name to bring their card to the top. Swipe or drag
 * the top card away, use the arrow keys on the focused stack, or step with
 * the buttons.
 */
export function TestimonialsCardStack({
  title = "Heard from the people who sign.",
  description = "Legal, finance and operations leads on what changed once approvals had one home.",
  quotes = DEFAULT_QUOTES,
  id,
  className,
}: TestimonialsCardStackProps) {
  const titleId = React.useId()
  const [selection, setIndex] = React.useState(0)
  const count = quotes.length
  if (!count) return null
  const index = Math.min(selection, count - 1)
  const step = (dir: 1 | -1) => setIndex((index + dir + count) % count)

  const controls = count > 1 && (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon-lg" aria-label="Previous quote" onClick={() => step(-1)}>
        <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      <Button variant="outline" size="icon-lg" aria-label="Next quote" onClick={() => step(1)}>
        <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
      </Button>

      <p aria-live="polite" aria-atomic="true" className="mkt-meta ms-3 tabular-nums">
        <span className="text-(--mkt-ink)">{index + 1}</span> of {count}
        <span className="sr-only">, {quotes[index].person.name}</span>
      </p>
    </div>
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <MarketingHeading id={titleId} className="-ms-[0.04em] max-w-[22ch]">
          {title}
        </MarketingHeading>
        {description && <p className="mkt-lead mt-5 max-w-[30rem] lg:hidden">{description}</p>}

        <div className="mt-(--mkt-head-gap) grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <CardStack
              items={quotes}
              index={index}
              onIndexChange={setIndex}
              renderItem={(item) => <QuoteCard item={item} />}
              controls={false}
              fan={false}
              depth={2}
              label="Customer quotes"
              className="[&>[tabindex]]:rounded-(--mkt-radius-panel)"
              cardClassName="flex flex-col origin-top [&>div]:ease-(--mkt-ease) rounded-(--mkt-radius-panel) border-0 bg-(--mkt-frame) p-7 shadow-(--mkt-frame-shadow) sm:p-10 lg:p-12"
            />
          </div>

          <div className="flex flex-col lg:col-span-4 lg:pt-4">
            {description && <p className="mkt-body max-w-[24rem] max-lg:hidden">{description}</p>}

            {/* Everyone on the stack. Choosing a name brings their card to the top. */}
            <ul aria-label="People quoted" className="m-0 mt-8 hidden list-none flex-col gap-1 p-0 lg:flex">
              {quotes.map((item, at) => {
                const on = at === index
                return (
                  <li key={item.person.name}>
                    <button
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onClick={() => setIndex(at)}
                      className={cn(
                        "group/name relative flex min-h-12 w-full cursor-pointer items-center gap-4 rounded-(--mkt-radius-control) border-0 bg-transparent ps-4 pe-3 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                        "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        on ? "bg-(--mkt-wash)" : "hover:bg-[color-mix(in_oklch,var(--mkt-wash)_60%,transparent)]"
                      )}
                    >
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate text-[1rem] leading-6 tracking-[-0.01em] [font-weight:500] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft) group-hover/name:text-(--mkt-ink)"
                        )}
                      >
                        {item.person.name}
                        <span className="sr-only">, {item.person.company ?? item.logo.name}</span>
                      </span>
                      <span aria-hidden="true" className="shrink-0 [zoom:0.8]">
                        <LogoItem
                          logo={item.logo}
                          className={cn(
                            "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                            on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft) group-hover/name:text-(--mkt-ink)"
                          )}
                        />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="lg:mt-auto lg:pt-8">
              {controls}
              {count > 1 && (
                <div aria-hidden="true" className="mt-4 flex gap-1">
                  {quotes.map((quote, at) => (
                    <span key={quote.person.name} className={cn(
                      "h-0.5 flex-1 rounded-full motion-safe:transition-colors",
                      at === index ? "bg-(--mkt-ink)" : "bg-(--mkt-line-strong)"
                    )} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { StackQuote, TestimonialsCardStackProps }
