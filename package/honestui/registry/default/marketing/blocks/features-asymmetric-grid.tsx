"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  FileText as FileTextIcon,
  Folder as FolderIcon,
  Lock as LockIcon,
} from "honestui/icons"

import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import {
  SceneAvatar,
  SceneButton,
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
        "mkt-frame @container absolute inset-x-6 top-0 text-left text-[0.9375rem] leading-6 tracking-[-0.006em] md:inset-x-8",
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
  { name: "Returns policy, EU", version: "v4", status: "waiting", label: "1 left", who: ["ines", "tomas", "priya"], when: "Today" },
  { name: "Wholesale terms", version: "v11", status: "approved", label: "Approved", who: ["ines", "jonas"], when: "Yesterday" },
  { name: "Spring lookbook copy", version: "v3", status: "changes", label: "2 changes", who: ["mara", "priya"], when: "Yesterday" },
  { name: "Courier agreement", version: "v7", status: "approved", label: "Approved", who: ["ines", "tomas"], when: "Mon" },
  { name: "Warehouse safety notes", version: "v2", status: "draft", label: "Draft", who: ["jonas"], when: "Mon" },
  { name: "Privacy notice", version: "v9", status: "approved", label: "Approved", who: ["ines"], when: "7 Nov" },
  { name: "Size guide", version: "v6", status: "waiting", label: "2 left", who: ["mara", "priya"], when: "6 Nov" },
  { name: "Supplier code", version: "v4", status: "approved", label: "Approved", who: ["ines", "jonas"], when: "5 Nov" },
  { name: "Gift card terms", version: "v5", status: "approved", label: "Approved", who: ["ines", "tomas"], when: "4 Nov" },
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
  const shown = FILTERS.find((item) => item.status === filter)?.label ?? "All"

  return (
    <LiveFrame className="bottom-0 rounded-b-none">
      <div className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-(--mkt-line) px-5 py-3">
        <FolderIcon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="[font-weight:500]">Policies</span>
        <div
          role="group"
          aria-label="Show documents by state"
          className="-mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 [scrollbar-width:none] @lg:mx-0 @lg:ms-auto @lg:w-auto @lg:px-0"
        >
          {FILTERS.map((item) => {
            const count = item.status
              ? FILES.filter((file) => file.status === item.status).length
              : FILES.length
            const pressed = item.status === filter
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={pressed}
                onClick={() => setFilter(item.status)}
                className={cn(
                  "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.875rem] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-1",
                  "motion-safe:transition-colors motion-safe:duration-200",
                  pressed
                    ? "bg-(--mkt-ink) text-(--mkt-paper)"
                    : "text-(--mkt-ink-soft) hover:bg-(--mkt-wash) hover:text-(--mkt-ink)"
                )}
              >
                {item.label}
                <span className={cn("tabular-nums", pressed ? "opacity-70" : "text-(--mkt-ink-faint)")}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {shown}: {matches.length} {matches.length === 1 ? "document" : "documents"}
      </p>
      {/* Documents outside the filter step back rather than leave, so the
          folder keeps its shape and the matches stand out in place. */}
      <ul aria-label={`${shown} documents`} className="m-0 list-none p-0">
        {FILES.map((file) => {
          const match = !filter || file.status === filter
          const open = file.name === "Returns policy, EU" && match
          return (
            <li
              key={file.name}
              aria-hidden={match ? undefined : true}
              className={cn(
                "border-b border-(--mkt-line) motion-safe:transition-[opacity,background-color] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                open && "bg-(--mkt-accent-wash)",
                !match && "opacity-25"
              )}
            >
              <div className="grid grid-cols-[1rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 px-3 @xs:grid-cols-[1rem_minmax(0,1fr)_auto] @xs:gap-3 @xs:px-5 py-3.5 @xl:grid-cols-[1rem_minmax(0,1fr)_7.5rem_4.5rem_5.5rem]">
                {file.status === "approved" ? (
                  <LockIcon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
                ) : (
                  <FileTextIcon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
                )}
                <span className="truncate">
                  <span className="[font-weight:500]">{file.name}</span>
                  <span className="ms-2 text-(--mkt-ink-soft) tabular-nums">{file.version}</span>
                </span>
                <SceneStatus status={file.status} label={file.label} className="col-start-2 text-[0.875rem] @xs:col-auto" />
                <span className="hidden -space-x-0.5 @xl:flex">
                  {file.who.map((member) => (
                    <SceneAvatar
                      key={member}
                      who={member}
                      className="size-7 text-[0.6875rem] outline-2 outline-(--mkt-frame)"
                    />
                  ))}
                </span>
                <SceneMeta className="hidden text-end text-[0.875rem] @xl:block">{file.when}</SceneMeta>
              </div>
              {open && (
                <div className="ps-12 pe-5 pb-5 max-@md:ps-5">
                  <p className="m-0 max-w-[30rem] text-(--mkt-ink-soft)">
                    Waiting for <span className="text-(--mkt-ink)">Priya Nair</span>, due Thursday
                    at 17:00. Version 3 stays published until then.
                  </p>
                  <span aria-hidden="true" className="mt-3 flex flex-wrap gap-2">
                    <SceneButton tone="solid" className="min-h-8.5 max-w-full px-2 text-[0.875rem] leading-5 whitespace-normal @xs:px-3">Send a reminder</SceneButton>
                  </span>
                </div>
              )}
            </li>
          )
        })}
      </ul>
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
    ? "Published this morning, the version all three read."
    : `${listNames(reading.map((review) => review.label))} ${reading.length > 1 ? "are" : "is"} reading. Publishes Friday.`

  return (
    <LiveFrame className="bottom-6 flex flex-col md:bottom-8">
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
                "relative cursor-pointer px-0 py-2.5 text-center text-[0.875rem] leading-5 @xs:text-start tabular-nums outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 @xs:px-2.5",
                "motion-safe:transition-colors motion-safe:duration-200",
                checked
                  ? "text-(--mkt-ink) [font-weight:500]"
                  : "text-(--mkt-ink-soft) hover:bg-(--mkt-frame-inset) hover:text-(--mkt-ink)"
              )}
            >
              {item.short}
              {checked && (
                <span aria-hidden="true" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-(--mkt-accent)" />
              )}
            </button>
          )
        })}
      </div>
      <div aria-hidden="true" className="relative flex flex-1 flex-col justify-center py-3">
        <span
          className="absolute inset-y-0 w-1/5 bg-(--mkt-frame-inset) motion-safe:transition-[inset-inline-start] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)"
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
                  "mx-1 flex h-9 min-w-0 items-center gap-2 rounded-(--mkt-radius-control) border px-2.5 text-[0.875rem] [font-weight:500] motion-safe:transition-colors motion-safe:duration-200",
                  tone === "done" && "border-transparent bg-[color-mix(in_oklch,var(--mkt-ink)_7%,var(--mkt-frame))] text-(--mkt-ink-soft)",
                  tone === "now" && "border-transparent bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
                  tone === "next" && "border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink)"
                )}
              >
                {/* A one-day bar is too short for its name in a narrow frame,
                    so there it carries the reviewer's initials instead. */}
                <SceneAvatar
                  who={review.who}
                  className={cn(
                    "size-6",
                    review.end > review.start ? "hidden @xs:inline-flex" : "@sm:hidden"
                  )}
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
        className="m-0 border-t border-(--mkt-line) px-4 py-3 text-(--mkt-ink-soft)"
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
    <LiveFrame className="bottom-6 flex flex-col p-6 md:bottom-8">
      <SceneMeta className="text-[0.875rem]">Sample data</SceneMeta>
      <div aria-live="polite" className="mt-1 flex items-baseline gap-2.5">
        <span className="text-[2.5rem] leading-[1.1] tracking-[-0.04em] tabular-nums [font-weight:500]">
          {month.days.toFixed(1)}
        </span>
        <SceneMeta className="text-[0.875rem]">
          {index === 0 ? "in April, before Recto" : `in ${month.long}, from ${first.days} in April`}
        </SceneMeta>
      </div>
      <div
        className="mt-4 grid min-h-18 flex-1 grid-cols-7 gap-2 border-b border-(--mkt-line-strong)"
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
                    : "bg-[color-mix(in_oklch,var(--mkt-ink)_14%,transparent)] group-hover/bar:bg-[color-mix(in_oklch,var(--mkt-ink)_24%,transparent)]"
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
              "text-center text-[0.8125rem] leading-5 tabular-nums",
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
    title: "Every document knows where it stands",
    description:
      "Draft, waiting, approved. The state is part of the document, so nobody has to ask which copy is current.",
    visual: <LibraryLive />,
  },
  {
    title: "Reviews that fit the week",
    description: "See who reads when, and what the publish date is waiting for.",
    visual: <ScheduleLive />,
  },
  {
    title: "A shorter wait, measured",
    description: "Median days from first draft to final approval, for any team.",
    visual: <AnalyticsLive />,
  },
]

/** One dominant panel and two or three smaller ones, read top to bottom. */
export function FeaturesAsymmetricGrid({
  title = "From first draft to the copy on file.",
  description = "Recto keeps the document, the discussion and the decision in one place, so the last version is easy to find and easy to trust.",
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
                "min-h-[40rem] sm:min-h-[36rem] lg:col-span-7 lg:min-h-[31rem]",
                rest.length === 2 && "lg:row-span-2",
                rest.length === 3 && "lg:col-span-12 lg:min-h-[34rem]"
              )}
            />
          )}
          {rest.map((feature) => (
            <FeaturePanel
              key={feature.title}
              feature={feature}
              className={cn(
                "min-h-[27rem]",
                rest.length === 3 ? "lg:col-span-4" : "lg:col-span-5"
              )}
            />
          ))}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function FeaturePanel({
  feature,
  className,
}: {
  feature: GridFeature
  className?: string
}) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash)",
        className
      )}
    >
      <div className={"p-6 md:p-8"}>
        <h3 data-slot="feature-title" className="mkt-title text-(--mkt-ink)">
          {feature.title}
        </h3>
        <p className="mkt-body mt-2 max-w-[27rem]">{feature.description}</p>
      </div>
      <div className="relative min-h-0 flex-1">{feature.visual}</div>
    </article>
  )
}

export type { FeaturesAsymmetricGridProps, GridFeature }
