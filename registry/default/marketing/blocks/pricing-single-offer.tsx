"use client"

import * as React from "react"
import { CalendarDays, Check as CheckIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction, MarketingImage } from "@/registry/default/marketing/foundation/types"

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
  /** Use {week} in the first URL to include the selected ISO Monday. */
  actions?: MarketingAction[]
  note?: React.ReactNode
  includesLabel?: string
  /**
   * What the price includes. `days` places an item in the week, as the first
   * and last working day it takes, counted from 0 for Monday.
   */
  includes?: { title: string; description?: string; image?: MarketingImage; days?: [number, number?] }[]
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
    description: "We walk each route with your staff and visitors.",
    image: { src: "/marketing/museum.webp", alt: "", position: "57% 50%" },
    days: [0, 1] as [number, number],
  },
  {
    title: "A visual inventory",
    description: "We photograph every sign, guide and printed map.",
    image: { src: "/marketing/casa.webp", alt: "" },
    days: [2] as [number],
  },
  {
    title: "A list of priorities",
    description: "You see what to fix first, what it costs and what can wait.",
    image: { src: "/marketing/arcade.webp", alt: "" },
    days: [3] as [number],
  },
  {
    title: "A working session",
    description: "We spend 90 minutes agreeing on the next steps with your team.",
    image: { src: "/marketing/hotel.webp", alt: "", position: "65% 50%" },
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
 * as days. Selecting an open week dates the agenda and updates the main action.
 */
export function PricingSingleOffer({
  title = "A week to find the way.",
  description = "We help museums, hotels and public spaces see where visitors get lost and what to change.",
  name = "Place review",
  summary = "Your five-day agenda",
  price = "€6,500",
  basis = "Fixed fee, including travel within the EU.",
  actions = [{ label: "Book a week", href: "#book" }],
  note = "If we do the follow-up work, we deduct the review fee from our first invoice.",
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
  const [selection, setWeek] = React.useState<string>()
  const week =
    weeks.find((item) => item.start === selection && !item.booked)?.start ??
    weeks.find((item) => !item.booked)?.start

  const fmt = React.useMemo(
    () => ({
      day: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric" }),
      date: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }),
      month: new Intl.DateTimeFormat(locale, { month: "short" }),
      year: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    }),
    [locale]
  )

  // ICU versions use different spaces around the range separator.
  const dateRange = (start: string) =>
    fmt.date.formatRange(dayOf(start), dayOf(start, 4)).replace(/\s*–\s*/g, "–")
  const range = week ? dateRange(week) : undefined
  const shown = week
    ? actions.map((action, index) =>
        index === 0
          ? {
              ...action,
              label: `${bookLabel} ${range}`,
              href: action.href.replace("{week}", encodeURIComponent(week)),
            }
          : action
      )
    : actions.filter((action) => !action.href.includes("{week}"))
  const when = (days?: [number, number?]) => {
    if (!days) return undefined
    if (!week) return days[1] === undefined ? `Day ${days[0] + 1}` : `Days ${days[0] + 1}–${days[1] + 1}`
    const first = fmt.day.format(dayOf(week, days[0]))
    return days[1] === undefined ? first : `${first} – ${fmt.day.format(dayOf(week, days[1]))}`
  }

  const bookedOut = weeks.length > 0 && !week
  const dates = (start: string) => {
    const from = dayOf(start)
    const to = dayOf(start, 4)
    return from.getMonth() === to.getMonth() ? `${from.getDate()}–${to.getDate()}` : dateRange(start)
  }
  const picker = weeks.length > 0 && (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-4 w-full p-0">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-base font-medium">
            <CalendarDays className="size-4" aria-hidden="true" />
            Choose a week
          </span>
          {week && <span className="mkt-meta">{fmt.year.format(dayOf(week))}</span>}
        </span>
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {weeks.map((item) => {
          const start = dayOf(item.start)
          const checked = week === item.start
          return (
            <label
              key={item.start}
              className={cn(
                "relative flex min-h-21 flex-col items-center justify-center rounded-xl border border-transparent p-1 text-center has-[:focus-visible]:[outline:var(--hui-focus-ring)] has-[:focus-visible]:outline-offset-2 motion-safe:transition-colors sm:min-h-23",
                item.booked
                  ? "cursor-not-allowed border-(--mkt-line) text-(--mkt-ink-soft)"
                  : checked
                    ? "cursor-pointer bg-[#b03618] text-white"
                    : "cursor-pointer border-(--mkt-line) bg-(--mkt-frame) hover:border-(--mkt-ink-soft)"
              )}
            >
              <input
                type="radio"
                name={pickName}
                value={item.start}
                checked={checked}
                disabled={item.booked}
                aria-label={`${dateRange(item.start)} ${start.getFullYear()}, ${item.booked ? "booked" : "open"}`}
                onChange={() => setWeek(item.start)}
                className="absolute inset-0 m-0 size-full cursor-[inherit] appearance-none opacity-0"
              />
              <span className="text-[0.8125rem] leading-5">
                {item.booked ? "Booked" : fmt.month.format(start)}
              </span>
              <span
                className={cn(
                  "mt-1 text-[1.0625rem] leading-6 font-medium tracking-tight tabular-nums sm:text-xl",
                  item.booked && "line-through decoration-1"
                )}
              >
                {dates(item.start)}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer className="grid grid-cols-1 items-start gap-y-9 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,1fr)] lg:gap-x-16 lg:gap-y-11 xl:gap-x-24">
        <div>
          <MarketingHeading
            id={titleId}
            className="max-w-[17ch] text-[clamp(2.625rem,1.75rem+3vw,4.5rem)] leading-[1.02] tracking-[-0.033em]"
          >
            {title}
          </MarketingHeading>
          {description && <p className="mkt-lead mt-5 max-w-[32rem]">{description}</p>}
        </div>
        <div className="relative rounded-[22px] bg-[#f6f1e9] p-4 min-[380px]:p-6 sm:p-9 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-10 dark:bg-[#25221e]">
          <h3 data-slot="offer-name" className="mkt-title">
            {name}
          </h3>
          <p className="m-0 mt-4 text-[clamp(3rem,2.3rem+2.4vw,4.5rem)] leading-none font-medium tracking-[-0.047em]">
            {price}
          </p>
          {basis && <p className="mkt-body mt-3">{basis}</p>}
          {picker && <div className="mt-7 border-t border-(--mkt-line-strong) pt-7">{picker}</div>}
          {bookedOut ? (
            <p className="mt-7 text-base font-medium">All listed weeks are booked.</p>
          ) : (
            <ActionGroup actions={shown} className="mt-7 *:w-full" />
          )}
          {note && <p className="mkt-meta mt-4 text-pretty">{note}</p>}
        </div>
        <div>
          {includesLabel && <p className="mkt-meta mb-1">{includesLabel}</p>}
          {summary && <p className="m-0 text-lg font-medium text-pretty">{summary}</p>}
          <ul className="m-0 mt-4 list-none divide-y divide-(--mkt-line) border-y border-(--mkt-line) p-0">
            {includes.map((item, index) => (
              <li key={item.title} className="flex gap-4 py-4 sm:items-center sm:gap-5">
                {item.image ? (
                  <div className="relative size-15 shrink-0 overflow-hidden rounded-[8px] bg-(--mkt-wash) sm:size-20">
                    <ThemedImage image={item.image} />
                  </div>
                ) : (
                  <CheckIcon className="size-5 shrink-0 text-(--mkt-ink-soft)" aria-hidden="true" />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap-reverse items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="text-base font-medium">{item.title}</span>
                    {item.days && (
                      <span
                        key={week}
                        className="mkt-swap text-sm text-[#9c3316] tabular-nums dark:text-[#ffa994]"
                        style={{ animationDelay: `${index * 40}ms` }}
                      >
                        {when(item.days)}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <span className="text-[0.9375rem] leading-snug text-pretty text-(--mkt-ink-soft)">
                      {item.description}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p aria-live="polite" className="sr-only">
          {range ? `${range} chosen.` : ""}
        </p>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PricingSingleOfferProps }
