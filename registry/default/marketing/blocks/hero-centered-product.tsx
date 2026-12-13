"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  Undo2 as UndoIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  ProductFrame,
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
  SceneMeta,
  SceneStatus,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"

interface HeroCenteredProductProps {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Your interface, or a picture of it. Sits inside the product frame. */
  preview?: React.ReactNode
  /** Describes the preview for people who cannot see it. */
  previewLabel?: string
  /** An anchor for links within the page. */
  id?: string
  className?: string
}


/**
 * The cast's avatar, for live text. Its initials are read by people, not just
 * drawn, so the tint is lighter and the letters darker than in a picture.
 */
function LiveAvatar({ who, className }: { who: CastMember; className?: string }) {
  const tone = CAST_TONE[who]
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[0.625rem] tracking-[0.01em] [font-weight:600]",
        className
      )}
      style={{
        background: `color-mix(in oklch, var(--hui-viz-${tone}-6) 55%, var(--mkt-frame))`,
        color: `color-mix(in oklch, var(--hui-viz-${tone}-11) 62%, var(--mkt-ink))`,
      }}
    >
      {CAST[who].initials}
    </span>
  )
}

const CAST_TONE: Record<CastMember, string> = {
  ines: "sky",
  tomas: "gold",
  priya: "mint",
  jonas: "pink",
  mara: "iris",
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "See how it works", href: "#product" },
]

const SECTIONS = [
  { label: "Purpose", open: 0 },
  { label: "Return window", open: 2, current: true },
  { label: "Condition of goods", open: 0 },
  { label: "Refund method", open: 1 },
  { label: "Exceptions", open: 0 },
  { label: "Contact", open: 0 },
]

const OTHERS: CastMember[] = ["ines", "tomas"]
const YOU: CastMember = "priya"

const ease = "motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"

function Comment({
  who,
  when,
  children,
}: {
  who: CastMember
  when: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <LiveAvatar who={who} className="mt-px" />
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="[font-weight:500]">{CAST[who].name.split(" ")[0]}</span>
          <SceneMeta className="text-[0.8125rem] tabular-nums">{when}</SceneMeta>
        </div>
        <p className="m-0 text-(--mkt-ink-soft)">{children}</p>
      </div>
    </div>
  )
}

/** A tracked change. Once the version is approved, it settles into the text. */
function LiveChange({ from, to, settled }: { from: string; to: string; settled: boolean }) {
  return (
    <>
      <del
        aria-hidden={settled || undefined}
        className={cn(
          "inline-block overflow-hidden whitespace-nowrap align-bottom text-(--mkt-ink-soft) line-through decoration-1",
          "motion-safe:transition-[max-width,opacity,margin]",
          ease,
          settled ? "me-0 max-w-0 opacity-0" : "me-[0.28em] max-w-[8em] opacity-100"
        )}
      >
        {from}
      </del>
      <ins
        className={cn(
          "rounded-(--hui-radius-1) whitespace-nowrap no-underline motion-safe:transition-[background-color,color,text-decoration-color,padding]",
          ease,
          settled
            ? "bg-transparent px-0 text-(--mkt-ink) [text-decoration:none]"
            : "bg-(--mkt-accent-wash) px-0.5 text-(--mkt-accent-ink) underline decoration-1 underline-offset-[3px]"
        )}
      >
        {to}
      </ins>
    </>
  )
}

/**
 * The policy under review, live. The visitor reviews as the last approver:
 * approving settles the tracked changes, closes the comments and publishes.
 */
function LiveDocumentReview() {
  const [approved, setApproved] = React.useState(false)
  const count = approved ? 3 : 2
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  const toggle = () => {
    setApproved((value) => !value)
    // The button keeps focus across the label change.
    buttonRef.current?.focus()
  }

  return (
    <div className="flex h-full flex-col text-[0.875rem] leading-[1.375rem] tracking-[-0.006em] text-(--mkt-ink)">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-(--mkt-line) ps-3 pe-2.5 @sm:gap-3 @sm:ps-5">
        <FileTextIcon aria-hidden="true" className="size-4 shrink-0 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="truncate text-[0.9375rem] [font-weight:500]">Returns policy, EU</span>
        <span className="hidden text-[0.875rem] text-(--mkt-ink-soft) tabular-nums @md:inline">
          Version 4
        </span>
        {approved && (
          <SceneStatus status="approved" label="Live" className="mkt-swap hidden @md:inline-flex" />
        )}
        <span className="ms-auto flex items-center gap-3">
          <button
            ref={buttonRef}
            type="button"
            onClick={toggle}
            aria-label={approved ? "Undo approval" : `Approve as ${CAST[YOU].name.split(" ")[0]}`}
            className={cn(
              "inline-flex h-9 cursor-pointer @md:min-w-[10.5rem] items-center justify-center gap-1.5 rounded-(--mkt-radius-control) border border-solid px-2.5 @sm:px-3.5 text-[0.875rem] leading-none whitespace-nowrap [font-weight:500] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2",
              "motion-safe:transition-[background-color,color,border-color,transform] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) active:motion-safe:scale-[0.98]",
              approved
                ? "border-(--mkt-line-strong) bg-transparent text-(--mkt-ink) hover:bg-(--mkt-wash)"
                : "border-transparent bg-(--mkt-ink) text-(--mkt-paper) hover:bg-[color-mix(in_oklch,var(--mkt-ink),var(--mkt-paper)_14%)]"
            )}
          >
            {approved ? (
              <>
                <UndoIcon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
                <span>
                  Undo<span className="hidden @md:inline"> approval</span>
                </span>
              </>
            ) : (
              <>
                <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={2} />
                <span>
                  Approve<span className="hidden @md:inline"> as {CAST[YOU].name.split(" ")[0]}</span>
                </span>
              </>
            )}
          </button>
        </span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 @2xl:grid-cols-[minmax(0,1fr)_19rem] @5xl:grid-cols-[13.5rem_minmax(0,1fr)_21rem]">
        <div className="hidden border-e border-(--mkt-line) bg-(--mkt-frame-inset) px-3 py-4 @5xl:block">
          {SECTIONS.map((section) => (
            <div
              key={section.label}
              className={cn(
                "flex items-center justify-between px-2.5 py-2",
                section.current
                  ? "rounded-(--mkt-radius-control) bg-(--mkt-line) [font-weight:500]"
                  : "text-(--mkt-ink-soft)"
              )}
            >
              {section.label}
              {section.open > 0 &&
                (approved ? (
                  <CheckIcon
                    aria-label="Resolved"
                    className="mkt-swap size-3.5 text-(--mkt-ink-soft)"
                    strokeWidth={1.75}
                  />
                ) : (
                  <span className="text-[0.8125rem] text-(--mkt-ink-soft) tabular-nums [font-weight:400]">
                    {section.open}
                  </span>
                ))}
            </div>
          ))}
        </div>

        <div className="min-w-0 px-4 py-5 @sm:px-6 @sm:py-7 @2xl:px-12 @2xl:py-11 @5xl:px-16">
          <div className="mx-auto max-w-[37rem]">
            <p className="m-0 text-[1.375rem] leading-7 @sm:text-[1.75rem] @sm:leading-9 tracking-[-0.028em] [font-weight:500]">
              Return window
            </p>
            <div className="mt-5 flex flex-col gap-4 text-[0.9375rem] leading-[1.6] @sm:text-[1.0625rem] @sm:leading-[1.7] text-(--mkt-ink)">
              <p className="m-0">
                Customers can return unworn items within{" "}
                <LiveChange from="30" to="45" settled={approved} /> days of delivery. Orders placed
                between 15 November and 24 December can be returned until{" "}
                <mark
                  className={cn(
                    "rounded-(--hui-radius-1) whitespace-nowrap text-(--mkt-ink) motion-safe:transition-[background-color,padding]",
                    ease,
                    approved
                      ? "bg-transparent px-0"
                      : "px-0.5 bg-[color-mix(in_oklch,var(--hui-attention-9)_28%,transparent)]"
                  )}
                >
                  31 January
                </mark>
                .
              </p>
              <p className="m-0">
                The window starts on the day the last parcel in an order arrives. If a parcel is
                left with a neighbor, it starts the next working day.
              </p>
              <p className="m-0 hidden @2xl:block">
                Refunds are paid to the original payment method within{" "}
                <LiveChange from="14 days" to="5 working days" settled={approved} /> of the item
                reaching our warehouse in Rotterdam.
              </p>
            </div>
            <p className="m-0 mt-12 hidden text-[1.375rem] leading-7 @sm:text-[1.75rem] @sm:leading-9 tracking-[-0.028em] [font-weight:500] @2xl:block">
              Condition of goods
            </p>
            <p className="m-0 mt-5 hidden text-[0.9375rem] leading-[1.6] @sm:text-[1.0625rem] @sm:leading-[1.7] @2xl:block">
              Items should be unworn, with labels attached. We accept opened packaging. Glazed ware
              can be returned once, unless it arrived chipped.
            </p>
            <p className="m-0 mt-12 hidden text-[1.375rem] leading-7 @sm:text-[1.75rem] @sm:leading-9 tracking-[-0.028em] [font-weight:500] @2xl:block">
              Refund method
            </p>
            <p className="m-0 mt-5 hidden text-[0.9375rem] leading-[1.6] @sm:text-[1.0625rem] @sm:leading-[1.7] @2xl:block">
              We refund the way you paid. Gift cards come back as store credit, valid for two years
              from the day of the return.
            </p>
          </div>
        </div>

        <div className="flex flex-col border-t border-(--mkt-line) bg-(--mkt-frame-inset) @2xl:border-s @2xl:border-t-0">
          <div className="border-b border-(--mkt-line) px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="[font-weight:500]">Approvals</span>
              <SceneMeta key={count} className="mkt-swap text-[0.8125rem] tabular-nums">
                {count} of 3
              </SceneMeta>
            </div>
            <div className="mt-3 -mx-2.5 flex flex-col gap-0.5">
              {[...OTHERS, YOU].map((who) => {
                const you = who === YOU
                const done = !you || approved
                return (
                  <div
                    key={who}
                    className={cn(
                      "flex items-center gap-3 rounded-(--mkt-radius-control) px-2.5 py-2 motion-safe:transition-colors",
                      ease,
                      you && (approved ? "bg-(--mkt-accent-wash)" : "bg-(--mkt-line)")
                    )}
                  >
                    <LiveAvatar who={who} />
                    <span className="min-w-0 truncate">
                      {you ? "You" : CAST[who].name}
                      <span className="text-(--mkt-ink-soft)"> · {CAST[who].team}</span>
                    </span>
                    <SceneStatus
                      key={String(done)}
                      status={done ? "approved" : "waiting"}
                      label={done ? (you ? "Just now" : "Approved") : "Your turn"}
                      className={cn("ms-auto text-[0.8125rem]", you && "mkt-swap")}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          <div className="hidden px-5 py-5 @2xl:block">
            <div className="flex items-center justify-between">
              <span className="[font-weight:500]">Comments</span>
              <SceneMeta key={String(approved)} className="mkt-swap text-[0.8125rem] tabular-nums">
                {approved ? "All resolved" : "3 open"}
              </SceneMeta>
            </div>
            <div className="mt-4 flex flex-col gap-5">
              {approved && (
                <div className="mkt-swap flex gap-3">
                  <span className="mt-px flex size-7 shrink-0 items-center justify-center rounded-full bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)">
                    <GlobeIcon aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <span className="[font-weight:500]">Version 4 is live</span>
                    <p className="m-0 text-(--mkt-ink-soft)">
                      Published to help.harrow.com/returns. Jonas, Ines and Tomás were told.
                    </p>
                  </div>
                </div>
              )}
              <Comment who="ines" when="8:15">
                Legal is fine with 45 days. Approved from email.
              </Comment>
              <Comment who="tomas" when="9:42">
                45 days matches the winter policy. Costs us about £18k a quarter. Fine by me.
              </Comment>
              {!approved && (
                <Comment who="priya" when="10:05">
                  Can we name the cutoff time on 31 January? We get asked every year.
                </Comment>
              )}
            </div>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {approved ? "You approved version 4. The changes are accepted and it is published." : ""}
      </p>
    </div>
  )
}

/**
 * One promise on the center line, and the working document under it at
 * reading scale, taller than the stage that crops it. The product works:
 * approve as the last reviewer and the document settles.
 */
export function HeroCenteredProduct({
  eyebrow,
  title = "Get to the version everyone signed off.",
  description = "Recto puts comments, changes and approvals in one place, so a document moves from draft to done without the email thread.",
  actions = DEFAULT_ACTIONS,
  backdrop = <StageBackdrop />,
  preview,
  previewLabel = "A returns policy in Recto. Two edits are tracked in the text. Legal and Finance have approved, and you review as Support.",
  id,
  className,
}: HeroCenteredProductProps) {
  const titleId = React.useId()
  // Taller than the stage shows: the stage crops it, so the document reads as one that goes on.
  const frameClass = "mx-auto h-[36rem] rounded-b-none sm:h-[40rem] lg:h-[48rem]"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 4vw, 5.75rem)" }}
    >
      <MarketingContainer>
        <div className="mx-auto flex max-w-[60rem] flex-col items-center text-center">
          {eyebrow && <p className="mkt-enter mkt-meta mb-6 [font-weight:500]">{eyebrow}</p>}
          <MarketingHeading
            as="h1"
            size="hero"
            id={titleId}
            className="mkt-enter max-w-[11em]"
          >
            {title}
          </MarketingHeading>
          {description && (
            <p
              className="mkt-enter mkt-lead mt-7 max-w-[40rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <ActionGroup
              actions={actions}
              align="center"
              className="mkt-enter mt-9"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
          )}
        </div>
      </MarketingContainer>

      <MarketingContainer
        size="wide"
        className="mkt-enter mt-[clamp(2.75rem,2rem+2.4vw,4.25rem)]"
        style={{ "--mkt-step": 3 } as React.CSSProperties}
      >
        <ProductStage
          backdrop={backdrop}
          priority
          className="h-[30rem] px-3.5 pt-3.5 sm:h-[36rem] sm:px-8 sm:pt-8 lg:h-[44rem] lg:px-14 lg:pt-14"
        >
          {preview ? (
            <ProductFrame label={previewLabel} className={frameClass}>
              {preview}
            </ProductFrame>
          ) : (
            <div
              role="group"
              aria-label={previewLabel}
              className={cn("mkt-frame @container text-left", frameClass)}
            >
              <LiveDocumentReview />
            </div>
          )}
        </ProductStage>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroCenteredProductProps }
