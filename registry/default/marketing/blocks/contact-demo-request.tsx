"use client"

import * as React from "react"
import { CalendarPlus, Check, Clock3, Globe, Video } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"

import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingPerson } from "@/registry/default/marketing/foundation/types"

interface ContactDemoRequestProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** What the demo covers, then what happens after the form. */
  steps?: { title: string; description: string }[]
  stepsLabel?: string
  host?: MarketingPerson
  fields?: MarketingField[]
  /**
   * Offers times for the call in the form, in the visitor's own time zone:
   * hours and minutes on the next working days. Day zero is the first weekday
   * after today. Pass null to leave the times out.
   */
  slots?: { hour: number; minute: number; day: number }[] | null
  /** The call's length in minutes. */
  duration?: number
  submitLabel?: string
  note?: React.ReactNode
  success?: { title: string; description: React.ReactNode }
  /** Includes time, startISO, timeZone and duration when a slot is selected. */
  onSubmit?: (data: FormData) => Promise<void> | void
  initialStatus?: FormStatus
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_STEPS = [
  {
    title: "Bring a document",
    description: "Use a draft you’re working on or start with our sample contract.",
  },
  { title: "Run a review together", description: "Choose reviewers, edit a clause and collect a decision." },
  {
    title: "Take the setup with you",
    description: "Keep the workspace and try it with your team for 14 days.",
  },
]

const DEFAULT_FIELDS: MarketingField[] = [
  { name: "name", label: "Name", autoComplete: "name", required: true, half: true },
  {
    name: "email",
    label: "Work email",
    type: "email",
    autoComplete: "email",
    required: true,
    half: true,
  },
  {
    name: "size",
    label: "Team size",
    type: "choice",
    options: ["1–10", "11–50", "51–200", "201+"],
    required: true,
  },
  {
    name: "goal",
    label: "What should we cover?",
    type: "textarea",
    rows: 3,
  },
]

const DEFAULT_SLOTS = Array.from({ length: 5 }, (_, day) => [
  { day, hour: 9, minute: 30 },
  { day, hour: 13, minute: 0 },
  { day, hour: 15, minute: 30 },
]).flat()

const noChange = () => () => {}
const browserDay = () => new Date().toDateString()
const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

// Offsets count workdays in local time. Moving by calendar day keeps the
// hour stable across changes to daylight saving time.
function datesFor(slots: NonNullable<ContactDemoRequestProps["slots"]>, from: Date) {
  const first = new Date(from)
  do first.setDate(first.getDate() + 1)
  while (first.getDay() === 6 || first.getDay() === 0)
  const stamps = new Set<number>()
  for (const { day, hour, minute } of slots) {
    if (
      ![day, hour, minute].every(Number.isSafeInteger) ||
      day < 0 ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59
    )
      continue
    const date = new Date(first)
    const weekends = Math.floor((first.getDay() - 1 + day) / 5)
    date.setDate(first.getDate() + day + weekends * 2)
    date.setHours(hour, minute, 0, 0)
    if (Number.isFinite(date.getTime())) stamps.add(date.getTime())
  }
  return Array.from(stamps)
    .sort((a, b) => a - b)
    .map((stamp) => new Date(stamp))
}

const time = (date: Date, ampm = false) =>
  date.toLocaleTimeString(ampm ? "en-US" : "en-GB", {
    hour: ampm ? "numeric" : "2-digit",
    minute: "2-digit",
    hour12: ampm,
  })
const dayLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
const label = (date: Date) => `${dayLabel(date)}, ${time(date)}`

function calendarFile(start: Date, minutes: number, host: string, preview: boolean) {
  const stamp = (date: Date) =>
    date
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "")
  const end = new Date(start.getTime() + minutes * 60_000)
  const name = host.replace(/([\\,;])/g, "\\$1").replace(/[\r\n]+/g, "\\n")
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Recto//Demo//EN",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-demo@recto.example`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${preview ? "[Sample] " : ""}Recto demo with ${name}`,
    preview
      ? "DESCRIPTION:Example calendar entry. No call has been booked."
      : "DESCRIPTION:Bring a document for review.",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`
}

export function ContactDemoRequest({
  title = "See Recto at work.",
  description = "Bring a document to a one-on-one video call. We’ll walk through a full approval together.",
  steps = DEFAULT_STEPS,
  stepsLabel = "What we’ll cover",
  host = { name: "Lena Hoff", role: "Onboarding · Stockholm" },
  fields = DEFAULT_FIELDS,
  slots = DEFAULT_SLOTS,
  duration = 30,
  submitLabel = "Request a demo",
  note,
  success,
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactDemoRequestProps) {
  const titleId = React.useId()
  const today = React.useSyncExternalStore(noChange, browserDay, () => null)
  const zone = React.useSyncExternalStore(noChange, localZone, () => null)
  const dates = React.useMemo(
    () => (today && slots?.length ? datesFor(slots, new Date(today)) : []),
    [slots, today]
  )
  const days = dates.filter((date, index) => !index || date.toDateString() !== dates[index - 1].toDateString())
  const [active, setActive] = React.useState(0)
  const [ampm, setAmPm] = React.useState(false)
  const [picked, setPicked] = React.useState("")
  const [booked, setBooked] = React.useState<Date | null>(null)
  const [sample, setSample] = React.useState(initialStatus === "success")
  const day = days[active] ?? days[0]
  const available = day ? dates.filter((date) => date.toDateString() === day.toDateString()) : []
  const chosen = available.find((date) => label(date) === picked)
  const confirmed = booked ?? (sample ? dates[0] : undefined)
  const start = confirmed ?? chosen
  const minutes = Number.isFinite(duration) && duration >= 1 ? Math.round(duration) : 30
  const timeField: MarketingField = {
    name: "time",
    label: "Start time",
    type: "choice",
    required: true,
    options: available.map(label),
    optionLabels: Object.fromEntries(available.map((date) => [label(date), time(date, ampm)])),
  }
  const shownFields = available.length ? [timeField, ...fields] : fields
  const send = async (data: FormData) => {
    const booking = available.find((date) => label(date) === data.get("time"))
    if (booking) {
      data.set("startISO", booking.toISOString())
      data.set("duration", String(minutes))
      data.set("timeZone", zone ?? localZone())
    }
    if (onSubmit) await onSubmit(data)
    else await new Promise((resolve) => setTimeout(resolve, 900))
    setBooked(booking ?? null)
  }
  const defaultMessage = onSubmit
    ? {
        title: confirmed ? "You’re booked." : "Request received.",
        description: confirmed
          ? "Your host will send the video link by email."
          : "We’ll be in touch to arrange a time.",
      }
    : {
        title: confirmed ? "Your sample invite is ready." : "Request preview",
        description: "This is a local preview. No meeting was booked or email sent.",
      }

  const done = {
    title: success?.title ?? defaultMessage.title,
    description: (
      <>
        {success?.description ?? defaultMessage.description}
        {confirmed && (
          <div className="mt-5 border-t border-(--mkt-line) pt-5">
            <p className="m-0 font-medium text-(--mkt-ink)">
              {dayLabel(confirmed)} · {time(confirmed, ampm)}
            </p>
            <p className="mkt-meta mt-1">
              {zone?.replaceAll("_", " ")} · {minutes} min
            </p>
            <Button
              className="mt-5"
              size="lg"
              render={
                <a href={calendarFile(confirmed, minutes, host.name, !onSubmit)} download="recto-demo.ics" />
              }
            >
              <CalendarPlus aria-hidden="true" strokeWidth={1.75} />
              Add to calendar
            </Button>
          </div>
        )}
      </>
    ),
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="mx-auto grid max-w-[40rem] min-w-0 gap-y-8 lg:max-w-none lg:grid-cols-[minmax(0,0.87fr)_minmax(0,1.13fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[clamp(3rem,7vw,6.5rem)] lg:gap-y-10">
          <div className="lg:pt-5">
            <SectionHeading
              titleId={titleId}
              title={title}
              description={description}
              className="[&_.mkt-lead]:text-pretty"
            />
            <div className="mt-7 flex items-center gap-3.5">
              <Portrait person={host} className="size-14" />
              <div>
                <p className="m-0 text-[1.0625rem] leading-6 font-medium tracking-tight">{host.name}</p>
                {host.role && <p className="mkt-meta mt-0.5">{host.role}</p>}
              </div>
            </div>
            <div className="relative isolate mt-6 flex flex-wrap items-center gap-5 overflow-hidden rounded-[22px] bg-[#2044df] px-5 py-6 text-white sm:gap-7 sm:p-8">
              <svg
                className="pointer-events-none absolute inset-0 -z-10 size-full"
                viewBox="0 0 450 178"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                aria-hidden="true"
              >
                <path fill="#2e5dff" d="M0 0h450Q210 190 0 132Z" />
                <path fill="#1a35c3" d="M450 38Q338 160 35 178H450Z" />
                {Array.from({ length: 35 }, (_, i) => (
                  <path
                    key={i}
                    stroke="white"
                    strokeWidth=".8"
                    opacity=".19"
                    d={`M-12 ${110 + i * 3} Q310 ${220 + i} 476 ${-50 + i * 5}`}
                  />
                ))}
              </svg>
              <div
                aria-hidden="true"
                className="relative grid w-19 shrink-0 -rotate-[5deg] justify-items-center rounded-[14px] bg-white shadow-[0_2px_0_#bcc4dd,0_4px_0_#fff,0_6px_0_#c5ccdc,0_10px_20px_#10207866] sm:w-23"
              >
                <span className="w-full rounded-t-[14px] bg-[#cb311e] py-1.5 text-center text-sm font-semibold">
                  {(start ?? day)?.toLocaleDateString("en-GB", { month: "short" }) ?? "Recto"}
                </span>
                <span className="grid min-h-14 items-center text-[2.375rem] leading-none font-medium tracking-[-0.045em] text-[#10121a] tabular-nums sm:min-h-16 sm:text-[2.75rem]">
                  {(start ?? day)?.getDate() ?? <Video aria-hidden="true" className="size-8" />}
                </span>
              </div>
              <div aria-live="polite" className="min-w-0 flex-[1_1_9rem]">
                <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Video aria-hidden="true" strokeWidth={1.75} className="size-4" />
                    Video call
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 aria-hidden="true" strokeWidth={1.75} className="size-4" />
                    {minutes} min
                  </span>
                </p>
                <p className="m-0 mt-2 text-[clamp(1.375rem,1rem+0.65vw,1.75rem)] leading-tight font-medium tracking-[-0.03em] tabular-nums">
                  {start
                    ? `${time(start, ampm)} – ${time(new Date(start.getTime() + minutes * 60000), ampm)}`
                    : "Personal demo"}
                </p>
                <p className="m-0 mt-1 text-sm">
                  {day
                    ? (start ?? day).toLocaleDateString("en-GB", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                      })
                    : `With ${host.name}`}
                </p>
              </div>
            </div>
          </div>

          <div
            onChange={(event) => {
              const target = event.target as HTMLInputElement
              if (target.name === "time") setPicked(target.value)
            }}
            className="min-w-0 self-start rounded-[24px] border border-(--mkt-line) bg-(--mkt-frame) p-4 shadow-[0_3px_5px_#1d274505,0_20px_44px_-22px_#17203516] [--hui-control-height-lg:2.875rem] sm:p-8 lg:col-start-2 lg:row-span-full xl:p-9"
          >
            <MarketingForm
              beforeFields={
                day ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="mkt-title">Choose a time</p>
                      <button
                        type="button"
                        aria-label={ampm ? "Switch to 24-hour time" : "Switch to 12-hour time"}
                        onClick={() => setAmPm(!ampm)}
                        className="min-h-10 cursor-pointer rounded-xl border border-(--mkt-line) px-3 text-sm font-medium tabular-nums hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        {ampm ? "12h" : "24h"}
                      </button>
                    </div>
                    <p className="mkt-meta mt-1 flex items-center gap-1.5">
                      <Globe aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.65} />
                      {zone?.replaceAll("_", " ")}
                    </p>
                    <div role="group" aria-label="Call date" className="mt-5 flex flex-wrap gap-1 sm:gap-2">
                      {days.map((date, index) => {
                        const current = date === day
                        return (
                          <button
                            type="button"
                            key={date.toDateString()}
                            aria-pressed={current}
                            aria-label={date.toLocaleDateString("en-GB", {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                            })}
                            className={cn(
                              "flex min-h-20 min-w-10 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[13px] border px-0.5 py-2 text-xs tabular-nums focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:min-h-24 sm:text-[0.8125rem]",
                              current
                                ? "border-(--mkt-accent) bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
                                : "border-(--mkt-line) text-(--mkt-ink-soft) hover:bg-(--mkt-wash)"
                            )}
                            onClick={() => {
                              if (!current) {
                                setActive(index)
                                setPicked("")
                              }
                            }}
                          >
                            <span>{date.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                            <span
                              className={cn(
                                "my-0.5 text-[1.25rem] leading-6 font-medium tracking-tight sm:text-2xl",
                                !current && "text-(--mkt-ink)"
                              )}
                            >
                              {date.getDate()}
                            </span>
                            <span>{date.toLocaleDateString("en-GB", { month: "short" })}</span>
                          </button>
                        )
                      })}
                    </div>
                  </>
                ) : slots?.length && !today ? (
                  <div aria-hidden="true" className="h-[15.5rem] rounded-2xl bg-(--mkt-wash)" />
                ) : undefined
              }
              fields={shownFields}
              submitLabel={chosen ? `${onSubmit ? "Book" : "Preview"} ${dayLabel(chosen)}` : submitLabel}
              note={
                note ??
                (onSubmit
                  ? "We only use these details to arrange the call."
                  : "Preview only. No details are sent.")
              }
              success={done}
              onSubmit={send}
              onReset={() => {
                setActive(0)
                setPicked("")
                setBooked(null)
                setSample(false)
              }}
              initialStatus={initialStatus}
              className="[&_[data-choice=size]>div]:grid [&_[data-choice=size]>div]:grid-cols-2 @min-[21rem]/contact:[&_[data-choice=size]>div]:grid-cols-4 [&_[data-choice]_label]:flex-1 [&_[data-choice]_label]:justify-center [&_[data-choice]_label]:rounded-xl [&_[data-choice]_label]:px-2 [&_[data-choice]_label]:tabular-nums [&_[data-choice]_label:has(:checked)]:bg-(--mkt-accent-wash) [&_[data-choice]_label:has(:checked)]:text-(--mkt-accent-ink) [&_[data-choice]_label>svg]:hidden [&_[data-choice=time]]:border-b [&_[data-choice=time]]:border-(--mkt-line) [&_[data-choice=time]]:pb-6 [&_[data-choice=time]_label]:min-w-15 [&_[data-choice=time]_label]:text-center [&_[data-choice=time]_label]:leading-tight [&_[data-choice=time]_legend]:sr-only"
            />
          </div>
          {steps.length > 0 && (
            <div>
              <p className="m-0 text-lg font-medium tracking-tight">{stepsLabel}</p>
              <ol className="m-0 mt-5 grid list-none gap-5 p-0">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-3.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-(--mkt-accent-wash) text-[0.8125rem] font-medium text-(--mkt-accent-ink)"
                    >
                      {confirmed ? <Check className="size-3.5" strokeWidth={2.5} /> : index + 1}
                    </span>
                    <div>
                      <p className="m-0 font-medium tracking-[-0.01em]">{step.title}</p>
                      <p className="mkt-body mt-1 text-pretty">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContactDemoRequestProps }
