"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { CAST, SceneAvatar, SceneStatus, type CastMember } from "@/registry/default/marketing/scenes/parts"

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

// Fictional signatures, drawn as short pen strokes for this comparison.
const INK = [
  "M15 23 Q45 10 38 5 C31 1 14 36 15 48 Q17 58 34 29 C38 21 27 44 34 38 Q47 23 43 33 C42 39 53 34 53 29 Q50 28 50 33 C50 41 63 28 60 27 Q57 31 62 39 L53 38 M64 31 C91 0 105 -2 94 18 S63 54 74 40 Q95 1 103 8 C138 39 61 51 74 42 Q83 39 100 36 Q106 36 113 28 Q106 42 118 32 L121 29 Q111 44 127 30 C117 45 137 30 134 28 Q133 34 131 36 Q147 16 144 31 L154 18 Q138 43 152 33 C166 24 159 21 157 28 Q151 36 177 29 M142 25 L172 22 M39 46 Q120 38 198 42",
  "M7 29 C-4 15 130 11 103 17 L42 21 M63 6 Q31 51 40 52 C55 38 65 31 65 36 Q60 43 57 38 C54 32 74 37 80 32 L75 38 Q92 20 85 37 Q94 28 94 34 L100 36 Q113 29 110 32 C96 44 116 32 118 29 L115 35 L129 27 Q124 35 129 40 M115 20 L122 15 M116 44 Q145 8 163 3 C159 24 134 53 147 39 Q153 34 173 8 Q144 56 181 13 Q164 42 178 35 Q193 26 184 27 Q174 23 183 35 Q188 38 198 26 L212 31 M105 42 L209 39",
  "M15 53 Q23 32 54 7 M8 24 Q56 -1 69 12 C86 25 30 39 31 31 Q32 29 49 32 Q57 34 59 28 L53 37 Q71 22 65 35 L78 31 Q73 47 87 32 C92 26 81 54 68 58 Q70 44 105 29 Q95 44 113 30 C104 38 118 40 126 30 M76 24 L78 22 M125 42 C141 5 152 3 148 14 Q143 46 149 38 L183 5 Q147 56 172 31 Q157 47 179 31 C167 49 189 26 189 29 Q181 44 201 28 L196 37 Q206 24 215 29 M192 19 L193 18 M20 53 Q130 44 214 42",
]

function SignedName({ index }: { index: number }) {
  const path = React.useRef<SVGPathElement>(null)
  React.useEffect(() => {
    if (!path.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const stroke = path.current.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      fill: "backwards",
      duration: 930,
      delay: index * 125,
      easing: "cubic-bezier(.28,.45,.44,1)",
    })
    return () => stroke.cancel()
  }, [index])
  return (
    <svg
      viewBox="0 0 224 64"
      fill="none"
      className="w-full max-w-48 text-[#123bbf] dark:text-[#8aaeff]"
      aria-hidden="true"
    >
      <path
        ref={path}
        d={INK[index]}
        stroke="currentColor"
        pathLength={1}
        strokeDasharray={1}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CtaEditorialStatement({
  title = (
    <>
      A clear answer,
      <br />
      in writing.
    </>
  ),
  description = "Invite the people who need to sign off. Recto keeps their decisions with the exact version they saw.",
  actions = [{ label: "Start free", href: "#start" }],
  comparison = true,
  id,
  className,
}: CtaEditorialStatementProps) {
  const titleId = React.useId()
  const switchId = React.useId()
  const [mode, setMode] = React.useState<Mode>("approval")
  const signed = mode === "approval"
  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-7 border-t border-(--mkt-ink) pt-[clamp(2rem,1rem+3vw,4rem)] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-end">
          <MarketingHeading
            size="hero"
            id={titleId}
            className="-ms-[0.035em] max-w-[15ch] text-[clamp(2.125rem,1rem+5.4vw,5.75rem)] leading-[1.02] tracking-[-0.035em]"
          >
            {title}
          </MarketingHeading>
          <div className="max-w-[25rem] lg:pb-2">
            {description && <p className="mkt-lead text-pretty">{description}</p>}
            <ActionGroup actions={actions} className="mt-6 [&_a]:rounded-full" />
          </div>
        </div>

        {comparison && (
          <div className="mt-[clamp(2.75rem,1.7rem+3.25vw,5rem)]">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
              <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-1 rounded-[18px] border border-(--mkt-line) bg-(--mkt-wash) p-1 sm:rounded-full">
                <legend className="sr-only">Send the same document</legend>
                {(["feedback", "approval"] as const).map((option) => (
                  <label
                    key={option}
                    className={cn(
                      "relative inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[14px] px-2 text-center text-[0.9375rem] leading-tight font-medium outline-offset-2 has-focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors sm:rounded-full sm:px-5",
                      option === mode
                        ? "bg-(--mkt-frame) text-(--mkt-ink) shadow-sm dark:bg-[#39393b]"
                        : "text-(--mkt-ink-soft) hover:text-(--mkt-ink)"
                    )}
                  >
                    <input
                      type="radio"
                      name={switchId}
                      value={option}
                      checked={mode === option}
                      onChange={() => setMode(option)}
                      className="absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
                    />
                    {option === "feedback" ? "For feedback" : "For approval"}
                  </label>
                ))}
              </fieldset>
              <p
                aria-live="polite"
                className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] text-(--mkt-ink-soft)"
              >
                <span>{signed ? "3 approvals, one version." : "14 comments, four versions."}</span>
                <span className="font-medium text-(--mkt-ink)">
                  {signed ? "Signed on Thursday." : "Still waiting."}
                </span>
              </p>
            </div>
            <ul className="m-0 mt-6 grid list-none gap-0 border-y border-(--mkt-line-strong) p-0 sm:grid-cols-3">
              {REPLIES.map((reply, index) => (
                <li
                  key={reply.who}
                  className="min-w-0 border-b border-(--mkt-line) py-6 last:border-0 sm:border-e sm:border-b-0 sm:px-[clamp(1rem,2.4vw,2.5rem)] sm:py-8 sm:first:ps-0 sm:last:pe-0"
                >
                  <div className="flex items-center gap-3">
                    <SceneAvatar aria-hidden="true" who={reply.who} className="size-10" />
                    <span className="min-w-0 text-base leading-snug font-medium tracking-tight">
                      {CAST[reply.who].name}
                      <span className="mkt-meta block font-normal">{CAST[reply.who].team}</span>
                    </span>
                  </div>
                  <div className="my-4 grid min-h-21 items-center">
                    <p
                      aria-hidden={signed}
                      className={cn(
                        "m-0 text-[1.25rem] leading-snug tracking-[-0.01em] text-pretty [grid-area:1/1]",
                        signed ? "invisible" : "mkt-swap"
                      )}
                    >
                      “{reply.comment}”
                    </p>
                    {signed && (
                      <div className="[grid-area:1/1]">
                        <SignedName index={index} />
                      </div>
                    )}
                  </div>
                  <div key={mode} className="mkt-swap border-t border-(--mkt-line) pt-3">
                    <SceneStatus
                      status={signed ? "approved" : "waiting"}
                      label={signed ? "Approved version 4" : "Commented"}
                      className="text-sm font-medium [&_svg]:size-4"
                    />
                    <p className="mkt-meta mt-1">{signed ? reply.approvalMeta : reply.commentMeta}</p>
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
