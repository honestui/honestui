"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  SceneStatus,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"

interface CtaEditorialStatementProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /**
   * Shows the same document sent two ways, for feedback and for approval, with
   * a switch between them. Pass false to keep only the line and the action.
   */
  comparison?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

type Mode = "feedback" | "approval"

/** One document, three reviewers, and what each sends back in either mode. */
const REPLIES: {
  who: CastMember
  comment: string
  commentMeta: string
  approvalMeta: string
}[] = [
  {
    who: "ines",
    comment: "Is this the version with the new refund line?",
    commentMeta: "Monday",
    approvalMeta: "The refund wording · Tuesday 10:14",
  },
  {
    who: "tomas",
    comment: "Looks fine to me, but maybe check with legal?",
    commentMeta: "Tuesday",
    approvalMeta: "The prices · Wednesday 09:02",
  },
  {
    who: "priya",
    comment: "Which of the four files should I be reading?",
    commentMeta: "Friday",
    approvalMeta: "The help text · Thursday 16:40",
  },
]

const SUMMARY: Record<Mode, string> = {
  feedback: "14 comments, 4 versions, no decision",
  approval: "3 approvals, 1 version, signed on Thursday",
}

/** The same outcome as figures: a number and what it counts. */
const FIGURES: Record<Mode, { value: string; unit: string }[]> = {
  feedback: [
    { value: "14", unit: "comments" },
    { value: "4", unit: "versions" },
    { value: "No", unit: "decision" },
  ],
  approval: [
    { value: "3", unit: "approvals" },
    { value: "1", unit: "version" },
    { value: "Thu", unit: "signed" },
  ],
}

/**
 * A large closing line and one action. Under it, the same document is sent
 * twice: once for feedback, once for approval, and the visitor switches
 * between the two outcomes.
 */
export function CtaEditorialStatement({
  title = "Send the next one for approval, not for feedback.",
  description = "Bring one document and the people who sign it. Most teams publish their first version the same week.",
  actions = [{ label: "Start free", href: "#start" }],
  comparison = true,
  id,
  className,
}: CtaEditorialStatementProps) {
  const titleId = React.useId()
  const switchId = React.useId()
  const [mode, setMode] = React.useState<Mode>("feedback")

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      // The rule is the section's top edge: little above it, the room lives under it.
      style={{
        paddingTop: "clamp(2rem, 1.5rem + 2vw, 3.5rem)",
        paddingBottom: "clamp(4rem, 2.5rem + 6vw, 8rem)",
      }}
    >
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-8 border-t border-(--mkt-line-strong) pt-[clamp(2.5rem,1.5rem+3vw,4.5rem)] lg:grid-cols-12 lg:[align-items:last_baseline]">
          <MarketingHeading
            size="hero"
            id={titleId}
            className="-ms-[0.04em] max-w-[11.5em] lg:col-span-8"
          >
            {title}
          </MarketingHeading>
          <div className="max-w-[28rem] lg:col-span-4">
            <p className="mkt-lead">{description}</p>
            <ActionGroup actions={actions} className="mt-7" />
          </div>
        </div>

        {comparison && (
          <div className="mt-[clamp(3.5rem,2.5rem+3.5vw,6rem)]">
            <div className="flex flex-col gap-x-8 gap-y-4 sm:flex-row sm:items-center sm:justify-between">
              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend className="sr-only">Send the same document</legend>
                <div
                  id={switchId}
                  className="relative inline-grid grid-cols-2 rounded-full bg-(--mkt-wash) p-1"
                >
                  {/* One flat tile slides under the chosen option. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-1 start-1 w-[calc(50%-0.25rem)] rounded-full border border-solid border-(--mkt-line-strong) bg-(--mkt-frame)",
                      "motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                      mode === "approval" && "translate-x-full rtl:-translate-x-full"
                    )}
                  />
                  {(["feedback", "approval"] as const).map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "relative z-1 inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-5 text-[0.9375rem] leading-6 tracking-[-0.008em] whitespace-nowrap [font-weight:500] has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-2",
                        "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        mode === option ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft) hover:text-(--mkt-ink)"
                      )}
                    >
                      <input
                        type="radio"
                        name={`${switchId}-mode`}
                        value={option}
                        checked={mode === option}
                        onChange={() => setMode(option)}
                        className="sr-only"
                      />
                      {option === "feedback" ? "Sent for feedback" : "Sent for approval"}
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="m-0 flex flex-wrap items-baseline gap-x-7 gap-y-1">
                <span className="sr-only" aria-live="polite">
                  The same document: {SUMMARY[mode]}
                </span>
                {FIGURES[mode].map((figure, index) => (
                  <span
                    key={`${mode}-${figure.unit}`}
                    aria-hidden="true"
                    className="mkt-swap flex items-baseline gap-1.5 whitespace-nowrap"
                    style={{ animationDelay: `${index * 60}ms` }}
                  >
                    <span className="font-(family-name:--mkt-font-display) text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-none tracking-[-0.03em] text-(--mkt-ink) tabular-nums [font-weight:500]">
                      {figure.value}
                    </span>
                    <span className="text-[0.9375rem] text-(--mkt-ink-soft)">{figure.unit}</span>
                  </span>
                ))}
              </p>
            </div>

            <ul className="m-0 mt-9 grid list-none gap-x-(--mkt-column-gap) gap-y-9 p-0 sm:grid-cols-3">
              {REPLIES.map((reply, index) => (
                <li key={reply.who} className="min-w-0">
                  <div className="flex items-center gap-2.5 text-[0.875rem] leading-5">
                    <SceneAvatar aria-hidden="true" who={reply.who} className="size-7 text-[0.625rem]" />
                    <span className="min-w-0 truncate text-(--mkt-ink) [font-weight:500]">
                      {CAST[reply.who].name}
                      <span className="text-(--mkt-ink-soft) [font-weight:400]">
                        {" "}
                        · {CAST[reply.who].team}
                      </span>
                    </span>
                  </div>
                  {/* Both outcomes share one cell, so switching never moves the page. */}
                  <div className="mt-4 grid">
                    <div
                      aria-hidden={mode !== "feedback"}
                      className={cn(
                        "[grid-area:1/1] motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        mode === "feedback" ? "opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
                      )}
                      style={{ transitionDelay: mode === "feedback" ? `${index * 60}ms` : "0ms" }}
                    >
                      <p className="m-0 max-w-[19em] text-(length:--mkt-size-title) leading-[1.3] tracking-[-0.019em] text-(--mkt-ink-soft) [hanging-punctuation:first] [text-wrap:pretty]">
                        “{reply.comment}”
                      </p>
                      <p className="mkt-meta mt-3">{reply.commentMeta}</p>
                    </div>
                    <div
                      aria-hidden={mode !== "approval"}
                      className={cn(
                        "[grid-area:1/1] motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        mode === "approval" ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0"
                      )}
                      style={{ transitionDelay: mode === "approval" ? `${index * 90}ms` : "0ms" }}
                    >
                      <p className="m-0 flex items-center gap-2 text-(length:--mkt-size-title) leading-[1.3] tracking-[-0.019em] text-(--mkt-ink) [font-weight:500]">
                        <SceneStatus status="approved" label="" className="[&_svg]:size-5" />
                        Approved version 4
                      </p>
                      <p className="mkt-meta mt-3">{reply.approvalMeta}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaEditorialStatementProps }
