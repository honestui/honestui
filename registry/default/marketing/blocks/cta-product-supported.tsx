"use client"

import * as React from "react"
import {
  Calendar,
  Check as CheckIcon,
  FileSpreadsheet as SheetIcon,
  FileText as FileTextIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { ProductStage, type StageGround } from "@/registry/default/marketing/foundation/product-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { StageBackdrop } from "@/registry/default/marketing/foundation/stage-backdrop"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { CAST, SceneAvatar, type CastMember } from "@/registry/default/marketing/scenes/parts"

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

/** A review planner. The schedule follows the document, reviewers and deadline. */
export function CtaProductSupported({
  title = "Ready for your first sign-off?",
  description = "Pick a document, reviewers and a deadline to try a review before you sign up.",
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
        <ProductStage
          backdrop={backdrop}
          className="px-3 pt-10 pb-3 sm:px-9 sm:pt-14 sm:pb-10 lg:px-16 lg:pb-16"
        >
          <div className="absolute inset-0 -z-1 bg-[linear-gradient(var(--mkt-frame-inset)_0%,color-mix(in_oklch,var(--mkt-frame-inset)_92%,transparent)_20%,transparent_65%)]" />
          <div className="mx-auto mb-9 flex max-w-[42rem] flex-col items-center text-center">
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            {description && (
              <p className="mkt-lead mt-4 max-w-[29rem] text-balance text-[color-mix(in_oklch,var(--mkt-ink-soft),var(--mkt-ink)_35%)]">
                {description}
              </p>
            )}
            {actions.length > 0 && <ActionGroup actions={actions} className="mt-6" align="center" />}
          </div>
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
  const askedOn = (index: number) => (together ? 0 : Math.floor((index * days) / Math.max(1, people.length)))

  const toggle = (who: CastMember) =>
    setPeople((current) =>
      current.includes(who)
        ? current.filter((member) => member !== who)
        : PEOPLE.filter((member) => member === who || current.includes(member))
    )

  const summary =
    people.length === 0
      ? "Name at least one person to ask."
      : people.length === 1
        ? `${names[0]} is asked today and has until ${DUE[due].phrase}.`
        : together
          ? `${people.length} people in ${days} days, so ${list(names)} are asked together.`
          : `${list(names)}, one at a time. Signed by ${DUE[due].phrase}.`

  const legend = "mb-2.5 p-0 text-sm leading-5 [font-weight:550]"

  return (
    <div className="mkt-glass mkt-settle mx-auto max-w-[56rem]">
      <div className="mkt-frame grid grid-cols-1 text-sm leading-5 md:grid-cols-[1.18fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6 p-4 sm:p-7">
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
                      "flex min-w-0 cursor-pointer items-center gap-2 sm:gap-3 rounded-(--mkt-radius-control) border border-solid px-2 sm:px-3 py-2 has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                      chosen
                        ? "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                        : "border-(--mkt-line) hover:bg-(--mkt-wash) active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_5%)]"
                    )}
                  >
                    <input
                      type="radio"
                      name={`${name}-doc`}
                      checked={chosen}
                      onChange={() => setDoc(index)}
                      className="sr-only"
                    />
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-(--mkt-frame)">
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-4.5",
                          item.kind === "sheet" ? "text-(--hui-success-11)" : "text-(--mkt-accent-ink)"
                        )}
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
                      className={cn("size-4.5 shrink-0 text-(--mkt-accent)", !chosen && "invisible")}
                      strokeWidth={2}
                    />
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className={legend}>Reviewers, in order</legend>
            <div className="flex flex-wrap gap-1.5">
              {PEOPLE.map((who) => {
                const on = people.includes(who)
                return (
                  <label
                    key={who}
                    className={cn(
                      "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-solid ps-1 pe-2 text-[0.8125rem] has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      on
                        ? "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                        : "border-(--mkt-line-strong) hover:bg-(--mkt-wash)"
                    )}
                  >
                    <input type="checkbox" checked={on} onChange={() => toggle(who)} className="sr-only" />
                    <SceneAvatar
                      aria-hidden="true"
                      who={who}
                      className={cn("size-6 text-[0.625rem]", !on && "opacity-50 grayscale")}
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
            <legend className={legend}>Approval deadline</legend>
            <div className="flex flex-wrap gap-1.5">
              {DUE.map((option, index) => (
                <label
                  key={option.label}
                  className={cn(
                    "inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-solid px-3 text-[0.8125rem] has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,border-color,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                    due === index
                      ? "border-(--mkt-ink) bg-(--mkt-ink) text-(--mkt-paper) [font-weight:500]"
                      : "border-(--mkt-line-strong) text-(--mkt-ink) hover:bg-(--mkt-wash)"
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

        {/* The route: who is asked, on which day, and when it is signed. */}
        <div className="flex min-w-0 flex-col border-t border-(--mkt-line) bg-(--mkt-frame-inset) md:border-t-0 md:border-s">
          <p className="m-0 flex h-14 items-center border-b border-(--mkt-line) px-5 text-[0.875rem] leading-5 text-(--mkt-ink-soft) sm:px-6">
            <Calendar className="me-2 size-4" strokeWidth={1.7} aria-hidden="true" />
            <span key={doc} className="mkt-swap min-w-0 truncate">
              {DOCUMENTS[doc].name} schedule
            </span>
          </p>

          <div className="flex flex-1 flex-col p-5 sm:p-6">
            <ol aria-hidden="true" className="m-0 mb-6 flex list-none flex-col p-0 min-h-44">
              {people.length === 0 ? (
                <li className="flex h-14 items-center gap-3.5 rounded-(--mkt-radius-control) border border-dashed border-(--mkt-line-strong) px-4 text-(--mkt-ink-soft)">
                  Select a reviewer to see the schedule.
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
                              Everyone reviews at the same time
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
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--hui-success-9) text-(--hui-color-foreground-success-emphasis)">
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
                          <span className="block [overflow-wrap:anywhere] [font-weight:500]">
                            {CAST[who].name}
                          </span>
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
                <span className="text-[0.875rem] text-(--mkt-ink-soft)">Review window</span>
                <span key={due} className="mkt-swap text-(--mkt-ink) tabular-nums">
                  <span className="text-[1.75rem] leading-8 tracking-[-0.03em] [font-weight:500]">{days}</span>
                  <span className="ms-1.5 text-[0.875rem] text-(--mkt-ink-soft)">working days</span>
                </span>
              </p>
              {/* Two lines reserved, so naming five people never moves the page. */}
              <p
                aria-live="polite"
                className="m-0 mt-2 min-h-10 text-sm leading-5 text-(--mkt-ink-soft) [text-wrap:pretty]"
              >
                {summary}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export type { CtaProductSupportedProps }
