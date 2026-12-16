"use client"

import * as React from "react"
import { ArrowUpRight, MoveUpRight } from "honestui/icons"

import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import type { MarketingImage } from "@/registry/default/marketing/foundation/types"

import { cn } from "@/lib/utils"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"

interface StudioBooking {
  project: string
  image?: MarketingImage
  /** Which of the studio's parallel tracks it runs on, from 0. */
  lane: number
  /** First and last month, from 0 (January) to 11 (December). */
  from: number
  to: number
}

interface StudioCalendar {
  /** The year shown, such as "2027". Months are numbered within it. */
  year: number
  /** How many projects the studio runs at once. */
  lanes: number
  bookings: StudioBooking[]
  /** How many months a new project usually takes. */
  length?: number
}

interface CtaOversizedLinkProps {
  /** The closing line, and the link itself. Keep it under six words. */
  title?: string
  href?: string
  /** The line's width in ems, arrow included. Lower it until the line meets the right edge. */
  titleWidth?: number
  /** Shown as a link above the line. Pass null to leave it out. */
  email?: string | null
  /** Small facts beside the email, such as a reply time. */
  details?: string[]
  /**
   * The year ahead, with what is booked. Choosing a free month adds it to the
   * link as `?start=2027-08`. Pass null to leave it out.
   */
  calendar?: StudioCalendar | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_DETAILS = ["Replies within two working days"]

const DEFAULT_CALENDAR: StudioCalendar = {
  year: 2027,
  lanes: 2,
  length: 3,
  bookings: [
    {
      project: "Museu da Ribeira, new wing",
      lane: 0,
      from: 0,
      to: 3,
      image: { src: "/marketing/museum.webp", alt: "" },
    },
    {
      project: "Linha Norte, signage",
      lane: 0,
      from: 5,
      to: 9,
      image: { src: "/marketing/osprey.webp", alt: "" },
    },
    {
      project: "Casa da Vila, print",
      lane: 1,
      from: 0,
      to: 1,
      image: { src: "/marketing/casa.webp", alt: "" },
    },
    {
      project: "Pátio, booking site",
      lane: 1,
      from: 3,
      to: 6,
      image: { src: "/marketing/hotel.webp", alt: "" },
    },
  ],
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

/** Adds `start` to the query, before any #fragment. */
function withStart(href: string, value: string) {
  const [path, ...fragment] = href.split("#")
  const at = path.indexOf("?")
  const params = new URLSearchParams(at < 0 ? "" : path.slice(at + 1))
  params.set("start", value)
  return `${at < 0 ? path : path.slice(0, at)}?${params}${fragment.length ? "#" + fragment.join("#") : ""}`
}

// Only offer months where one track can hold the whole project.
function fit(calendar: StudioCalendar, month: number) {
  const length = calendar.length ?? 3
  const end = month + length - 1
  if (!Number.isInteger(length) || length < 1 || end > 11 || month < 0) return null
  for (let lane = 0; lane < calendar.lanes; lane++) {
    const busy = calendar.bookings.some((item) => item.lane === lane && month <= item.to && item.from <= end)
    if (!busy) return { lane, from: month, to: end }
  }
  return null
}

const span = (from: number, to: number) =>
  from === to ? MONTHS[from] : `${MONTHS[from].slice(0, 3)} – ${MONTHS[to].slice(0, 3)}`

export function CtaOversizedLink({
  title = "Start a project",
  href = "#contact",
  titleWidth = 7.15,
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  calendar = DEFAULT_CALENDAR,
  id,
  className,
}: CtaOversizedLinkProps) {
  const titleId = React.useId()
  const [selection, setSelection] = React.useState<number | null>(null)
  const [preview, setPreview] = React.useState<number | null>(null)
  const available = MONTHS.map((_, index) => (calendar ? fit(calendar, index) : null))
  const first = available.find((item) => item)
  const chosen = selection === null ? null : available[selection]
  const visible = preview === null ? chosen : (available[preview] ?? chosen)
  const link =
    calendar && chosen ? withStart(href, `${calendar.year}-${String(chosen.from + 1).padStart(2, "0")}`) : href
  const duration = calendar?.length ?? 3

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="wide" className="[--vermilion:#be361b] dark:[--vermilion:#ff8d6b]">
        {(email || details.length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-(--mkt-line-strong) pt-5">
            {email && (
              <a
                href={`mailto:${email}`}
                data-touch=""
                className="mkt-link text-[0.9375rem] font-medium [overflow-wrap:anywhere]"
              >
                {email}
              </a>
            )}
            {details.map((detail) => (
              <p className="mkt-meta" key={detail}>
                {detail}
              </p>
            ))}
          </div>
        )}
        <div className="@container mt-[clamp(2.5rem,2rem+2.8vw,5rem)]">
          <h2
            id={titleId}
            data-slot="marketing-heading"
            className="m-0 text-[max(3.25rem,calc(100cqw/var(--title-width)))] leading-none [font-weight:var(--mkt-weight-display)] tracking-[-0.04em] text-balance"
            style={
              {
                "--title-width": titleWidth > 0 ? titleWidth : 7.15,
                fontFamily: "var(--mkt-font-display)",
              } as React.CSSProperties
            }
          >
            <a
              href={link}
              className="group/title -ms-[0.045em] flex max-w-full items-center justify-between gap-[0.18em] text-(--mkt-ink) no-underline outline-offset-4 hover:text-(--vermilion) focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-300"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
              <span
                aria-hidden="true"
                className="grid size-[0.84em] shrink-0 place-items-center rounded-full bg-[#e64721] text-white motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease) motion-safe:group-hover/title:-translate-y-[0.025em] motion-safe:group-hover/title:rotate-45 motion-safe:group-focus-visible/title:rotate-45"
              >
                <MoveUpRight className="size-[60%]" strokeWidth={1.6} />
              </span>
              {chosen && (
                <span className="sr-only">
                  {" "}
                  starting in {MONTHS[chosen.from]} {calendar?.year}
                </span>
              )}
            </a>
          </h2>
        </div>

        {calendar && (
          <div className="mt-[clamp(3.5rem,1rem+6vw,7.5rem)]">
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-8 gap-y-3">
              <h3 className="mkt-title" data-slot="calendar-title">
                {calendar.year} availability
              </h3>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <p aria-live="polite" className="mkt-body">
                  {chosen ? (
                    <>
                      <span className="font-medium text-(--mkt-ink)">Your project</span> ·{" "}
                      {span(chosen.from, chosen.to)} {calendar.year}
                    </>
                  ) : first ? (
                    <>
                      Next opening in{" "}
                      <span className="font-medium text-(--vermilion)">{MONTHS[first.from]}</span>. Choose a{" "}
                      {duration}-month window.
                    </>
                  ) : (
                    "Fully booked this year."
                  )}
                </p>
                {chosen && (
                  <a
                    href={link}
                    data-underline=""
                    data-touch=""
                    className="mkt-link inline-flex items-center gap-1.5 text-[0.9375rem] font-medium"
                  >
                    Request {MONTHS[chosen.from]}{" "}
                    <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="size-4" />
                  </a>
                )}
              </div>
            </div>

            <div
              className="mt-5 grid grid-cols-3 gap-1.5 sm:grid-cols-6 md:grid-cols-12 md:gap-y-2"
              onMouseLeave={() => setPreview(null)}
            >
              {MONTHS.map((month, index) => {
                const open = Boolean(available[index])
                const selected = chosen?.from === index
                const within = visible && index >= visible.from && index <= visible.to
                return (
                  <button
                    key={month}
                    type="button"
                    data-month=""
                    disabled={!open}
                    aria-pressed={selected}
                    aria-label={open ? `Start in ${month}` : `${month}, unavailable`}
                    className={cn(
                      "flex min-h-12 min-w-0 items-center justify-center gap-1.5 rounded-[10px] text-[0.9375rem] outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] enabled:cursor-pointer motion-safe:transition-colors",
                      selected
                        ? "bg-[#bf371a] font-medium text-white"
                        : within
                          ? "bg-[color-mix(in_oklch,var(--vermilion)_10%,transparent)] font-medium text-(--vermilion)"
                          : open
                            ? "border border-(--vermilion) font-medium text-(--vermilion) hover:bg-(--mkt-wash)"
                            : "bg-(--mkt-wash) text-(--mkt-ink-soft) md:bg-transparent"
                    )}
                    onClick={() => {
                      setPreview(null)
                      setSelection(selected ? null : index)
                    }}
                    onMouseEnter={() => setPreview(open ? index : null)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) setPreview(index)
                    }}
                    onBlur={() => setPreview(null)}
                  >
                    {open && !within && (
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                    )}
                    {month.slice(0, 3)}
                  </button>
                )
              })}
              {Array.from({ length: calendar.lanes }, (_, lane) => (
                <div
                  key={lane}
                  aria-hidden="true"
                  className="hidden rounded-xl border border-(--mkt-line) bg-[repeating-linear-gradient(120deg,transparent_0_5px,var(--mkt-line)_5px_6px)] md:block"
                  style={{ gridRow: lane + 2, gridColumn: "1/-1" }}
                />
              ))}
              {calendar.bookings.map((booking) => (
                <div
                  key={booking.project}
                  className="col-span-full mt-2 flex min-w-0 items-center gap-3 sm:col-span-3 md:mt-0 md:contents"
                >
                  <div
                    className="relative isolate flex h-14 w-full min-w-0 flex-1 items-end gap-3 overflow-hidden md:h-30 md:rounded-xl md:bg-(--mkt-wash) lg:h-36"
                    style={{ gridRow: booking.lane + 2, gridColumn: `${booking.from + 1}/${booking.to + 2}` }}
                  >
                    {booking.image && (
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-xl md:absolute md:inset-0 md:size-full">
                        <ThemedImage image={booking.image} />
                        <span className="absolute inset-0 hidden bg-linear-to-t from-black/80 via-black/10 to-transparent md:block" />
                      </div>
                    )}
                    <div
                      title={booking.project}
                      className={cn(
                        "relative my-auto min-w-0 md:my-0 md:p-3 lg:p-4",
                        booking.image && "md:text-white"
                      )}
                    >
                      <p className="m-0 text-[0.9375rem] leading-tight font-medium md:truncate">
                        {booking.project}
                      </p>
                      <p className="m-0 mt-1 text-[0.8125rem] leading-5">{span(booking.from, booking.to)}</p>
                    </div>
                  </div>
                </div>
              ))}
              {visible && (
                <div
                  key={visible.from}
                  aria-hidden="true"
                  className={cn(
                    "mkt-swap z-1 hidden min-w-0 flex-col justify-end rounded-xl p-3 md:flex lg:p-4",
                    visible === chosen
                      ? "bg-[#bf371a] text-white"
                      : "border border-(--vermilion) bg-(--mkt-frame) text-(--vermilion)"
                  )}
                  style={{ gridRow: visible.lane + 2, gridColumn: `${visible.from + 1}/${visible.to + 2}` }}
                >
                  <span className="truncate text-[0.9375rem] font-medium">Your project</span>
                  <span className="truncate text-[0.8125rem]">{span(visible.from, visible.to)}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaOversizedLinkProps, StudioBooking, StudioCalendar }
