"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { cn } from "@/lib/utils"
import {
  Bell,
  Check,
  ChevronDown,
  FileText as FileTextIcon,
  Folder as FolderIcon,
  Lock as LockIcon,
} from "honestui/icons"

import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import {
  SceneAvatar,
  CAST,
  SceneMeta,
  SceneStatus,
  type CastMember,
  type Status,
} from "@/registry/default/marketing/scenes/parts"

interface GridFeature {
  title: string
  description: string
  visual: React.ReactNode
}

interface FeaturesAsymmetricGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The first is the main capability. Two or three more support it. */
  features?: GridFeature[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/* Each panel's picture is a small working piece of the product: filter the
   library, move the day, read any month. They share one frame. */

function LiveFrame({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "mkt-frame @container relative mx-3 mb-3 flex-1 text-start text-sm leading-5 sm:mx-6 sm:mb-6",
        className
      )}
    >
      {children}
    </div>
  )
}

const FILES: {
  name: string
  version: string
  status: Status
  label: string
  who: CastMember[]
  when: string
}[] = [
  {
    name: "Returns policy, EU",
    version: "v4",
    status: "waiting",
    label: "1 left",
    who: ["ines", "tomas", "priya"],
    when: "Today",
  },
  {
    name: "Wholesale terms",
    version: "v11",
    status: "approved",
    label: "Approved",
    who: ["ines", "jonas"],
    when: "Yesterday",
  },
  {
    name: "Spring lookbook copy",
    version: "v3",
    status: "changes",
    label: "2 changes",
    who: ["mara", "priya"],
    when: "Yesterday",
  },
  {
    name: "Courier agreement",
    version: "v7",
    status: "approved",
    label: "Approved",
    who: ["ines", "tomas"],
    when: "Mon",
  },
  {
    name: "Warehouse safety notes",
    version: "v2",
    status: "draft",
    label: "Draft",
    who: ["jonas"],
    when: "Mon",
  },
  {
    name: "Privacy notice",
    version: "v9",
    status: "approved",
    label: "Approved",
    who: ["ines"],
    when: "7 Nov",
  },
  {
    name: "Size guide",
    version: "v6",
    status: "waiting",
    label: "2 left",
    who: ["mara", "priya"],
    when: "6 Nov",
  },
  {
    name: "Supplier code",
    version: "v4",
    status: "approved",
    label: "Approved",
    who: ["ines", "jonas"],
    when: "5 Nov",
  },
  {
    name: "Gift card terms",
    version: "v5",
    status: "approved",
    label: "Approved",
    who: ["ines", "tomas"],
    when: "4 Nov",
  },
]

const FILTERS: { label: string; status: Status | null }[] = [
  { label: "All", status: null },
  { label: "Waiting", status: "waiting" },
  { label: "Changes", status: "changes" },
  { label: "Draft", status: "draft" },
  { label: "Approved", status: "approved" },
]

/** A folder of documents. The state is a column, so it is also a filter. */
function LibraryLive() {
  const [filter, setFilter] = React.useState<Status | null>(null)
  const matches = filter ? FILES.filter((file) => file.status === filter) : FILES
  const [selected, setSelected] = React.useState<string | null>(FILES[0].name)
  const [reminders, setReminders] = React.useState<string[]>([])
  const shown = FILTERS.find((item) => item.status === filter)?.label ?? "All"

  return (
    <LiveFrame className="flex min-h-[30rem] flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-(--mkt-line) px-4 py-3 @md:gap-3 @md:px-5">
        <FolderIcon aria-hidden="true" className="size-4 text-(--mkt-accent)" strokeWidth={1.7} />
        <span className="[font-weight:550]">Policies</span>
        <div role="group" aria-label="Show documents by state" className="flex flex-wrap gap-0.5 @xl:ms-auto">
          {FILTERS.map((item) => {
            const pressed = item.status === filter
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={pressed}
                onClick={() => {
                  setFilter(item.status)
                  setSelected(FILES.find((file) => !item.status || file.status === item.status)?.name ?? null)
                }}
                className="inline-flex min-h-8 cursor-pointer items-center rounded-md px-2 text-[0.8125rem] text-(--mkt-ink-soft) hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-(--mkt-ink) aria-pressed:text-(--mkt-paper) motion-safe:transition-colors"
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>
      <ul aria-label={`${shown} documents`} className="m-0 list-none p-0">
        {matches.map((file) => {
          const open = file.name === selected
          const sent = reminders.includes(file.name)
          const Icon = file.status === "approved" ? LockIcon : FileTextIcon
          return (
            <li
              key={file.name}
              className={cn("border-b border-(--mkt-line) last:border-0", open && "bg-(--mkt-frame-inset)")}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setSelected(open ? null : file.name)}
                className="group/row grid min-h-13 w-full cursor-pointer grid-cols-[1rem_minmax(0,1fr)_1rem] items-center gap-x-2.5 gap-y-1 px-4 py-3 text-start hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 @sm:grid-cols-[1rem_minmax(0,1fr)_6.5rem_1rem] @md:px-5 @xl:grid-cols-[1rem_minmax(0,1fr)_6.5rem_4.5rem_1rem]"
              >
                <Icon
                  aria-hidden="true"
                  className={cn("size-4", open ? "text-(--mkt-accent)" : "text-(--mkt-ink-soft)")}
                  strokeWidth={1.65}
                />
                <span className="min-w-0 truncate [font-weight:500]">
                  {file.name}
                  <span className="ms-2 hidden text-xs text-(--mkt-ink-soft) tabular-nums [font-weight:400] @xl:inline">
                    {file.version}
                  </span>
                </span>
                <SceneStatus status={file.status} label={file.label} className="col-start-2 @sm:col-auto" />
                <span className="hidden -space-x-1 @xl:flex">
                  {file.who.map((member) => (
                    <SceneAvatar key={member} who={member} className="size-6 outline-2 outline-(--mkt-frame)" />
                  ))}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.7}
                  className={cn(
                    "col-start-3 row-start-1 size-4 text-(--mkt-ink-soft) motion-safe:transition-transform @sm:col-auto @sm:row-auto",
                    open && "rotate-180"
                  )}
                />
              </button>
              {open && (
                <div className="mkt-swap flex flex-wrap items-center justify-between gap-3 px-4 pt-0.5 pb-4 @sm:pe-5 @sm:ps-[2.9rem]">
                  <div className="min-w-0">
                    <p className="m-0 [font-weight:500]">
                      {file.status === "waiting"
                        ? `Waiting for ${CAST[file.who[file.who.length - 1]].name}`
                        : file.who.map((member) => CAST[member].name).join(" · ")}
                    </p>
                    <p className="mkt-meta mt-0.5 text-[0.8125rem]">
                      {file.status === "waiting"
                        ? "Due Thursday at 17:00"
                        : `Updated ${file.when.toLowerCase()}`}
                      {" · "}
                      {file.version}
                    </p>
                  </div>
                  {file.status === "waiting" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setReminders((list) =>
                          sent ? list.filter((name) => name !== file.name) : [...list, file.name]
                        )
                      }
                      aria-pressed={sent}
                      aria-label={sent ? `Undo reminder for ${file.name}` : `Send a reminder for ${file.name}`}
                    >
                      {sent ? <Check aria-hidden="true" /> : <Bell aria-hidden="true" />}
                      {sent ? "Reminded · Undo" : "Send a reminder"}
                    </Button>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <div
        className="mt-auto border-t border-(--mkt-line) px-5 py-3 text-[0.8125rem] text-(--mkt-ink-soft)"
        role="status"
      >
        {matches.length} {matches.length === 1 ? "document" : "documents"} · {shown}
        {reminders.length > 0 &&
          ` · ${reminders.length} ${reminders.length === 1 ? "reminder" : "reminders"} queued`}
      </div>
    </LiveFrame>
  )
}

const DAYS = [
  { short: "Mon 9", long: "Monday" },
  { short: "Tue 10", long: "Tuesday" },
  { short: "Wed 11", long: "Wednesday" },
  { short: "Thu 12", long: "Thursday" },
  { short: "Fri 13", long: "Friday" },
]

/* One lane per reviewer, so the week reads as a hand-off from row to row
   and publishing sits at the end of the last reader's lane. */
const REVIEWS: { label: string; who: CastMember; start: number; end: number; lane: number }[] = [
  { label: "Legal", who: "ines", start: 0, end: 1, lane: 1 },
  { label: "Finance", who: "tomas", start: 1, end: 1, lane: 2 },
  { label: "Support", who: "priya", start: 2, end: 3, lane: 3 },
]

function listNames(names: string[]) {
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]
}

/** A week of reviews. Choose a day and the plan reads from there. */
function ScheduleLive() {
  const [day, setDay] = React.useState(2)
  const reading = REVIEWS.filter((review) => review.start <= day && day <= review.end)
  const live = day >= 4
  const status = live
    ? "Published at 9 am with three approvals."
    : `${listNames(reading.map((review) => review.label))} ${reading.length > 1 ? "are" : "is"} reading. Publishes Friday.`

  return (
    <LiveFrame className="flex flex-col">
      <div
        role="radiogroup"
        aria-label="Day"
        className="grid grid-cols-5 border-b border-(--mkt-line)"
        onKeyDown={(event) => {
          const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
          if (!step) return
          event.preventDefault()
          const next = (day + step + DAYS.length) % DAYS.length
          setDay(next)
          event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus()
        }}
      >
        {DAYS.map((item, index) => {
          const checked = index === day
          return (
            <button
              key={item.short}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={item.long}
              tabIndex={checked ? 0 : -1}
              onClick={() => setDay(index)}
              className={cn(
                "relative min-w-0 cursor-pointer px-0 py-2.5 text-center text-xs leading-5 tabular-nums outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 @xs:text-[0.8125rem]",
                "motion-safe:transition-colors motion-safe:duration-200",
                checked
                  ? "text-(--mkt-ink) [font-weight:500]"
                  : "text-(--mkt-ink-soft) hover:bg-(--mkt-frame-inset) hover:text-(--mkt-ink)"
              )}
            >
              {item.short}
              {checked && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-(--mkt-accent)"
                />
              )}
            </button>
          )
        })}
      </div>
      <div
        aria-hidden="true"
        className="relative flex flex-1 flex-col justify-center bg-[linear-gradient(to_right,var(--mkt-line)_1px,transparent_1px)] bg-size-[20%_100%] py-3"
      >
        <span
          className="absolute inset-y-0 w-1/5 bg-(--mkt-accent-wash) motion-safe:transition-[inset-inline-start] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)"
          style={{ insetInlineStart: `${day * 20}%` }}
        />
        <div className="relative grid grid-cols-5 grid-rows-[repeat(3,2.25rem)] gap-y-1.5">
          {REVIEWS.map((review) => {
            const tone = review.end < day ? "done" : review.start <= day ? "now" : "next"
            return (
              <div
                key={review.label}
                style={{
                  gridColumn: `${review.start + 1} / span ${review.end - review.start + 1}`,
                  gridRow: review.lane,
                }}
                className={cn(
                  "mx-0.5 flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-0.5 text-[0.8125rem] @xs:px-1.5 [font-weight:500] motion-safe:transition-colors motion-safe:duration-200",
                  tone === "done" &&
                    "border-transparent bg-(--hui-success-3) text-(--hui-color-foreground-success-primary)",
                  tone === "now" &&
                    "border-transparent bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
                  tone === "next" && "border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink)"
                )}
              >
                {/* A one-day bar is too short for its name in a narrow frame,
                    so it carries the reviewer’s portrait instead. */}
                <SceneAvatar
                  who={review.who}
                  className={cn("size-6", review.end > review.start ? "hidden @xs:inline-flex" : "@sm:hidden")}
                />
                <span className={cn("truncate", review.end === review.start && "hidden @sm:inline")}>
                  {review.label}
                </span>
              </div>
            )
          })}
          <div
            style={{ gridColumn: "5 / span 1", gridRow: 3 }}
            className={cn(
              "flex h-9 items-center justify-center rounded-(--mkt-radius-control) border @xs:mx-1 @xs:px-2.5 text-[0.875rem] [font-weight:500] motion-safe:transition-colors motion-safe:duration-200",
              live
                ? "border-transparent bg-(--mkt-ink) text-(--mkt-paper)"
                : "border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink)"
            )}
          >
            Live
          </div>
        </div>
      </div>
      <p
        aria-live="polite"
        className="m-0 min-h-15 border-t border-(--mkt-line) px-4 py-2.5 text-[0.8125rem] text-(--mkt-ink-soft)"
      >
        <span className="me-2 text-(--mkt-ink) [font-weight:500]">{DAYS[day]?.long}</span>
        {status}
      </p>
    </LiveFrame>
  )
}

const MONTHS = [
  { short: "Apr", long: "April", days: 9.2 },
  { short: "May", long: "May", days: 8.4 },
  { short: "Jun", long: "June", days: 8.8 },
  { short: "Jul", long: "July", days: 6.1 },
  { short: "Aug", long: "August", days: 4.9 },
  { short: "Sep", long: "September", days: 3.6 },
  { short: "Oct", long: "October", days: 3.4 },
]

/** Median days to sign-off. Point at a month to read it. */
function AnalyticsLive() {
  const last = MONTHS.length - 1
  const [read, setRead] = React.useState<number | null>(null)
  const index = read ?? last
  const month = MONTHS[index]!
  const first = MONTHS[0]!

  return (
    <LiveFrame className="flex flex-col p-4 sm:p-5">
      <SceneMeta className="text-[0.875rem]">Time to approval · Sample data</SceneMeta>
      <div aria-live="polite" className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2.5 gap-y-1">
        <span className="text-3xl leading-[1.1] tracking-[-0.022em] tabular-nums [font-weight:500]">
          {month.days.toFixed(1)}
          <span className="ms-1.5 text-base tracking-normal">days</span>
        </span>
        <SceneMeta className="text-[0.875rem]">
          {index === 0
            ? "in April, before Recto"
            : `in ${month.long} · down ${Math.round(100 * (1 - month.days / first.days))}%`}
        </SceneMeta>
      </div>
      <div
        className="mt-4 grid min-h-24 flex-1 grid-cols-7 gap-2 border-b border-(--mkt-line-strong) bg-[linear-gradient(var(--mkt-line)_1px,transparent_1px)] bg-size-[100%_33.33%]"
        onMouseLeave={() => setRead(null)}
      >
        {MONTHS.map((point, i) => {
          const current = i === index
          return (
            <button
              key={point.short}
              type="button"
              aria-label={`${point.long}: ${point.days} days`}
              aria-pressed={current}
              onMouseEnter={() => setRead(i)}
              onFocus={() => setRead(i)}
              onClick={() => setRead(i)}
              className="group/bar flex h-full cursor-pointer flex-col justify-end rounded-t-[4px] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
            >
              <span
                style={{ height: `${(point.days / 10) * 100}%` }}
                className={cn(
                  "block w-full rounded-t-[4px] motion-safe:transition-colors motion-safe:duration-200",
                  current
                    ? "bg-(--mkt-accent)"
                    : "bg-[color-mix(in_oklch,var(--mkt-accent)_23%,var(--mkt-frame))] group-hover/bar:bg-[color-mix(in_oklch,var(--mkt-accent)_40%,var(--mkt-frame))]"
                )}
              />
            </button>
          )
        })}
      </div>
      <div aria-hidden="true" className="mt-1.5 grid grid-cols-7 gap-2">
        {MONTHS.map((point, i) => (
          <span
            key={point.short}
            className={cn(
              "text-center text-xs leading-5 tabular-nums",
              i === index ? "text-(--mkt-ink) [font-weight:500]" : "text-(--mkt-ink-soft)"
            )}
          >
            {point.short}
          </span>
        ))}
      </div>
    </LiveFrame>
  )
}

const DEFAULT_FEATURES: GridFeature[] = [
  {
    title: "A shared document library",
    description: "Filter by status, check the latest version and remind anyone who still needs to sign.",
    visual: <LibraryLive />,
  },
  {
    title: "A week of reviews",
    description: "Pick a day to see who’s reviewing and when the policy goes live.",
    visual: <ScheduleLive />,
  },
  {
    title: "Approval times by month",
    description: "Compare the median time from first draft to final approval.",
    visual: <AnalyticsLive />,
  },
]

/** One dominant panel and two or three smaller ones, read top to bottom. */
export function FeaturesAsymmetricGrid({
  title = "Every review in view.",
  description = "See what’s waiting, who’s reading and where your team is saving time.",
  features = DEFAULT_FEATURES,
  id,
  className,
}: FeaturesAsymmetricGridProps) {
  const titleId = React.useId()
  const [main, ...rest] = features

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid gap-3 sm:gap-4 lg:grid-cols-12">
          {main && (
            <FeaturePanel
              feature={main}
              className={cn(
                "lg:col-span-7",
                rest.length === 2 &&
                  "lg:row-span-2 bg-[linear-gradient(155deg,var(--mkt-wash)_20%,var(--mkt-accent-wash))]",
                rest.length === 3 && "lg:col-span-12 lg:min-h-[34rem]"
              )}
            />
          )}
          {rest.map((feature) => (
            <FeaturePanel
              key={feature.title}
              feature={feature}
              className={cn("min-h-[26rem]", rest.length === 3 ? "lg:col-span-4" : "lg:col-span-5")}
            />
          ))}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function FeaturePanel({ feature, className }: { feature: GridFeature; className?: string }) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-(--mkt-radius-panel) border border-(--mkt-line) bg-(--mkt-wash)",
        className
      )}
    >
      <div className="px-5 py-6 sm:px-7">
        <h3 data-slot="feature-title" className="mkt-title text-(--mkt-ink)">
          {feature.title}
        </h3>
        <p className="mkt-body mt-1.5 max-w-[30rem] text-[0.9375rem]">{feature.description}</p>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">{feature.visual}</div>
    </article>
  )
}

export type { FeaturesAsymmetricGridProps, GridFeature }
