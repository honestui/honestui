"use client"

import * as React from "react"
import {
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  Undo2 as UndoIcon,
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
  SceneMeta,
  SceneStatus,
  type CastMember,
  type Status,
} from "@/registry/default/marketing/scenes/parts"

interface HeroSplitProductProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** One or two short facts under the actions. */
  facts?: string[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Replaces the default product scene. Positioned inside the stage. */
  visual?: React.ReactNode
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
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] tracking-[0.01em] [font-weight:600]",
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
  { label: "Book a demo", href: "#demo" },
]

const OTHERS: { who: CastMember }[] = [{ who: "ines" }, { who: "tomas" }]

const YOU: CastMember = "priya"
const AUTHOR: CastMember = "jonas"
const DEFAULT_NOTE = "Can we name the cutoff time on 31 January? We get asked every year."

type Decision = "waiting" | "writing" | "approved" | "changes"

/**
 * The approval panel, live. The visitor is the last reviewer: approving
 * publishes the version, asking for changes sends it back with a note.
 */
function LiveApproval({
  decision,
  setDecision,
  className,
}: {
  decision: Decision
  setDecision: (next: Decision) => void
  className?: string
}) {
  const noteId = React.useId()
  const [note, setNote] = React.useState(DEFAULT_NOTE)
  const noteRef = React.useRef<HTMLTextAreaElement>(null)
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const approveRef = React.useRef<HTMLButtonElement>(null)
  const focusNext = React.useRef<"note" | "undo" | "approve" | null>(null)

  React.useEffect(() => {
    const target = focusNext.current
    focusNext.current = null
    if (target === "note") noteRef.current?.focus()
    if (target === "undo") undoRef.current?.focus()
    if (target === "approve") approveRef.current?.focus()
  }, [decision])

  const go = (next: Decision, focus: typeof focusNext.current) => {
    focusNext.current = focus
    setDecision(next)
  }

  const approved = decision === "approved"
  const count = approved ? 3 : 2
  const yourStatus: Status = approved ? "approved" : decision === "changes" ? "changes" : "waiting"

  const summary =
    decision === "approved"
      ? "Everyone has approved. Version 4 is live."
      : decision === "changes"
        ? `Sent back to ${CAST[AUTHOR].name.split(" ")[0]} with your note. Nothing is published.`
        : "Two changes since version 3: a longer return window and faster refunds."

  // Every state is drawn in one cell, so the panel never changes height.
  const footer = (state: Decision[], content: React.ReactNode) => {
    const shown = state.includes(decision)
    return (
      <div
        className={cn(
          "[grid-area:1/1]",
          shown ? "motion-safe:animate-[hero-split-in_320ms_var(--mkt-ease)_both]" : "invisible"
        )}
        aria-hidden={shown ? undefined : true}
        inert={!shown}
      >
        {content}
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label="Approval for Returns policy, EU. You are reviewing as Priya Nair."
      className={cn(
        "mkt-frame @container text-left text-[0.875rem] leading-[1.375rem] tracking-[-0.006em] text-(--mkt-ink)",
        className
      )}
    >
      <div className="px-5 pt-4.5 pb-4 @sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <span className="[font-weight:500]">Approval</span>
          <SceneMeta key={count} className="mkt-swap text-[0.8125rem] tabular-nums">
            {count} of 3 approved
          </SceneMeta>
        </div>
        <p key={summary} className="mkt-swap m-0 mt-1 min-h-11 text-(--mkt-ink-soft)">
          {summary}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-1" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={cn(
                "h-1 rounded-full motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                index < count
                  ? "bg-(--mkt-accent)"
                  : decision === "changes"
                    ? "bg-(--mkt-ink-faint)"
                    : "bg-(--mkt-line-strong)"
              )}
            />
          ))}
        </div>
      </div>

      <ul className="m-0 list-none border-t border-(--mkt-line) p-0">
        {OTHERS.map((row) => (
          <ApproverRow key={row.who} who={row.who} status="approved" />
        ))}
        <ApproverRow
          who={YOU}
          you
          status={yourStatus}
          className={cn(
            "motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
            decision === "waiting" || decision === "writing"
              ? "bg-(--mkt-frame-inset)"
              : approved
                ? "bg-(--mkt-accent-wash)"
                : "bg-(--mkt-wash)"
          )}
        />
      </ul>

      <div className="grid grid-cols-[minmax(0,1fr)] border-t border-(--mkt-line) px-5 py-4 @sm:px-6">
        {footer(
          ["waiting"],
          <div className="flex h-full flex-col justify-end gap-3">
            <p className="m-0 text-(--mkt-ink-soft)">
              You are the last reviewer. When you approve, it publishes.
            </p>
            <div className="flex items-center gap-2">
            <PanelButton ref={approveRef} tone="solid" className="flex-1" onClick={() => go("approved", "undo")}>
              Approve
            </PanelButton>
            <PanelButton className="flex-1" onClick={() => go("writing", "note")}>
              Ask for changes
            </PanelButton>
            </div>
          </div>
        )}
        {footer(
          ["writing"],
          <form
            className="flex h-full flex-col gap-2.5"
            onSubmit={(event) => {
              event.preventDefault()
              if (note.trim()) go("changes", "undo")
            }}
          >
            <label className="sr-only" htmlFor={noteId}>
              Your note to {CAST[AUTHOR].name}
            </label>
            <textarea
              id={noteId}
              ref={noteRef}
              value={note}
              onChange={(event) => setNote(event.currentTarget.value)}
              rows={2}
              className="min-h-0 w-full flex-1 resize-none rounded-(--mkt-radius-control) border border-solid border-(--mkt-line-strong) bg-(--mkt-frame-inset) px-3 py-2 text-[0.875rem] leading-[1.375rem] text-(--mkt-ink) outline-none motion-safe:transition-[border-color] motion-safe:duration-150 focus-visible:border-(--mkt-accent)"
            />
            <div className="flex items-center gap-2">
              <PanelButton type="submit" tone="solid" className="flex-1" disabled={!note.trim()}>
                Send to {CAST[AUTHOR].name.split(" ")[0]}
              </PanelButton>
              <PanelButton className="flex-1" onClick={() => go("waiting", "approve")}>
                Cancel
              </PanelButton>
            </div>
          </form>
        )}
        {footer(
          ["approved"],
          <div className="flex h-full flex-col justify-end gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)">
                <GlobeIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </span>
              <span className="min-w-0">
                <span className="block [overflow-wrap:anywhere] [font-weight:500]">Published to help.harrow.com/returns</span>
                <span className="block text-(--mkt-ink-soft)">
                  Ines, Tomás and Jonas were told
                </span>
              </span>
            </div>
            <PanelButton ref={undoRef} onClick={() => go("waiting", "approve")}>
              <UndoIcon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
              Undo approval
            </PanelButton>
          </div>
        )}
        {footer(
          ["changes"],
          <div className="flex h-full flex-col justify-end gap-3">
            <div className="flex items-start gap-3">
              <LiveAvatar who={AUTHOR} className="mt-0.5 size-8" />
              <span className="min-w-0">
                <span className="block [font-weight:500]">
                  Back with {CAST[AUTHOR].name.split(" ")[0]} for version 5
                </span>
                <span className="line-clamp-1 text-(--mkt-ink-soft)">“{note.trim()}”</span>
              </span>
            </div>
            <PanelButton ref={decision === "changes" ? undoRef : undefined} onClick={() => go("waiting", "approve")}>
              <UndoIcon aria-hidden="true" className="size-3.5" strokeWidth={1.5} />
              Take it back
            </PanelButton>
          </div>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {decision === "approved"
          ? "You approved version 4. It is published."
          : decision === "changes"
            ? `Changes asked. Version 4 went back to ${CAST[AUTHOR].name}.`
            : ""}
      </p>
      <style>{`@keyframes hero-split-in { from { opacity: 0; transform: translateY(4px); } }`}</style>
    </div>
  )
}

function ApproverRow({
  who,
  status,
  you = false,
  className,
}: {
  who: CastMember
  status: Status
  you?: boolean
  className?: string
}) {
  return (
    <li
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1 border-b border-(--mkt-line) px-4 py-2 last:border-b-0 @xs:flex @xs:h-12 @xs:gap-3 @xs:px-5 @sm:px-6",
        className
      )}
    >
      <LiveAvatar who={who} className="size-7" />
      <span className="min-w-0 truncate">
        <span className="[font-weight:500]">{you ? "You" : CAST[who].name}</span>
        <span className="text-(--mkt-ink-soft)"> · {CAST[who].team}</span>
      </span>
      <span className="col-start-2 flex shrink-0 items-center @xs:ms-auto">
        <SceneStatus key={status} status={status} className={cn("text-[0.8125rem]", you && "mkt-swap")} />
      </span>
    </li>
  )
}

function PanelButton({
  tone = "outline",
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { tone?: "solid" | "outline" }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-9 min-w-0 py-1 cursor-pointer items-center justify-center gap-1.5 rounded-(--mkt-radius-control) border border-solid px-3.5 text-[0.875rem] leading-5 whitespace-normal [font-weight:500] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-50",
        "motion-safe:transition-[background-color,border-color,transform] motion-safe:duration-150 motion-safe:ease-(--mkt-ease) active:motion-safe:scale-[0.98]",
        tone === "solid" &&
          "border-transparent bg-(--mkt-ink) text-(--mkt-paper) hover:bg-[color-mix(in_oklch,var(--mkt-ink),var(--mkt-paper)_14%)]",
        tone === "outline" &&
          "border-(--mkt-line-strong) bg-transparent text-(--mkt-ink) hover:bg-(--mkt-wash)",
        className
      )}
      {...props}
    />
  )
}

const ease = "motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"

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
          "rounded-(--hui-radius-1) whitespace-nowrap no-underline motion-safe:transition-[background-color,color,padding]",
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
 * The page the approval is about. Its tracked changes settle when the version
 * is approved, and its status follows the decision.
 */
function DocumentExcerpt({ decision, className }: { decision: Decision; className?: string }) {
  const approved = decision === "approved"
  const status =
    decision === "approved" ? "Live" : decision === "changes" ? "Back with Jonas" : "In review"
  return (
    <div
      aria-hidden="true"
      className={cn(
        "mkt-frame @container overflow-hidden text-left text-[0.875rem] leading-[1.375rem] tracking-[-0.006em] text-(--mkt-ink)",
        className
      )}
    >
      <div className="flex h-13 items-center gap-2.5 border-b border-(--mkt-line) px-5">
        <FileTextIcon className="size-4 shrink-0 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="truncate [font-weight:500]">Returns policy, EU</span>
        <SceneMeta className="shrink-0 text-[0.8125rem]">Version 4</SceneMeta>
        <SceneStatus
          key={status}
          status={approved ? "approved" : decision === "changes" ? "changes" : "waiting"}
          label={status}
          className="mkt-swap ms-auto text-[0.8125rem]"
        />
      </div>
      <div className="px-6 pt-6 pb-10 @md:px-9 @md:pt-7">
        <p className="m-0 text-[1.5rem] leading-8 tracking-[-0.026em] [font-weight:500]">
          Return window
        </p>
        <div className="mt-4 flex flex-col gap-3.5 text-[1rem] leading-[1.7]">
          <p className="m-0">
            Customers can return unworn items within{" "}
            <LiveChange from="30" to="45" settled={approved} /> days of delivery. The window starts
            on the day the last parcel arrives.
          </p>
          <p className="m-0">
            Refunds are paid within{" "}
            <LiveChange from="14 days" to="5 working days" settled={approved} /> of the item
            reaching our warehouse in Rotterdam.
          </p>
          <p className="m-0 text-(--mkt-ink-soft)">
            Sale items follow the same window. Gift cards and made-to-order pieces cannot be
            returned.
          </p>
        </div>
        <p className="m-0 mt-9 text-[1.5rem] leading-8 tracking-[-0.026em] [font-weight:500]">
          Condition of goods
        </p>
        {/* The page carries on under the approval, so the stage crops a document, not a blank. */}
        <div className="mt-4 flex flex-col gap-3.5 text-[1rem] leading-[1.7]">
          <p className="m-0">
            Items should be unworn, with labels attached. We accept opened packaging. Glazed ware
            can be returned once, unless it arrived chipped.
          </p>
          <p className="m-0">
            Anything returned used or damaged is sent back at the customer’s cost, with a note
            from the warehouse.
          </p>
        </div>
        <p className="m-0 mt-9 text-[1.5rem] leading-8 tracking-[-0.026em] [font-weight:500]">
          Refund method
        </p>
        <p className="m-0 mt-4 text-[1rem] leading-[1.7]">
          Refunds go back to the original payment method. Store credit is offered, never assumed.
        </p>
      </div>
    </div>
  )
}

/** The page under review, cropped by the stage, with the approval docked over its corner. */
function LiveScene() {
  const [decision, setDecision] = React.useState<Decision>("waiting")
  return (
    <>
      <DocumentExcerpt
        decision={decision}
        className="mkt-settle h-[16rem] w-full sm:h-[22rem] lg:absolute lg:start-12 lg:top-10 lg:-bottom-8 lg:h-auto lg:w-[31rem]"
      />
      <div className="mkt-settle relative -mt-8 ms-auto w-[calc(100%-1.5rem)] max-w-[26rem] sm:-mt-36 lg:absolute lg:end-(--split-bleed) lg:bottom-10 lg:mt-0 lg:w-[26rem]">
        <LiveApproval decision={decision} setDecision={setDecision} />
      </div>
    </>
  )
}

/**
 * Five columns of message on the content edge, and a stage that runs off the
 * page's other edge. On it, the page under review and the approval docked
 * over its corner. The panel works: approve as the last reviewer and the
 * page's changes settle and it publishes, or ask for changes and it goes back.
 */
export function HeroSplitProduct({
  title = "Approvals that don’t need chasing.",
  description = "Ask once. Recto keeps the version still, shows who has answered, and publishes when the last person says yes.",
  actions = DEFAULT_ACTIONS,
  facts = [],
  backdrop = <StageBackdrop />,
  visual,
  id,
  className,
}: HeroSplitProductProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn("overflow-x-clip", className)}
      style={{ paddingTop: "clamp(2rem, 1.4rem + 1.6vw, 3rem)" }}
    >
      <MarketingContainer className="[--split-bleed:max(var(--mkt-gutter),calc((100vw-var(--mkt-width))/2))]">
        <div className="grid gap-x-(--mkt-column-gap) gap-y-11 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col pt-6 lg:col-span-5 lg:pt-0 lg:pb-8">
            <MarketingHeading
              as="h1"
              size="product"
              id={titleId}
              className="mkt-enter -ms-[0.04em] max-w-[9.5em]"
            >
              {title}
            </MarketingHeading>
            <p
              className="mkt-enter mkt-lead mt-7 max-w-[28rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
            <ActionGroup
              actions={actions}
              className="mkt-enter mt-9"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
            {facts.length > 0 && (
              <ul className="mkt-meta m-0 mt-5 flex list-none flex-wrap gap-x-6 gap-y-1 p-0">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            )}
          </div>

          <ProductStage
            backdrop={backdrop}
            priority
            className={cn(
              "-mx-(--mkt-gutter) rounded-none px-5 pt-5 pb-6 sm:mx-0 sm:rounded-(--mkt-radius-panel) sm:px-10 sm:pt-10 sm:pb-10",
              "lg:col-span-7 lg:-me-(--split-bleed) lg:h-[min(48rem,calc(100svh-5rem))] lg:min-h-[42rem] lg:rounded-e-none lg:p-0"
            )}
          >
            {visual ?? <LiveScene />}
          </ProductStage>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroSplitProductProps }
