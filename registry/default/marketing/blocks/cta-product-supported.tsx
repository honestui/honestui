"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  FileSpreadsheet as SheetIcon,
  FileText as FileTextIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  ProductStage,
  type StageGround,
} from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { StageBackdrop } from "@/registry/default/marketing/foundation/stage-backdrop"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"

interface CtaProductSupportedProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Replaces the working setup with your own picture of the product. */
  visual?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

const DOCUMENTS = [
  { name: "Refund policy", kind: "doc", meta: "Version 4 · edited today" },
  { name: "Price list 2027", kind: "sheet", meta: "Version 2 · edited Monday" },
  { name: "Launch post", kind: "doc", meta: "Version 7 · edited an hour ago" },
] as const

const PEOPLE: CastMember[] = ["ines", "tomas", "priya", "jonas", "mara"]

/** Working days from today, a Tuesday, to each choice. */
const DUE = [
  { label: "Thursday", phrase: "Thursday", days: 2 },
  { label: "Friday", phrase: "Friday", days: 3 },
  { label: "Next Tuesday", phrase: "next Tuesday", days: 5 },
] as const

const first = (who: CastMember) => CAST[who].name.split(" ")[0]

const list = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`

/**
 * The closing line runs across the top, with the actions beside its last
 * line. Under it, the setup it describes, wide and at the size of the app:
 * choose a document, name the people, pick a date, and the route on the right
 * shows who Recto asks, on which day.
 */
export function CtaProductSupported({
  title = "Set up your first approval in ten minutes.",
  description = "Choose a document, name the people, pick a date. Recto does the asking.",
  actions = DEFAULT_ACTIONS,
  backdrop = <StageBackdrop />,
  visual,
  id,
  className,
}: CtaProductSupportedProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-6 lg:grid-cols-12 lg:[align-items:last_baseline]">
          <MarketingHeading
            id={titleId}
            className="-ms-[0.04em] max-w-[15em] [text-wrap:balance] lg:col-span-8"
          >
            {title}
          </MarketingHeading>
          <div className="lg:col-span-4">
            {description && <p className="mkt-lead m-0 max-w-[26rem]">{description}</p>}
            <ActionGroup actions={actions} className="mt-7" />
          </div>
        </div>
        <ProductStage
          backdrop={backdrop}
          className="mt-(--mkt-head-gap) px-3 py-3 sm:px-10 sm:py-12 lg:px-16 lg:py-16"
        >
          {visual ?? <ApprovalSetup />}
        </ProductStage>
      </MarketingContainer>
    </MarketingSection>
  )
}

const WEEKDAYS = ["Today", "Wednesday", "Thursday", "Friday", "Monday", "Tuesday"]

/** A working "new approval" panel. Nothing is sent. */
function ApprovalSetup() {
  const name = React.useId()
  const [doc, setDoc] = React.useState(0)
  const [people, setPeople] = React.useState<CastMember[]>(["ines", "tomas", "priya"])
  const [due, setDue] = React.useState(1)

  const days = DUE[due].days
  // More people than days: Recto asks them all at once instead of in turn.
  const together = people.length > days
  const names = people.map(first)
  // In turn, each person gets an even share of the days before the deadline.
  const askedOn = (index: number) =>
    together ? 0 : Math.floor((index * days) / Math.max(1, people.length))

  const toggle = (who: CastMember) =>
    setPeople((current) =>
      current.includes(who)
        ? current.filter((member) => member !== who)
        : PEOPLE.filter((member) => member === who || current.includes(member)),
    )

  const summary =
    people.length === 0
      ? "Name at least one person to ask."
      : people.length === 1
        ? `${names[0]} is asked today and has until ${DUE[due].phrase}.`
        : together
          ? `${people.length} people in ${days} days, so ${list(names)} are asked together.`
          : `${list(names)}, one at a time. Signed by ${DUE[due].phrase}.`

  const legend = "mb-3 p-0 text-[0.875rem] leading-5 text-(--mkt-ink-soft)"

  return (
    <div className="mkt-frame mkt-settle mx-auto grid w-full grid-cols-1 max-w-[64rem] overflow-hidden text-[0.9375rem] leading-6 tracking-[-0.008em] md:grid-cols-[1.1fr_1fr]">
      <div className="min-w-0">
        <div className="flex h-14 items-center justify-between gap-3 border-b border-(--mkt-line) px-5 sm:px-6">
          <span className="[font-weight:500]">New approval</span>
        </div>

        <div className="flex flex-col gap-7 p-5 sm:p-6">
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={legend}>Document</legend>
            <div className="grid grid-cols-1 gap-1">
              {DOCUMENTS.map((item, index) => {
                const Icon = item.kind === "sheet" ? SheetIcon : FileTextIcon
                const chosen = doc === index
                return (
                  <label
                    key={item.name}
                    className={cn(
                      "flex min-w-0 cursor-pointer items-center gap-2 sm:gap-3.5 rounded-(--mkt-radius-control) border border-solid px-2 sm:px-3 py-2.5 has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                      chosen
                        ? "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                        : "border-transparent hover:bg-(--mkt-wash) active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_5%)]",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${name}-doc`}
                      checked={chosen}
                      onChange={() => setDoc(index)}
                      className="sr-only"
                    />
                    <span className="flex size-8 sm:size-10 shrink-0 items-center justify-center rounded-(--mkt-radius-control) border border-solid border-(--mkt-line-strong) bg-(--mkt-frame)">
                      <Icon
                        aria-hidden="true"
                        className="size-4.5 text-(--mkt-ink-soft)"
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block [overflow-wrap:anywhere] [font-weight:500]">{item.name}</span>
                      <span className="block [overflow-wrap:anywhere] text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                        {item.meta}
                      </span>
                    </span>
                    <CheckIcon
                      aria-hidden="true"
                      className={cn(
                        "size-4.5 shrink-0 text-(--mkt-accent)",
                        !chosen && "invisible",
                      )}
                      strokeWidth={2}
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={legend}>People, in the order they are asked</legend>
            <div className="flex flex-wrap gap-1.5">
              {PEOPLE.map((who) => {
                const on = people.includes(who)
                return (
                  <label
                    key={who}
                    className={cn(
                      "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-solid ps-1.5 pe-3.5 text-[0.875rem] has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      on
                        ? "border-(--mkt-ink) bg-(--mkt-frame)"
                        : "border-(--mkt-line-strong) hover:bg-(--mkt-wash)",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(who)}
                      className="sr-only"
                    />
                    <SceneAvatar
                      aria-hidden="true"
                      who={who}
                      className={cn("size-7 text-[0.625rem]", !on && "opacity-50 grayscale")}
                    />
                    <span className={cn(on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)")}>
                      {first(who)}
                      <span className="sr-only">, {CAST[who].team}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={legend}>Signed by</legend>
            <div className="flex flex-wrap gap-1.5">
              {DUE.map((option, index) => (
                <label
                  key={option.label}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center rounded-full border border-solid px-4 text-[0.875rem] has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                    due === index
                      ? "border-(--mkt-ink) bg-(--mkt-ink) text-(--mkt-paper) [font-weight:500]"
                      : "border-(--mkt-line-strong) text-(--mkt-ink) hover:bg-(--mkt-wash)",
                  )}
                >
                  <input
                    type="radio"
                    name={`${name}-due`}
                    checked={due === index}
                    onChange={() => setDue(index)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      {/* The route: who is asked, on which day, and when it is signed. */}
      <div className="flex min-w-0 flex-col border-t border-(--mkt-line) bg-(--mkt-frame-inset) md:border-t-0 md:border-s">
        <p className="m-0 flex h-14 items-center border-b border-(--mkt-line) px-5 text-[0.875rem] leading-5 text-(--mkt-ink-soft) sm:px-6">
          <span key={doc} className="mkt-swap min-w-0 truncate">
            <span className="text-(--mkt-ink) [font-weight:500]">{DOCUMENTS[doc].name}</span>, the
            route
          </span>
        </p>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <ol aria-hidden="true" className="m-0 mb-6 flex list-none flex-col p-0 max-md:min-h-[19rem]">
            {people.length === 0 ? (
              <li className="flex h-14 items-center gap-3.5 rounded-(--mkt-radius-control) border border-dashed border-(--mkt-line-strong) px-4 text-(--mkt-ink-soft)">
                Nobody yet
              </li>
            ) : (
              // Asked together, the group is one step; in turn, one step each.
              [...(together ? ["group" as const] : people), null].map((who, index) => {
                const day = askedOn(index)
                if (who === "group") {
                  return (
                    <li key="group" className="mkt-swap relative flex gap-3.5">
                      <span className="relative flex w-9 flex-col items-center">
                        <span className="flex size-9 items-center justify-center rounded-full bg-(--mkt-ink) text-[0.875rem] tabular-nums text-(--mkt-paper) [font-weight:500]">
                          {people.length}
                        </span>
                        <span className="my-1 w-px flex-1 bg-(--mkt-line-strong)" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-0.5 pb-4">
                        <span className="min-w-0">
                          <span className="block [font-weight:500]">{list(names)}</span>
                          <span className="block text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                            All at once: more people than days
                          </span>
                        </span>
                        <span className="max-w-full pt-0.5 text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
                          Asked today
                        </span>
                      </span>
                    </li>
                  )
                }
                if (who === null) {
                  return (
                    <li
                      key={`signed-${due}`}
                      className="mkt-swap flex gap-3.5"
                      style={{ animationDelay: `${index * 60}ms` }}
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)">
                        <CheckIcon className="size-4.5" strokeWidth={2} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-0.5">
                        <span className="min-w-0">
                          <span className="block [overflow-wrap:anywhere] [font-weight:500]">
                            Signed and published
                          </span>
                          <span className="block [overflow-wrap:anywhere] text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                            {DOCUMENTS[doc].meta.split(" · ")[0]}, locked
                          </span>
                        </span>
                        <span className="max-w-full pt-0.5 text-[0.875rem] leading-5 text-(--mkt-ink)">
                          {DUE[due].label}
                        </span>
                      </span>
                    </li>
                  )
                }
                return (
                  <li
                    key={who}
                    className="mkt-swap relative flex gap-3.5"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <span className="relative flex flex-col items-center">
                      <SceneAvatar who={who} className="size-9 text-[0.6875rem]" />
                      <span className="my-1 w-px flex-1 bg-(--mkt-line-strong)" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-3 gap-y-0.5 pb-2">
                      <span className="min-w-0">
                        <span className="block [overflow-wrap:anywhere] [font-weight:500]">{CAST[who].name}</span>
                        <span className="block [overflow-wrap:anywhere] text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                          {CAST[who].team}
                        </span>
                      </span>
                      <span className="max-w-full pt-0.5 text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
                        {day === 0 ? "Asked today" : `Asked ${WEEKDAYS[day]}`}
                      </span>
                    </span>
                  </li>
                )
              })
            )}
          </ol>

          <div className="mt-auto border-t border-(--mkt-line) pt-5">
            <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="text-[0.875rem] text-(--mkt-ink-soft)">Time to sign</span>
              <span key={due} className="mkt-swap text-(--mkt-ink) tabular-nums">
                <span className="text-[1.75rem] leading-8 tracking-[-0.03em] [font-weight:500]">
                  {days}
                </span>
                <span className="ms-1.5 text-[0.875rem] text-(--mkt-ink-soft)">working days</span>
              </span>
            </p>
            {/* Two lines reserved, so naming five people never moves the page. */}
            <p
              aria-live="polite"
              className="m-0 mt-2 min-h-10 text-[0.875rem] leading-5 text-(--mkt-ink-soft) [text-wrap:pretty]"
            >
              {summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export type { CtaProductSupportedProps }
