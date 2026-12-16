"use client"

import * as React from "react"
import { Check, ChevronDown, FileCheck } from "honestui/icons"

import { cn } from "@/lib/utils"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo, MarketingPerson } from "@/registry/default/marketing/foundation/types"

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
      "We used to print the last email attachment. Now we have one notice, and the footer names each reviewer.",
    person: PEOPLE.dario,
    logo: LOGOS.osprey,
    claim: "the footer names each reviewer",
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
          "rounded-[3px] bg-transparent text-inherit [box-decoration-break:clone] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
          marked && "bg-[#ffeb9d] text-[#33270d] dark:bg-[#614a16] dark:text-[#fff1ba]"
        )}
      >
        {claim}
      </mark>
      {quote.slice(at + claim.length)}
    </>
  )
}

function RecordPanel({ record }: { record: GridRecord }) {
  return (
    <div className="mkt-swap rounded-[20px] bg-(--mkt-wash) p-5 sm:p-7 lg:grid lg:grid-cols-[1fr_3fr] lg:items-center lg:gap-10 lg:px-9 lg:py-8">
      <div className="flex items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-(--mkt-line) bg-(--mkt-frame) shadow-xs">
          <FileCheck aria-hidden="true" className="size-5 text-(--mkt-accent-ink)" />
        </div>
        <p className="m-0 text-base leading-snug font-medium text-pretty">{record.title}</p>
      </div>
      <ol className="m-0 mt-6 grid list-none gap-y-4 p-0 sm:grid-flow-col sm:auto-cols-fr lg:mt-0">
        {record.events.map((event, index) => (
          <li key={event.at + event.text} className="relative flex flex-col gap-y-0.5 ps-7 pe-3 sm:ps-0">
            <span
              aria-hidden="true"
              className="absolute top-0.5 bottom-0 start-0 flex items-start sm:relative sm:h-4 sm:top-0 sm:mb-2"
            >
              {index < record.events.length - 1 && (
                <span className="absolute top-2 start-2 h-[calc(100%+1rem)] w-px bg-(--mkt-line-strong) sm:inset-x-0 sm:h-px sm:w-[calc(100%+0.75rem)]" />
              )}
              <span
                className={cn(
                  "z-1 grid size-4 place-items-center rounded-full border border-(--mkt-line-strong) bg-(--mkt-frame)",
                  index === record.events.length - 1 &&
                    "border-transparent bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)"
                )}
              >
                <Check className="size-3" />
              </span>
            </span>
            <span className="text-sm text-(--mkt-ink-soft) tabular-nums">{event.at}</span>
            <span className="text-[0.9375rem] leading-snug text-pretty">{event.text}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Keep a reader's place as the history behind each quote opens. */
export function TestimonialsEditorialGrid({
  title = "Behind the sign-off.",
  description,
  testimonials = DEFAULT_TESTIMONIALS,
  id,
  className,
}: TestimonialsEditorialGridProps) {
  const titleId = React.useId()
  const recordId = React.useId()
  const [selected, setSelected] = React.useState(() => testimonials.findIndex((item) => item.record))
  const current = testimonials[selected]
  const activeRecord = current?.record
  if (!testimonials.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />
        <div className="mt-(--mkt-head-gap) grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-3">
          {testimonials.map(({ person, quote, claim, logo, record }, index) => {
            const active = index === selected
            return (
              <div key={person.name} className="flex min-w-0 flex-col">
                <figure
                  className={cn(
                    "m-0 flex flex-1 flex-col gap-6 border-t border-(--mkt-line-strong) pt-7 lg:gap-9",
                    active && "border-(--mkt-ink)"
                  )}
                >
                  {logo && <LogoItem logo={logo} className="h-8 self-start [zoom:1.15]" />}
                  <blockquote className="m-0">
                    <p className="text-[clamp(1.1875rem,1rem+0.52vw,1.375rem)] leading-[1.42] tracking-[-0.017em] text-pretty">
                      “<QuoteText quote={quote} claim={claim} marked={active} />”
                    </p>
                  </blockquote>
                  <figcaption className="mt-auto flex flex-col gap-5">
                    <PersonAttribution person={person} />
                    {record && (
                      <button
                        type="button"
                        aria-expanded={active}
                        aria-controls={`${recordId}-grid ${recordId}-${index}`}
                        onClick={() => setSelected(active ? -1 : index)}
                        className={cn(
                          "inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full border border-(--mkt-line-strong) px-4 text-sm font-medium hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors",
                          active &&
                            "border-transparent bg-(--mkt-ink) text-(--mkt-paper) hover:bg-(--mkt-ink-soft)"
                        )}
                      >
                        {active ? "Hide record" : "View record"}
                        <span className="sr-only"> for {person.name}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={cn("size-4 motion-safe:transition-transform", active && "rotate-180")}
                        />
                      </button>
                    )}
                  </figcaption>
                </figure>
                {record && (
                  <div id={`${recordId}-${index}`} className="lg:hidden" aria-live="polite">
                    {active && (
                      <div className="mt-5">
                        <RecordPanel record={record} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div id={`${recordId}-grid`} aria-live="polite" className="hidden lg:block">
          {activeRecord && (
            <div className="mt-9">
              <RecordPanel key={selected} record={activeRecord} />
            </div>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { GridRecord, GridTestimonial, TestimonialsEditorialGridProps }
