"use client"

import * as React from "react"
import { Check as CheckIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

interface PricingSingleOfferProps {
  title?: React.ReactNode
  description?: React.ReactNode
  name?: string
  /** One line under the name: what it is and how long it takes. */
  summary?: React.ReactNode
  /** Already formatted, such as "€6,500". */
  price?: string
  /** What the price covers and how it is paid. */
  basis?: string
  actions?: MarketingAction[]
  note?: React.ReactNode
  includesLabel?: string
  /**
   * What the price includes. `days` places an item in the week, as the first
   * and last working day it takes, counted from 0 for Monday.
   */
  includes?: { title: string; description?: string; days?: [number, number?] }[]
  /**
   * The weeks a visitor can pick, each by the ISO date of its Monday. Leave
   * empty to hide the week picker.
   */
  weeks?: { start: string; booked?: boolean }[]
  /** Put before the chosen dates on the main button, such as "Book". */
  bookLabel?: string
  /** Formats the dates. */
  locale?: string
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_INCLUDES = [
  {
    title: "Two days on site",
    description: "We walk it with the people who run it, and with a few who visit.",
    days: [0, 1] as [number, number],
  },
  {
    title: "Every sign, page and print item, reviewed",
    description: "Photographed, sorted and marked keep, change or remove.",
    days: [2] as [number],
  },
  {
    title: "A plan in order of effect",
    description: "What to fix first, what it costs, and what can wait a year.",
    days: [3] as [number],
  },
  {
    title: "One session to hand it over",
    description: "Ninety minutes with whoever needs to agree.",
    days: [4] as [number],
  },
]

const DEFAULT_WEEKS = [
  { start: "2027-01-11", booked: true },
  { start: "2027-01-18" },
  { start: "2027-01-25", booked: true },
  { start: "2027-02-01" },
  { start: "2027-02-08" },
  { start: "2027-02-15", booked: true },
]

/** A local date from an ISO day, so the server and the browser agree. */
const dayOf = (iso: string, offset = 0) => {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day + offset)
}

/**
 * One thing to buy, its price beside the title, and the week it buys drawn
 * as days. Pick an open week and the days and every inclusion take their
 * dates, and the main button books that week.
 */
export function PricingSingleOffer({
  title = "One week, one clear plan.",
  description = "A fixed-price review for museums, hotels and towns that know something is off and want to know where to start.",
  name = "Place review",
  summary = "Five working days, from the first walk to the handover.",
  price = "€6,500",
  basis = "One payment, travel inside the EU included",
  actions = [{ label: "Book a week", href: "#book" }],
  note = "If you hire us afterwards, the fee comes off the first invoice.",
  includesLabel,
  includes = DEFAULT_INCLUDES,
  weeks = DEFAULT_WEEKS,
  bookLabel = "Book",
  locale = "en-GB",
  id,
  className,
}: PricingSingleOfferProps) {
  const titleId = React.useId()
  const pickName = React.useId()
  const [week, setWeek] = React.useState(() => weeks.find((item) => !item.booked)?.start)

  const fmt = React.useMemo(
    () => ({
      day: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" }),
      date: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
      month: new Intl.DateTimeFormat(locale, { month: "short" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
    }),
    [locale]
  )

  const range = week
    ? `${dayOf(week).getDate()}–${fmt.date.format(dayOf(week, 4))}`
    : undefined
  const shown = range
    ? actions.map((action, index) =>
        index === 0 ? { ...action, label: `${bookLabel} ${range}` } : action
      )
    : actions
  const when = (days?: [number, number?]) => {
    if (!days) return undefined
    if (!week) return days[1] === undefined ? `Day ${days[0] + 1}` : `Days ${days[0] + 1}–${days[1] + 1}`
    const first = fmt.day.format(dayOf(week, days[0]))
    return days[1] === undefined ? first : `${first} – ${fmt.day.format(dayOf(week, days[1]))}`
  }

  const placed = includes.filter((item) => item.days)
  const loose = includes.filter((item) => !item.days)
  const dayCount = Math.max(5, ...placed.map((item) => (item.days![1] ?? item.days![0]) + 1))

  const picker = weeks.length > 0 && (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mkt-meta mb-3 p-0">Choose a week</legend>
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
        {weeks.map((item) => {
          const start = dayOf(item.start)
          const checked = week === item.start
          return (
            <label
              key={item.start}
              className={cn(
                "relative flex min-h-[3.75rem] flex-col justify-center rounded-(--mkt-radius-control) border border-transparent px-3.5 py-2 sm:min-w-[5.5rem] motion-safe:transition-[background-color,border-color,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) has-focus-visible:[outline:var(--hui-focus-ring)]",
                item.booked
                  ? "cursor-not-allowed border-(--mkt-line-strong) text-(--mkt-ink-faint)"
                  : checked
                    ? "cursor-pointer bg-(--mkt-ink) text-(--mkt-paper)"
                    : "cursor-pointer bg-[color-mix(in_oklch,var(--mkt-ink)_5%,transparent)] text-(--mkt-ink) hover:bg-[color-mix(in_oklch,var(--mkt-ink)_9%,transparent)] active:bg-[color-mix(in_oklch,var(--mkt-ink)_12%,transparent)]"
              )}
            >
              <input
                type="radio"
                name={pickName}
                value={item.start}
                checked={checked}
                disabled={item.booked}
                onChange={() => setWeek(item.start)}
                className="absolute inset-0 m-0 cursor-[inherit] appearance-none opacity-0"
              />
              <span
                className={cn(
                  "text-[0.8125rem] leading-4",
                  item.booked
                    ? "text-(--mkt-ink-faint)"
                    : checked
                      ? "text-[color-mix(in_oklch,var(--mkt-paper)_72%,transparent)]"
                      : "text-(--mkt-ink-soft)"
                )}
              >
                {item.booked ? "Booked" : fmt.month.format(start)}
              </span>
              <span
                className={cn(
                  "text-[1rem] leading-6 tracking-[-0.012em] tabular-nums [font-weight:500]",
                  item.booked && "text-(--mkt-ink-faint)"
                )}
              >
                {start.getDate()}–{dayOf(item.start, 4).getDate()}
              </span>
              <span className="sr-only">{item.booked ? ", booked" : ", open"}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        {/* The title and the price share the top: what it is, and what it costs. */}
        <div className="grid gap-x-(--mkt-column-gap) gap-y-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <MarketingHeading id={titleId} className="ms-[-0.04em] max-w-[16ch]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-6 max-w-[34rem]">{description}</p>}
            {picker && <div className="mt-10 lg:mt-12">{picker}</div>}
          </div>

          {/* The button lands on the same line as the week picker it books. */}
          <div className="flex flex-col lg:col-span-4 lg:col-start-9 lg:self-stretch">
            <h3 data-slot="offer-name" className="mkt-title text-(--mkt-ink)">
              {name}
            </h3>
            <p className="m-0 mt-3 ms-[-0.04em] text-[clamp(3.5rem,2.4rem+3.6vw,5.25rem)] leading-none tracking-[-0.055em] text-(--mkt-ink) tabular-nums [font-weight:500]">
              {price}
            </p>
            {basis && <p className="mkt-body mt-3">{basis}</p>}
            {note && <p className="mkt-body mt-1 max-w-[26rem] text-pretty">{note}</p>}
            <ActionGroup actions={shown} className="mt-7 *:grow lg:mt-auto lg:pt-7" />
          </div>
        </div>

        {/* The week itself: each inclusion sits on the days it takes. */}
        <div className="mt-16 max-w-[34rem] lg:mt-20">
          {includesLabel && <p className="mkt-meta mb-1">{includesLabel}</p>}
          {summary && (
            <p className="m-0 text-[1.125rem] leading-[1.45] tracking-[-0.014em] text-(--mkt-ink) [font-weight:500] text-pretty">
              {summary}
            </p>
          )}
        </div>

        {placed.length > 0 && (
          <>
            <div
              className="mt-8 hidden gap-x-2 gap-y-2 [grid-auto-flow:row_dense] md:grid"
              style={{ gridTemplateColumns: `repeat(${dayCount}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: dayCount }, (_, day) => (
                <div
                  key={`${week}-${day}`}
                  aria-hidden="true"
                  className="mkt-swap row-start-1 pb-3"
                  style={{ animationDelay: `${day * 40}ms` }}
                >
                  <span className="block text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
                    {week ? fmt.weekday.format(dayOf(week, day)) : "Day"}
                  </span>
                  <span className="mt-1 block text-[clamp(2rem,1.4rem+1.6vw,2.75rem)] leading-none tracking-[-0.045em] text-(--mkt-ink) tabular-nums [font-weight:500]">
                    {week ? dayOf(week, day).getDate() : day + 1}
                  </span>
                </div>
              ))}
              {placed.map((item) => {
                const [first, last = first] = item.days!
                return (
                  <div
                    key={item.title}
                    className="flex flex-col rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-5 lg:p-6"
                    style={{ gridColumn: `${first + 1} / span ${last - first + 1}` }}
                  >
                    <span className="sr-only">{when(item.days)}: </span>
                    <span className="block text-[1.0625rem] leading-6.5 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500] text-balance">
                      {item.title}
                    </span>
                    {item.description && (
                      <span className="mt-2 block text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink-soft) text-pretty">
                        {item.description}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            {/* On a phone the week reads as an agenda. */}
            <ul key={`list-${week}`} className="m-0 mt-8 list-none p-0 md:hidden">
              {placed.map((item, index) => (
                <li
                  key={item.title}
                  className="mt-2 rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-5 first:mt-0"
                >
                  <span
                    className="mkt-swap block text-[0.875rem] leading-5 text-(--mkt-accent-ink) tabular-nums [font-weight:500]"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {when(item.days)}
                  </span>
                  <span className="mt-2 block text-[1.0625rem] leading-6.5 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500]">
                    {item.title}
                  </span>
                  {item.description && (
                    <span className="mkt-body mt-1 block">{item.description}</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}

        {loose.length > 0 && (
          <ul className="m-0 mt-8 grid list-none gap-x-(--mkt-column-gap) gap-y-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {loose.map((item) => (
              <li key={item.title} className="flex gap-3">
                <CheckIcon aria-hidden="true" className="mt-1 size-4.5 shrink-0 text-(--mkt-ink-soft)" />
                <span>
                  <span className="block text-[1rem] leading-6 tracking-[-0.012em] text-(--mkt-ink) [font-weight:500]">
                    {item.title}
                  </span>
                  {item.description && <span className="mkt-body mt-0.5 block">{item.description}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}

        <p aria-live="polite" className="sr-only">
          {range ? `${range} chosen.` : ""}
        </p>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PricingSingleOfferProps }
