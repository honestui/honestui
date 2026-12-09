"use client"

import * as React from "react"
import { ArrowDown as ArrowDownIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingLogo,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

/** What the product recorded, behind what the person said. */
interface GridRecord {
  /** The document the record belongs to. */
  title: string
  /** Three or four entries from its history, oldest first. */
  events: { at: string; text: string }[]
}

interface GridTestimonial {
  quote: string
  person: MarketingPerson
  logo?: MarketingLogo
  /** Words from the quote that the record backs up. They are marked when the quote is chosen. */
  claim?: string
  /** The history behind the quote. With it, the quote can be chosen to show it. */
  record?: GridRecord
}

interface TestimonialsEditorialGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three. Let the lengths differ; attribution stays on one line. */
  testimonials?: GridTestimonial[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_TESTIMONIALS: GridTestimonial[] = [
  {
    quote:
      "The depots used to print whatever was attached to the last email. Now there is one notice, and the footer says who approved it.",
    person: PEOPLE.dario,
    logo: LOGOS.osprey,
    claim: "the footer says who approved it",
    record: {
      title: "Safety notice 14, version 3",
      events: [
        { at: "26 Feb, 09:12", text: "Dario Bellini approved for legal" },
        { at: "26 Feb, 14:05", text: "Five depot leads signed" },
        { at: "27 Feb, 07:30", text: "Printed with the approval footer" },
      ],
    },
  },
  {
    quote: "I sign things on the train. I read the change, I say yes, and that is the whole job.",
    person: PEOPLE.ted,
    logo: LOGOS.alder,
    claim: "I read the change, I say yes",
    record: {
      title: "Engagement letter for Marlow Estates",
      events: [
        { at: "07:31", text: "Fee clause changed from £5,200 to £4,800" },
        { at: "07:50", text: "Ted Okafor opened the change on his phone" },
        { at: "07:52", text: "Approved, and sent to the client" },
      ],
    },
  },
  {
    quote:
      "An auditor asked for the history of one protocol. I exported it while we were still on the call, and it answered questions I had not thought of.",
    person: PEOPLE.sol,
    logo: LOGOS.fathom,
    claim: "I exported it while we were still on the call",
    record: {
      title: "Test protocol TP-114, every revision",
      events: [
        { at: "14:02", text: "Auditor asks for the history of TP-114" },
        { at: "14:04", text: "Sol Martínez exports 3 revisions, 23 events" },
        { at: "14:06", text: "The file is with the auditor, call still running" },
      ],
    },
  },
]

/** The quote, with its claim marked when the quote is the chosen one. */
function QuoteText({ quote, claim, marked }: { quote: string; claim?: string; marked: boolean }) {
  const at = claim ? quote.indexOf(claim) : -1
  if (!claim || at < 0) return <>{quote}</>
  return (
    <>
      {quote.slice(0, at)}
      <mark
        className={cn(
          "rounded-(--hui-radius-1) bg-transparent text-inherit [box-decoration-break:clone] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
          marked && "bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
        )}
      >
        {claim}
      </mark>
      {quote.slice(at + claim.length)}
    </>
  )
}

function RecordPanel({
  testimonial,
  record,
  id,
  className,
}: {
  testimonial: GridTestimonial
  record: GridRecord
  id?: string
  className?: string
}) {
  return (
    <section
      id={id}
      aria-live="polite"
      aria-label={`Record behind ${testimonial.person.name}'s quote`}
      className={cn("rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-6 sm:p-8", className)}
    >
      <div className="mkt-swap flex flex-col gap-6 sm:gap-7">
        <div>
          <p className="m-0 text-[1.0625rem] leading-6.5 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500]">
            {record.title}
          </p>
        </div>
        {/* A timeline: one rule runs behind the steps, nothing splits them. */}
        <ol className="relative m-0 grid list-none gap-5 p-0 sm:grid-cols-3 sm:gap-6">
          <span
            aria-hidden="true"
            className="absolute top-[0.4375rem] right-0 left-0 hidden h-px bg-(--mkt-line-strong) sm:block"
          />
          {record.events.map((event, index) => (
            <li key={event.at + event.text} className="relative flex gap-3 sm:flex-col sm:gap-4">
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-1 size-3.5 shrink-0 rounded-full sm:mt-0",
                  index === record.events.length - 1
                    ? "bg-(--mkt-accent)"
                    : "bg-(--mkt-wash) shadow-[inset_0_0_0_1.5px_var(--mkt-ink-faint)]"
                )}
              />
              <span className="flex flex-col">
                <span className="text-[0.8125rem] leading-5 text-(--mkt-ink-soft) tabular-nums">{event.at}</span>
                <span className="text-[0.9375rem] leading-6 text-(--mkt-ink) [text-wrap:pretty]">{event.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/**
 * Three quotations on one grid. The chosen one leads at display size with
 * the record behind it; the others wait in the margin. Choosing a quote
 * marks the claim in it and shows, underneath, the history Recto kept that
 * backs it up.
 */
export function TestimonialsEditorialGrid({
  title = "From people who sign things.",
  description,
  testimonials = DEFAULT_TESTIMONIALS,
  id,
  className,
}: TestimonialsEditorialGridProps) {
  const titleId = React.useId()
  const recordId = React.useId()
  const hasRecords = testimonials.some((item) => item.record)
  const [active, setActive] = React.useState(() =>
    Math.max(0, testimonials.findIndex((item) => item.record))
  )
  const leadIndex = hasRecords ? active : 0
  const lead = testimonials[leadIndex]

  const logoOf = (testimonial: GridTestimonial, dim: boolean, large = false) =>
    testimonial.logo && (
      <LogoItem
        logo={testimonial.logo}
        className={cn(
          "h-7 self-start motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
          large && "[zoom:1.2]",
          dim ? "text-(--mkt-ink-soft)" : "text-(--mkt-ink)"
        )}
      />
    )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading
          titleId={titleId}
          title={title}
          description={hasRecords ? description : undefined}
        />

        <div className="mt-(--mkt-head-gap) grid gap-x-(--mkt-column-gap) gap-y-14 lg:grid-cols-12">
          {/*
            Desktop: the chosen quote leads across seven columns at display
            size, with its record under it. The others wait in the margin.
          */}
          {lead && (
            <div className="hidden lg:col-span-7 lg:flex lg:flex-col">
              <figure key={leadIndex} className="mkt-swap m-0 flex flex-col">
                {logoOf(lead, false, true)}
                <blockquote className="m-0 mt-10 mb-10">
                  <p className="m-0 -indent-[0.4em] text-[clamp(1.625rem,1.05rem+1.9vw,2.75rem)] leading-[1.14] tracking-[-0.034em] text-(--mkt-ink) [font-family:var(--mkt-font-display)] [font-weight:var(--mkt-weight-display)] [hanging-punctuation:first] [text-wrap:pretty] supports-[hanging-punctuation:first]:indent-0">
                    “<QuoteText quote={lead.quote} claim={lead.claim} marked={hasRecords} />”
                  </p>
                </blockquote>
                <figcaption>
                  <PersonAttribution person={lead.person} />
                </figcaption>
              </figure>
              {lead.record && (
                <RecordPanel
                  id={recordId}
                  key={`record-${leadIndex}`}
                  testimonial={lead}
                  record={lead.record}
                  className="mt-12"
                />
              )}
            </div>
          )}

          <ul className="m-0 flex list-none flex-col gap-14 p-0 lg:col-span-4 lg:col-start-9 lg:gap-16">
            {testimonials.map((testimonial, index) => {
              const on = hasRecords && index === active
              const dim = hasRecords && !on
              return (
                <li
                  key={testimonial.person.name}
                  className={cn("flex", index === leadIndex && "lg:hidden")}
                >
                  <figure
                    className={cn("group/quote m-0 flex flex-1 flex-col", testimonial.record && "cursor-pointer")}
                    onClick={() => testimonial.record && setActive(index)}
                  >
                    {logoOf(testimonial, dim)}
                    <blockquote className="m-0 mt-6 mb-8">
                      <p
                        className={cn(
                          "m-0 max-w-[30rem] -indent-[0.4em] text-[clamp(1.1875rem,1.1rem+0.4vw,1.4375rem)] leading-[1.4] tracking-[-0.02em] [hanging-punctuation:first] [text-wrap:pretty] supports-[hanging-punctuation:first]:indent-0",
                          "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                          dim ? "text-(--mkt-ink-soft) group-hover/quote:text-(--mkt-ink)" : "text-(--mkt-ink)"
                        )}
                      >
                        “<QuoteText quote={testimonial.quote} claim={testimonial.claim} marked={on} />”
                      </p>
                    </blockquote>
                    <figcaption className="mt-auto flex flex-col gap-5">
                      <PersonAttribution person={testimonial.person} size="sm" />
                      {testimonial.record && (
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-controls={recordId}
                          onClick={(event) => {
                            event.stopPropagation()
                            setActive(index)
                          }}
                          className={cn(
                            "inline-flex h-10 cursor-pointer items-center gap-2 self-start rounded-full border-0 px-4 text-[0.875rem] leading-none outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                            on
                              ? "bg-(--mkt-ink) text-(--mkt-paper)"
                              : "bg-(--mkt-wash) text-(--mkt-ink) hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_6%)] active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_10%)]"
                          )}
                        >
                          {on ? "Showing the record" : "See the record"}
                          {on ? (
                            <ArrowDownIcon aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                          ) : (
                            <ArrowRightIcon aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                          )}
                        </button>
                      )}
                    </figcaption>
                    {/* Below the desktop grid, the record opens under its own quote. */}
                    {on && testimonial.record && (
                      <RecordPanel testimonial={testimonial} record={testimonial.record} className="mt-6 lg:hidden" />
                    )}
                  </figure>
                </li>
              )
            })}
          </ul>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { GridRecord, GridTestimonial, TestimonialsEditorialGridProps }
