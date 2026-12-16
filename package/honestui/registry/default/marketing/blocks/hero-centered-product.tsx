"use client"

import * as React from "react"
import { Check, ChevronDown, Eye, EyeOff, FileText, Globe, MessageSquare, Undo2 } from "honestui/icons"

import { cn } from "@/lib/utils"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
import { Button } from "@/registry/default/ui/button"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  ProductFrame,
  ProductStage,
  type StageGround,
} from "@/registry/default/marketing/foundation/product-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { StageBackdrop } from "@/registry/default/marketing/foundation/stage-backdrop"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { CAST, SceneAvatar, SceneAvatars, SceneStatus } from "@/registry/default/marketing/scenes/parts"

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

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "See how it works", href: "#product" },
]

const SECTIONS = [
  {
    label: "Eligibility",
    copy: "You can return an order placed on our EU store, including items bought on sale. Have your order number and the email you used at checkout ready.",
    note: "For purchases from a stockist, contact the shop directly.",
  },
  {
    label: "Return window",
    copy: "You can return unworn items within ",
    edit: ["30 days", "45 days"],
    after:
      " of delivery. For orders sent in separate parcels, the window starts when your last parcel arrives.",
    note: "Holiday orders placed from 15 November through 24 December can be returned until ",
    highlight: "31 January at 17:00 CET",
    comment: "The cutoff now includes the time zone. Ready to publish.",
  },
  {
    label: "Condition of goods",
    copy: "Please keep the original labels attached. Opened packaging is fine. Pack fragile pieces in their original inserts or use a box with protective padding.",
    note: "If an item arrived damaged, include a photo with your return request.",
  },
  {
    label: "Refund method",
    copy: "We issue your refund within ",
    edit: ["14 days", "5 working days"],
    after: " of receiving your return in Rotterdam. The funds go back to the card or account you used to pay.",
    note: "Gift card purchases are refunded as store credit.",
    comment: "Finance confirmed the new five-day turnaround.",
  },
  {
    label: "Exchanges",
    copy: "To exchange an item, return the original and place a new order. Our team can hold a replacement for two working days while your parcel is in transit.",
    note: "Contact us before posting your return so we can check availability.",
  },
  {
    label: "Contact",
    copy: "Email the support team at help@harrow.example with your order number, the items you want to return and the reason for your return.",
    note: "We reply Monday through Friday, usually within one working day.",
  },
]

const REVIEWERS = ["ines", "tomas", "priya"] as const

function ReviewPanel({ approved, section }: { approved: boolean; section: number }) {
  const comment = SECTIONS[section].comment
  const author = section === 3 ? "tomas" : "ines"

  return (
    <div className="border-t border-(--mkt-line) bg-(--mkt-frame-inset) p-5 @2xl:border-s @2xl:border-t-0 @4xl:p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm [font-weight:570]">Approvals</span>
        <span className="text-(--mkt-ink-soft) tabular-nums">{approved ? 3 : 2} of 3</span>
      </div>
      <div className="mt-3 mb-5 flex gap-1" aria-hidden="true">
        {REVIEWERS.map((who) => (
          <span
            key={who}
            className={cn(
              "h-1 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-300",
              who !== "priya" || approved ? "bg-(--hui-success-9)" : "bg-(--mkt-line)"
            )}
          />
        ))}
      </div>
      <ul className="m-0 grid list-none gap-4 p-0">
        {REVIEWERS.map((who) => {
          const done = who !== "priya" || approved
          return (
            <li key={who} className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <SceneAvatar who={who} className="size-8" />
              <span className="min-w-0 leading-[1.15rem]">
                <span className="block [font-weight:520]">{CAST[who].name}</span>
                <span className="text-xs text-(--mkt-ink-soft)">{CAST[who].team}</span>
              </span>
              <SceneStatus
                className="ms-auto text-xs"
                status={done ? "approved" : "waiting"}
                label={done ? "Approved" : "Your turn"}
              />
            </li>
          )
        })}
      </ul>
      <div className="mt-6 hidden border-t border-(--mkt-line) pt-5 @2xl:block">
        {approved ? (
          <div className="mkt-swap">
            <span className="flex items-center gap-2 [font-weight:550]">
              <Globe aria-hidden="true" className="size-4 text-(--hui-success-11)" />
              Version 4 is live
            </span>
            <p className="m-0 mt-2 text-(--mkt-ink-soft)">
              All edits accepted. The updated policy is now in the help center.
            </p>
          </div>
        ) : (
          <div key={section} className="mkt-swap">
            <span className="flex items-center gap-2 text-sm [font-weight:550]">
              <MessageSquare aria-hidden="true" className="size-4" />
              Comments
            </span>
            {comment ? (
              <div className="mt-3 flex gap-2.5">
                <SceneAvatar who={author} className="mt-0.5 size-6" />
                <div className="min-w-0">
                  <span className="[font-weight:520]">{CAST[author].name}</span>
                  <span className="ms-2 text-xs text-(--mkt-ink-soft)">9:42 am</span>
                  <p className="m-0 mt-1 text-(--mkt-ink-soft)">{comment}</p>
                </div>
              </div>
            ) : (
              <p className="m-0 mt-2 text-(--mkt-ink-soft)">No comments on this section.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function LiveDocumentReview() {
  const [section, setSection] = React.useState(1)
  const [approved, setApproved] = React.useState(false)
  const [showEdits, setShowEdits] = React.useState(true)
  const current = SECTIONS[section]
  const tracking = !approved && showEdits
  const contentId = React.useId()

  return (
    <div className="flex flex-col text-[0.8125rem] leading-5 text-(--mkt-ink)">
      <div className="flex min-h-14 items-center gap-2 border-b border-(--mkt-line) px-3 py-2 @sm:gap-3 @sm:px-5 @md:min-h-16">
        <RectoMark className="size-5 shrink-0 text-(--mkt-accent)" />
        <span className="hidden items-center gap-3 text-(--mkt-ink-soft) @3xl:flex">
          <span className="me-1 h-5 w-px bg-(--mkt-line)" />
          Documents <span aria-hidden="true">/</span> Policies <span aria-hidden="true">/</span>
        </span>
        <span className="truncate text-sm [font-weight:550]">Returns policy, EU</span>
        <span className="hidden rounded-md border border-(--mkt-line) px-1.5 text-xs leading-5 text-(--mkt-ink-soft) @md:inline">
          v4
        </span>
        <div className="ms-auto flex shrink-0 items-center gap-4">
          <SceneAvatars who={[...REVIEWERS]} className="hidden @lg:flex [&>span]:size-7" />
          <Button
            size="sm"
            variant={approved ? "outline" : "accent"}
            onClick={() => setApproved(!approved)}
            aria-label={approved ? "Undo approval" : "Approve as Priya"}
            className="min-h-8 [&_svg]:[stroke-width:1.8] @md:min-w-[9.25rem]"
          >
            {approved ? <Undo2 aria-hidden="true" /> : <Check aria-hidden="true" />}
            {approved ? (
              <span>
                Undo<span className="hidden @md:inline"> approval</span>
              </span>
            ) : (
              <span>
                Approve<span className="hidden @md:inline"> as Priya</span>
              </span>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 @2xl:grid-cols-[minmax(0,1fr)_17.25rem] @4xl:grid-cols-[11.5rem_minmax(0,1fr)_18rem] @5xl:grid-cols-[12rem_minmax(0,1fr)_18.75rem]">
        <div className="hidden border-e border-(--mkt-line) bg-(--mkt-frame-inset) px-3 py-6 @4xl:block">
          <span className="mb-3 flex items-center gap-2 px-2.5 [font-weight:550]">
            <FileText className="size-4 text-(--mkt-ink-soft)" aria-hidden="true" /> Outline
          </span>
          {SECTIONS.map(({ label, comment }, index) => (
            <button
              key={label}
              type="button"
              aria-controls={contentId}
              aria-pressed={section === index}
              onClick={() => setSection(index)}
              className="mb-0.5 flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-start text-(--mkt-ink-soft) hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-(--mkt-accent-wash) aria-pressed:text-(--mkt-accent-ink) aria-pressed:[font-weight:520] motion-safe:transition-colors"
            >
              {label}
              {comment && !approved && <span className="ms-auto size-1.5 rounded-full bg-(--mkt-accent)" />}
            </button>
          ))}
        </div>

        <div className="min-w-0 px-4 py-5 @sm:px-6 @2xl:min-h-[27rem] @2xl:py-7 @5xl:px-12 @5xl:pt-10">
          <div className="mx-auto max-w-[33rem]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-(--mkt-ink-soft)">
              <span className="hidden text-xs tabular-nums @4xl:inline">
                Section {section + 1} of {SECTIONS.length}
              </span>
              <div className="relative flex max-w-full items-center @4xl:hidden">
                <select
                  aria-label="Document section"
                  value={section}
                  onChange={(event) => setSection(Number(event.target.value))}
                  className="h-8 max-w-full cursor-pointer appearance-none rounded-md bg-transparent pe-5 text-inherit focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  {SECTIONS.map(({ label }, i) => (
                    <option key={label} value={i}>
                      {label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-0 size-3.5" />
              </div>
              {approved ? (
                <SceneStatus status="approved" label="Published" className="mkt-swap h-8" />
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  className="-me-2 text-(--mkt-ink-soft) [&_svg]:[stroke-width:1.7]"
                  onClick={() => setShowEdits(!showEdits)}
                >
                  {showEdits ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
                  {showEdits ? "Hide edits" : "Show edits"}
                </Button>
              )}
            </div>
            <div id={contentId} key={section} className="mkt-swap">
              <p className="mkt-serif m-0 mt-3 text-[1.8rem] leading-tight tracking-[-0.032em] @md:text-[2.125rem]">
                {current.label}
              </p>
              <div className="mt-4 space-y-4 [&_p]:m-0 [&_p+p]:mt-4 text-[0.9375rem] leading-[1.65] text-pretty @md:text-base">
                <p>
                  {current.copy}
                  {current.edit && (
                    <>
                      {tracking && (
                        <>
                          <del className="rounded bg-(--hui-danger-3) px-0.5 text-[color-mix(in_oklch,var(--hui-danger-11)_80%,var(--mkt-ink))]">
                            {current.edit[0]}
                          </del>{" "}
                        </>
                      )}
                      <ins
                        className={cn(
                          "no-underline motion-safe:transition-colors",
                          tracking &&
                            "rounded bg-(--hui-success-3) px-0.5 text-[color-mix(in_oklch,var(--hui-success-11)_88%,var(--mkt-ink))]"
                        )}
                      >
                        {current.edit[1]}
                      </ins>
                    </>
                  )}
                  {current.after}
                </p>
                <p>
                  {current.note}
                  {current.highlight && (
                    <>
                      <mark
                        className={cn(
                          "rounded bg-transparent text-inherit motion-safe:transition-colors",
                          tracking && "bg-(--hui-attention-4) px-0.5"
                        )}
                      >
                        {current.highlight}
                      </mark>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
        <ReviewPanel approved={approved} section={section} />
      </div>
      <span role="status" className="sr-only">
        {approved
          ? "You approved version 4. The changes are accepted and it is published."
          : "Two of three approvals. Waiting for Priya."}
      </span>
    </div>
  )
}

/** A working review. Switch sections, compare edits and give the last approval. */
export function HeroCenteredProduct({
  eyebrow,
  title = "From first draft to final approval.",
  description = "Review edits, resolve comments and collect every sign-off in one shared document.",
  actions = DEFAULT_ACTIONS,
  backdrop,
  preview,
  previewLabel = "Review a returns policy in Recto. Legal and Finance have approved. You review as Priya from Support.",
  id,
  className,
}: HeroCenteredProductProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn("isolate overflow-clip pt-[clamp(3rem,5.3vw,5rem)]", className)}
    >
      <MarketingContainer>
        <div className="mx-auto flex max-w-[60rem] flex-col items-center text-center">
          {eyebrow && <p className="mkt-enter mkt-label mb-5">{eyebrow}</p>}
          <MarketingHeading as="h1" size="hero" id={titleId} className="mkt-enter max-w-[9em]">
            {title}
          </MarketingHeading>
          {description && (
            <p
              className="mkt-enter mkt-lead mt-5 max-w-[30rem] text-balance text-[color-mix(in_oklch,var(--mkt-ink-soft),var(--mkt-ink)_20%)]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <ActionGroup
              actions={actions}
              align="center"
              className="mkt-enter mt-7"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
          )}
        </div>
      </MarketingContainer>

      <div className="relative mx-auto mt-[clamp(2.5rem,4.4vw,4rem)] max-w-[120rem]">
        <ProductStage
          aria-hidden="true"
          priority
          backdrop={backdrop === undefined ? <StageBackdrop priority /> : backdrop}
          className="pointer-events-none absolute -top-[clamp(10rem,22vw,21rem)] -bottom-[calc(var(--mkt-section)/2)] -z-1 w-full rounded-none [mask-image:linear-gradient(transparent,black_36%,black_72%,transparent)] [&_img]:object-fill"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_30%_at_50%_0%,var(--mkt-paper)_28%,transparent)]" />
        </ProductStage>
        <MarketingContainer className="mkt-enter" style={{ "--mkt-step": 3 } as React.CSSProperties}>
          <div className="mkt-glass mx-auto max-w-[67rem]">
            {preview != null ? (
              <ProductFrame label={previewLabel} className="aspect-[4/3] sm:aspect-[2/1]">
                {preview}
              </ProductFrame>
            ) : (
              <div role="group" aria-label={previewLabel} className="mkt-frame @container text-start">
                <LiveDocumentReview />
              </div>
            )}
          </div>
        </MarketingContainer>
      </div>
    </MarketingSection>
  )
}

export type { HeroCenteredProductProps }
