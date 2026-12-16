"use client"

import * as React from "react"
import { Pause as PauseIcon, Play as PlayIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/default/animated/marquee"
import { PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingPerson } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface WallQuote {
  quote: string
  person: MarketingPerson
  /** A phrase from the quote to underline. */
  highlight?: string
}

interface TestimonialsQuoteWallProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Nine or more, of mixed length, so the columns fall out of step. */
  quotes?: WallQuote[]
  /** Seconds for one column to make a full loop. Higher is slower. */
  speed?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_QUOTES: WallQuote[] = [
  {
    quote:
      "We used to find out a policy had changed when a customer told us. Now the people who answer the phone approve it first.",
    person: PEOPLE.hanne,
    highlight: "approve it first",
  },
  {
    quote: "The audit took an afternoon. Last year it took most of March.",
    person: PEOPLE.sol,
    highlight: "an afternoon",
  },
  {
    quote:
      "Every depot prints the same notice now, and it says who signed it. That one line ended a lot of arguments.",
    person: PEOPLE.dario,
    highlight: "the same notice",
  },
  {
    quote: "I stopped forwarding PDFs with ‘final’ in the name. Nobody misses them.",
    person: PEOPLE.noor,
    highlight: "‘final’",
  },
  {
    quote:
      "Partners review from their phones between meetings. Engagement letters go out the same day instead of the same week, and the version they approved is the version the client gets.",
    person: PEOPLE.ted,
    highlight: "the same day",
  },
  {
    quote: "Our board pack has one owner and one history. That was the whole ask.",
    person: PEOPLE.wren,
    highlight: "one owner and one history",
  },
  {
    quote:
      "Setting up the approval chain for supplier contracts took twenty minutes. I kept waiting for the catch.",
    person: { name: "Lotte Brandt", role: "Procurement lead", company: "Bract" },
  },
  {
    quote:
      "We run forty sites. When a safety procedure changes, each site manager signs it in Recto and I can see who hasn’t yet. Before, I phoned them.",
    person: { name: "Kwame Asante", role: "Head of safety", company: "Sundial" },
  },
  {
    quote: "Comments stay on the paragraph they’re about. It sounds small. It isn’t.",
    person: { name: "Elif Demir", role: "Senior counsel", company: "Passage" },
  },
  {
    quote:
      "Brand guidelines used to live in four places. Now there is one link, and it is always the approved one.",
    person: { name: "Ana Sousa", role: "Brand director", company: "Nomen" },
  },
  {
    quote:
      "The export is what sold our compliance team. Every decision, with names and times, in one file an auditor can read.",
    person: { name: "Rafael Costa", role: "Compliance manager", company: "Tidewater" },
  },
  {
    quote: "Reviewers get one email, with one button. Response times halved.",
    person: { name: "Mei Tanaka", role: "Operations analyst", company: "Kiln" },
  },
]

/** Deals the quotes into columns one by one, so each column gets a mix of lengths. */
const deal = <T,>(items: T[], columns: number) =>
  Array.from({ length: columns }, (_, column) => items.filter((_, index) => index % columns === column))

function QuoteCard({ item }: { item: WallQuote }) {
  const { quote, highlight, person } = item
  const at = highlight ? quote.indexOf(highlight) : -1
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-5 rounded-[18px] border border-(--mkt-line) bg-(--mkt-frame) p-5 shadow-[0_2px_4px_#10132204] sm:p-7">
      <blockquote className="m-0">
        <p className="m-0 text-[1.0625rem] leading-[1.52] tracking-[-0.012em] text-pretty text-(--mkt-ink)">
          “
          {highlight && at >= 0 ? (
            <>
              {quote.slice(0, at)}
              <span className="underline decoration-(--mkt-accent-ink)/45 decoration-2 underline-offset-4">
                {highlight}
              </span>
              {quote.slice(at + highlight.length)}
            </>
          ) : (
            quote
          )}
          ”
        </p>
      </blockquote>
      <figcaption className="order-first">
        <PersonAttribution person={person} />
      </figcaption>
    </figure>
  )
}

const widths = ["(min-width: 48rem)", "(min-width: 64rem)"]
const reduce = "(prefers-reduced-motion: reduce)"

function subscribe(onChange: () => void) {
  const queries = [...widths, reduce].map((query) => window.matchMedia(query))
  queries.forEach((query) => query.addEventListener("change", onChange))
  return () => queries.forEach((query) => query.removeEventListener("change", onChange))
}

/** The moving wall uses a single set of tracks for the current width. Read all opens a static list. */
export function TestimonialsQuoteWall({
  title = "In their own words.",
  description,
  quotes = DEFAULT_QUOTES,
  speed = 90,
  id,
  className,
}: TestimonialsQuoteWallProps) {
  const titleId = React.useId()
  const windowId = React.useId()
  const [paused, setPaused] = React.useState(false)
  const [expanded, setExpanded] = React.useState(false)
  const columns = React.useSyncExternalStore(
    subscribe,
    () => 1 + widths.filter((query) => window.matchMedia(query).matches).length,
    () => 3
  )
  const reduced = React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reduce).matches,
    () => true
  )
  const previewCount = columns * 2
  const canMove = speed > 0 && !reduced && quotes.length > previewCount
  const moving = canMove && !expanded

  if (!quotes.length) return null
  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading titleId={titleId} title={title} description={description} />
          {quotes.length > previewCount && (
            <div className="flex items-center gap-2">
              {moving && (
                <Button
                  variant="outline"
                  size="icon-lg"
                  className="rounded-full"
                  aria-label={paused ? "Play quotes" : "Pause quotes"}
                  aria-controls={windowId}
                  onClick={() => setPaused((value) => !value)}
                >
                  {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
                </Button>
              )}
              <Button
                key="expand"
                variant="outline"
                className="min-h-11 rounded-full px-5"
                aria-controls={windowId}
                aria-expanded={expanded}
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded
                  ? canMove
                    ? "Back to wall"
                    : "Show fewer"
                  : `Read all ${quotes.length}${columns > 1 ? " quotes" : ""}`}
              </Button>
            </div>
          )}
        </div>

        <div
          id={windowId}
          role="region"
          aria-label="Quotes"
          data-paused={paused ? "" : undefined}
          className={cn(
            "mt-(--mkt-head-gap)",
            moving &&
              "h-[36rem] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_6%,#000_89%,transparent)] [&:is(:hover,:focus-within,[data-paused])_.animate-marquee-vertical]:[animation-play-state:paused]!"
          )}
        >
          {moving ? (
            <div className="grid h-full auto-cols-fr grid-flow-col gap-4">
              {deal(quotes, columns).map((column, index) => (
                <Marquee
                  key={index}
                  fade={false}
                  pauseOnHover={false}
                  gap="1rem"
                  speed={speed + index * 12}
                  direction={index % 2 === 0 ? "up" : "down"}
                  className="h-full min-h-0 [&>div>div]:w-full [&>div>div>div]:w-full"
                >
                  {column.map((item) => (
                    <QuoteCard key={item.person.name} item={item} />
                  ))}
                </Marquee>
              ))}
            </div>
          ) : (
            <div className="gap-4 md:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
              {quotes.slice(0, expanded ? quotes.length : previewCount).map((item) => (
                <QuoteCard key={item.person.name} item={item} />
              ))}
            </div>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { TestimonialsQuoteWallProps, WallQuote }
