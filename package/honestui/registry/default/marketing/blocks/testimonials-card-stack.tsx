"use client"

import * as React from "react"
import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { CardStack } from "@/registry/default/animated/card-stack"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { PersonAttribution, Portrait } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
    quote: "An auditor asked for the history of one protocol. I exported it while we were still on the call.",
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

const STOCKS = [
  "bg-[#fbf0de] text-[#aa440c] dark:bg-[#30261e] dark:text-[#f7ad79]",
  "bg-[#e4efff] text-[#154f9c] dark:bg-[#1d2b44] dark:text-[#aac9fb]",
  "bg-[#e3f3e8] text-[#187044] dark:bg-[#182f27] dark:text-[#97d9b9]",
  "bg-[#eeeafa] text-[#6a54a7] dark:bg-[#2e263c] dark:text-[#c4b7ff]",
]

/** A debossed print in the top right corner of each note. */
function PrintMark({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      className="size-12 sm:size-16"
      viewBox="-40 -40 80 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      {Array.from({ length: 24 }, (_, i) => (
        <ellipse key={i} cx="0" cy="-14" rx={index % 2 ? 9 : 5} ry="22" transform={`rotate(${i * 15})`} />
      ))}
    </svg>
  )
}

function QuoteCard({ item, index }: { item: StackQuote; index: number }) {
  return (
    <figure
      className={cn(
        "m-0 flex min-h-[22rem] flex-1 select-none flex-col justify-between gap-8 p-6 sm:min-h-[29rem] sm:p-10 xl:p-12",
        STOCKS[index % STOCKS.length]
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <LogoItem logo={{ ...item.logo, href: undefined }} className="sm:[zoom:1.35]" />
        <PrintMark index={index} />
      </div>
      <blockquote className="m-0">
        <p
          className={cn(
            "m-0 font-medium leading-[1.2] tracking-[-0.023em] text-pretty text-(--mkt-ink)",
            item.quote.length <= 85
              ? "text-[clamp(1.875rem,1.3rem+2vw,3.5rem)]"
              : "text-[clamp(1.5rem,1.05rem+1.7vw,2.625rem)]"
          )}
        >
          “{item.quote}”
        </p>
      </blockquote>
      <figcaption className="border-t border-current/20 pt-5">
        <PersonAttribution person={item.person} />
      </figcaption>
    </figure>
  )
}

/** Drag a note, use the arrow keys or choose someone from the index. */
export function TestimonialsCardStack({
  title = "Notes from our customers.",
  description,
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

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={cn("overflow-clip", className)}>
      <MarketingContainer className="grid grid-cols-1 items-center gap-y-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.35fr)] lg:gap-x-16 xl:gap-x-24">
        <div>
          <MarketingHeading id={titleId} className="max-w-[16ch]">
            {title}
          </MarketingHeading>
          {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}
          {count > 1 && (
            <ul aria-label="People quoted" className="m-0 mt-9 hidden list-none flex-col gap-0.5 p-0 lg:flex">
              {quotes.map((item, at) => (
                <li key={item.person.name}>
                  <button
                    type="button"
                    aria-current={at === index ? "true" : undefined}
                    onClick={() => setIndex(at)}
                    className={cn(
                      "group/name flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors",
                      at === index
                        ? "bg-(--mkt-wash) text-(--mkt-ink)"
                        : "text-(--mkt-ink-soft) hover:text-(--mkt-ink)"
                    )}
                  >
                    <Portrait person={item.person} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-[0.9375rem] font-medium">
                      {item.person.name}
                    </span>
                    <span className="max-w-[40%] truncate text-sm text-(--mkt-ink-soft)">
                      {item.person.company ?? item.logo.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="min-w-0">
          <CardStack
            items={quotes}
            index={index}
            onIndexChange={setIndex}
            renderItem={(item, at) => <QuoteCard item={item} index={at} />}
            controls={false}
            fan={false}
            depth={2}
            label="Customer quotes"
            className="[&>[tabindex]]:rounded-[24px]"
            cardClassName="flex flex-col overflow-hidden rounded-[24px] border-(--mkt-line) bg-(--mkt-frame) p-0 shadow-[0_14px_30px_-20px_#341b111f,0_3px_6px_-3px_#17141012]"
          />
          {count > 1 && (
            <div className="mt-6 flex items-center justify-center gap-5">
              <Button
                variant="outline"
                className="rounded-full"
                size="icon-lg"
                aria-label="Previous quote"
                onClick={() => step(-1)}
              >
                <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
              </Button>
              <p aria-live="polite" aria-atomic="true" className="mkt-meta tabular-nums">
                <span className="text-(--mkt-ink)">{String(index + 1).padStart(2, "0")}</span> /{" "}
                {String(count).padStart(2, "0")}
                <span className="sr-only">, {quotes[index].person.name}</span>
              </p>
              <Button
                variant="outline"
                className="rounded-full"
                size="icon-lg"
                aria-label="Next quote"
                onClick={() => step(1)}
              >
                <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
              </Button>
            </div>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { StackQuote, TestimonialsCardStackProps }
