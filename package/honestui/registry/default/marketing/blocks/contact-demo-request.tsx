"use client"

import * as React from "react"
import { CalendarPlus as CalendarPlusIcon, Check as CheckIcon } from "honestui/icons"

import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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
   * hours and minutes on the next working days. Choosing one names it beside
   * the host, and the confirmation adds it to a calendar. Pass null to leave
   * the times out.
   */
  slots?: { hour: number; minute: number; day: number }[] | null
  /** The call's length in minutes. */
  duration?: number
  submitLabel?: string
  note?: React.ReactNode
  success?: { title: string; description: React.ReactNode }
  onSubmit?: (data: FormData) => Promise<void> | void
  initialStatus?: FormStatus
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_STEPS = [
  {
    title: "You pick a time now",
    description: "Three open times with Lena, in your own time zone.",
  },
  {
    title: "We use your document",
    description: "Send one over and we run a real approval with it.",
  },
  {
    title: "You keep the workspace",
    description: "It stays open for 14 days with everything we set up.",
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
    label: "How many people approve documents?",
    type: "choice",
    options: ["1 to 10", "11 to 50", "51 to 200", "More"],
    required: true,
  },
  {
    name: "goal",
    label: "What should we cover?",
    type: "textarea",
    rows: 3,
  },
]

/** The next working day is day 0. */
const DEFAULT_SLOTS = [
  { day: 0, hour: 10, minute: 0 },
  { day: 0, hour: 15, minute: 30 },
  { day: 1, hour: 9, minute: 30 },
]

const DEFAULT_SUCCESS = {
  title: "Request received.",
  description: "Lena will email you three times to choose from, usually within two hours.",
}

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

/** Today does not change while the form is open, or not in a way worth following. */
const noChange = () => () => {}

/** Real dates for the slots, counted from tomorrow and skipping weekends. */
function datesFor(slots: NonNullable<ContactDemoRequestProps["slots"]>, from: Date) {
  const workdays: Date[] = []
  const day = new Date(from)
  day.setHours(0, 0, 0, 0)
  const needed = Math.max(...slots.map((slot) => slot.day)) + 1
  while (workdays.length < needed) {
    day.setDate(day.getDate() + 1)
    if (day.getDay() !== 0 && day.getDay() !== 6) workdays.push(new Date(day))
  }
  return slots.map((slot) => {
    const date = new Date(workdays[slot.day])
    date.setHours(slot.hour, slot.minute)
    return date
  })
}

const label = (date: Date) =>
  `${date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`

/** A calendar file for the call, as a link the browser can download. */
function calendarFile(start: Date, minutes: number, host: string) {
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  const end = new Date(start.getTime() + minutes * 60_000)
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Recto//Demo//EN",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-demo@recto.example`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:Recto demo with ${host}`,
    "DESCRIPTION:Bring one document you are waiting on.",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join("\r\n"))}`
}

/**
 * A short form, and an honest account of what happens after it. The visitor
 * picks the call's time in the form, and the confirmation is the booking.
 */
export function ContactDemoRequest({
  title = "See it with your own document.",
  description = "A half-hour call with someone who knows the product, and no slides.",
  steps = DEFAULT_STEPS,
  stepsLabel = "What happens next",
  host = { name: "Lena Hoff", role: "Onboarding, in Stockholm" },
  fields = DEFAULT_FIELDS,
  slots = DEFAULT_SLOTS,
  duration = 30,
  submitLabel = "Request a demo",
  note = "We only use this to arrange the call.",
  success,
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactDemoRequestProps) {
  const titleId = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  // Dates depend on today and the visitor's clock, so they are set in the browser.
  const today = React.useSyncExternalStore(noChange, () => new Date().toDateString(), () => null)
  const dates = React.useMemo(
    () => (today && slots?.length ? datesFor(slots, new Date(today)) : null),
    [today, slots]
  )
  const [picked, setPicked] = React.useState<string | null>(null)
  const [booked, setBooked] = React.useState<Date | null>(null)

  React.useEffect(() => {
    const node = formRef.current
    if (!node) return
    const clear = () => {
      setPicked(null)
      setBooked(null)
    }
    node.addEventListener("reset", clear, true)
    return () => node.removeEventListener("reset", clear, true)
  }, [])

  const labels = dates?.map(label) ?? []
  const pickedDate = picked && dates ? dates[labels.indexOf(picked)] : undefined
  const hostName = host?.name.split(" ")[0] ?? "We"

  const timeField: MarketingField = {
    name: "time",
    label: "When suits you?",
    type: "choice",
    options: labels,
    required: true,
  }
  // In the example the time comes first, right under the call it fills in; last otherwise.
  const at = fields === DEFAULT_FIELDS ? 0 : fields.length
  const shownFields: MarketingField[] =
    slots && dates ? [...fields.slice(0, at), timeField, ...fields.slice(at)] : fields

  const send = async (data: FormData) => {
    await (onSubmit ?? pretendToSend)(data)
    const chosen = String(data.get("time") ?? "")
    const index = labels.indexOf(chosen)
    setBooked(index >= 0 && dates ? dates[index] : null)
  }

  const done =
    success ??
    (booked
      ? {
          title: `See you ${booked.toLocaleDateString("en-GB", { weekday: "long" })}.`,
          description: (
            <>
              {hostName} has the time held and will send the link for the call within the hour.
              {!host && (
                <a
                  href={calendarFile(booked, duration, "Recto")}
                  download="recto-demo.ics"
                  className="mkt-link mt-4 flex w-fit items-center gap-1.5 text-[0.9375rem] text-(--mkt-ink) [font-weight:500]"
                  data-underline=""
                  data-touch=""
                >
                  <CalendarPlusIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  Add to calendar
                </a>
              )}
            </>
          ),
        }
      : DEFAULT_SUCCESS)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-2 lg:grid-cols-12">
          <div className="flex flex-col gap-y-10 p-5 sm:p-9 lg:col-span-6 lg:p-12">
            <SectionHeading titleId={titleId} title={title} description={description} />
            <div>
              <p className="mkt-meta">{stepsLabel}</p>
              <ol className="m-0 mt-2 list-none p-0">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="grid grid-cols-[2rem_1fr] border-b border-(--mkt-line) py-4 last:border-b-0"
                  >
                    <span className="flex h-6 items-center text-[0.9375rem] leading-6 text-(--mkt-ink-soft) tabular-nums">
                      {/* With times in the form, choosing one completes the first step. */}
                      {index === 0 && slots && (pickedDate || booked) ? (
                        <CheckIcon
                          aria-label="Done"
                          className="mkt-swap size-4 text-(--mkt-accent)"
                          strokeWidth={2.25}
                        />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span>
                      <span className="block text-[1.0625rem] leading-6 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500]">
                        {step.title}
                      </span>
                      <span className="mkt-body mt-0.5 block">
                        {step.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            {host && <HostCard host={host} />}
          </div>
          <div
            ref={formRef}
            onChange={(event) => {
              const target = event.target as HTMLInputElement
              if (target.name === "time") setPicked(target.value)
            }}
            className="flex flex-col rounded-(--mkt-radius-frame) bg-(--mkt-frame) p-5 [--hui-control-height-lg:3rem] sm:p-9 lg:col-span-6 lg:p-12"
          >
            {host && slots && dates && (
              <HeldCall
                host={host}
                start={booked ?? pickedDate ?? null}
                booked={Boolean(booked)}
                minutes={duration}
              />
            )}
            <MarketingForm
              fields={shownFields}
              submitLabel={pickedDate ? `Book ${label(pickedDate).split(",")[0]}` : submitLabel}
              note={note}
              success={done}
              onSubmit={send}
              initialStatus={initialStatus}
              className="[&>div]:justify-start [&_form]:gap-y-6 [&_label:has(input[type=radio])]:min-h-12 [&_label:has(input[type=radio])]:tabular-nums max-sm:[&_fieldset_.flex-wrap]:grid max-sm:[&_fieldset_.flex-wrap]:grid-cols-2 max-sm:[&_fieldset:has(input[name=time])_.flex-wrap]:grid-cols-1"
            />
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/** Who the call is with, at the foot of the panel. */
function HostCard({ host }: { host: MarketingPerson }) {
  return (
    <div className="flex items-center gap-4 rounded-(--mkt-radius-frame) bg-(--mkt-frame) p-4 sm:p-5 lg:mt-auto">
      <Portrait person={host} size="lg" className="bg-(--mkt-wash)" />
      <div className="min-w-0 flex-1">
        <p className="m-0 text-[1.0625rem] leading-6 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500]">
          {host.name}
        </p>
        {host.role && <p className="mkt-body m-0 [font-size:0.9375rem]">{host.role}</p>}
      </div>
      <span className="hidden shrink-0 text-[0.9375rem] leading-6 text-(--mkt-ink-soft) tabular-nums sm:block">
        Video call
      </span>
    </div>
  )
}

/**
 * The time being held, set large. It fills in the moment a time is chosen in
 * the form.
 */
function HeldCall({
  host,
  start,
  minutes,
  booked,
}: {
  host: MarketingPerson
  start: Date | null
  minutes: number
  booked: boolean
}) {
  const time = (date: Date) =>
    date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  const end = start ? new Date(start.getTime() + minutes * 60_000) : null
  const first = host.name.split(" ")[0]

  return (
    <div
      aria-live="polite"
      className="mb-9 flex min-h-[9.25rem] flex-col justify-end sm:min-h-[7.5rem] rounded-(--mkt-radius-frame) bg-[color-mix(in_oklch,var(--mkt-ink)_4.5%,transparent)] p-5 sm:p-6"
    >
      {start && end ? (
        <p key={start.getTime()} className="mkt-swap m-0">
          <span className="flex items-center gap-1.5 text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
            {booked && (
              <CheckIcon aria-hidden="true" className="size-4 text-(--mkt-accent)" strokeWidth={2.25} />
            )}
            {booked ? "Booked" : "Holding"} with {first} ·{" "}
            {start.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
          </span>
          <span className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <span className="text-[clamp(1.75rem,1.4rem+1.2vw,2.375rem)] leading-[1.1] tracking-[-0.035em] text-(--mkt-ink) tabular-nums [font-weight:500]">
              {time(start)}
              <span className="text-(--mkt-ink-faint)"> to </span>
              {time(end)}
            </span>
            {booked && (
              <a
                href={calendarFile(start, minutes, host.name)}
                download="recto-demo.ics"
                className="mkt-link inline-flex w-fit items-center gap-1.5 text-[0.9375rem] leading-6 text-(--mkt-ink) [font-weight:500]"
                data-underline=""
                data-touch=""
              >
                <CalendarPlusIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
                Add to calendar
              </a>
            )}
          </span>
        </p>
      ) : (
        <p className="m-0">
          <span className="block text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
            {minutes} minutes with {first}
          </span>
          <span className="mt-1 block text-[clamp(1.75rem,1.4rem+1.2vw,2.375rem)] leading-[1.1] tracking-[-0.035em] text-(--mkt-ink-faint) [font-weight:500]">
            Pick a time
          </span>
        </p>
      )}
    </div>
  )
}

export type { ContactDemoRequestProps }
