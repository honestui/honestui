"use client"

import * as React from "react"
import { Pause as PauseIcon, Play as PlayIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Marquee } from "@/registry/default/animated/marquee"
import { PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingPerson } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface WallQuote {
  quote: string
  person: MarketingPerson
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
  },
  {
    quote: "The audit took an afternoon. Last year it took most of March.",
    person: PEOPLE.sol,
  },
  {
    quote:
      "Every depot prints the same notice now, and it says who signed it. That one line ended a lot of arguments.",
    person: PEOPLE.dario,
  },
  {
    quote:
      "I stopped forwarding PDFs with ‘final’ in the name. Nobody misses them.",
    person: PEOPLE.noor,
  },
  {
    quote:
      "Partners review from their phones between meetings. Engagement letters go out the same day instead of the same week, and the version they approved is the version the client gets.",
    person: PEOPLE.ted,
  },
  {
    quote: "Our board pack has one owner and one history. That was the whole ask.",
    person: PEOPLE.wren,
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
  Array.from({ length: columns }, (_, column) =>
    items.filter((_, index) => index % columns === column)
  )

function QuoteCard({ item }: { item: WallQuote }) {
  return (
    <figure className="m-0 rounded-(--mkt-radius-frame) border border-transparent bg-(--mkt-frame) p-6 sm:p-7 dark:border-(--mkt-line)">
      <blockquote className="m-0">
        <p className="m-0 -indent-[0.4em] text-[1.0625rem] leading-[1.55] tracking-[-0.012em] text-pretty text-(--mkt-ink) [hanging-punctuation:first] supports-[hanging-punctuation:first]:indent-0 sm:text-[1.125rem]">
          “{item.quote}”
        </p>
      </blockquote>
      <figcaption className="mt-6">
        <PersonAttribution person={item.person} size="sm" />
      </figcaption>
    </figure>
  )
}

/**
 * Columns of quotes drift up and down at a reading pace inside a flat
 * panel. They stop under the pointer or keyboard focus, and a button over the
 * wall stops them for good. With reduced motion the window simply scrolls.
 */
export function TestimonialsQuoteWall({
  title = "Teams that sign off on everything.",
  description = "What policy, legal and operations leads say after their first quarter on Recto.",
  quotes = DEFAULT_QUOTES,
  speed = 90,
  id,
  className,
}: TestimonialsQuoteWallProps) {
  const titleId = React.useId()
  const windowId = React.useId()
  const [paused, setPaused] = React.useState(false)

  const layouts = [
    { columns: 1, className: "grid grid-cols-1 md:hidden" },
    { columns: 2, className: "hidden md:grid md:grid-cols-2 lg:hidden" },
    { columns: 3, className: "hidden lg:grid lg:grid-cols-3" },
  ]

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        {/*
          The wall sits in a flat panel. A solid bar caps the top, and the
          window is inset on every side, so cards pass under a deliberate edge
          instead of being cut by a rule.
        */}
        <div className="mt-(--mkt-head-gap) rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-2 sm:p-3">
          {/* One control over the wall. With reduced motion nothing moves, so the bar goes. */}
          <div className="flex h-12 items-center ps-1 motion-reduce:hidden">
            <Button
              variant="ghost"
              aria-controls={windowId}
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
              {paused ? "Play" : "Pause"}
            </Button>
          </div>

          <div
            id={windowId}
            // Focusable so the still, scrolling version can be read by keyboard. Focus also pauses the motion.
            tabIndex={0}
            role="region"
            aria-label="Quotes"
            data-paused={paused ? "" : undefined}
            className={cn(
              "relative h-[36rem] overflow-hidden rounded-(--mkt-radius-frame) outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:h-[42rem] motion-reduce:overflow-y-auto",
              "[&:is(:hover,:focus-within,[data-paused])_.animate-marquee-vertical]:[animation-play-state:paused]!"
            )}
          >
            {/* Moving columns, dealt for one, two or three across. */}
            {layouts.map((layout) => (
              <div
                key={layout.columns}
                className={cn("h-full gap-3 motion-reduce:hidden!", layout.className)}
              >
                {deal(quotes, layout.columns).map((column, index) => (
                  <Marquee
                    key={index}
                    fade={false}
                    pauseOnHover={false}
                    gap="0.75rem"
                    speed={speed + index * 12}
                    direction={index % 2 === 0 ? "up" : "down"}
                    className="h-full [&>div>div]:w-full [&>div>div>div]:w-full"
                  >
                    {column.map((item) => (
                      <QuoteCard key={item.person.name} item={item} />
                    ))}
                  </Marquee>
                ))}
              </div>
            ))}

            {/* Reduced motion: still columns that scroll with the window. */}
            <div className="hidden gap-3 motion-reduce:block md:columns-2 lg:columns-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
              {quotes.map((item) => (
                <QuoteCard key={item.person.name} item={item} />
              ))}
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { TestimonialsQuoteWallProps, WallQuote }
