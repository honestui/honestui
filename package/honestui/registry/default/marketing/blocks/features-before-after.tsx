"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  FileText as FileTextIcon,
  Inbox as InboxIcon,
  Paperclip as PaperclipIcon,
  ReplyAll as ReplyAllIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { CompareSlider } from "@/registry/default/animated/compare-slider"
import { ProductFrame } from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { ApprovalPanelScene } from "@/registry/default/marketing/scenes/approval-panel"
import {
  SceneAvatar,
  SceneBar,
  SceneMeta,
  SceneRoot,
} from "@/registry/default/marketing/scenes/parts"
import { VersionCompareScene } from "@/registry/default/marketing/scenes/version-compare"

interface BeforeAfterFact {
  /** The figure before, such as "7". */
  from: string
  /** The figure after, such as "1". */
  to: string
  /** What the two figures count. */
  label: string
}

interface FeaturesBeforeAfterProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Shown on the left of the divider. Defaults to an email thread. */
  before?: React.ReactNode
  /** Shown on the right of the divider. Defaults to the approval in Recto. */
  after?: React.ReactNode
  beforeLabel?: string
  afterLabel?: string
  /** Describes the before picture for people who cannot see it. */
  beforeDescription?: string
  /** Describes the after picture for people who cannot see it. */
  afterDescription?: string
  /** Three short comparisons, set under the slider. */
  facts?: BeforeAfterFact[]
  /** A line under the facts. Say so when the figures are examples. */
  footnote?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_FACTS: BeforeAfterFact[] = [
  { from: "7", to: "1", label: "attachments became one version everyone reads" },
  { from: "23", to: "3", label: "reply-all messages became three approvals" },
  { from: "11", to: "3", label: "days from first draft to signed" },
]

const INBOX: { from: string; subject: string; when: string; count?: number }[] = [
  {
    from: "Tomás, Ines, Jonas",
    subject: "RE: RE: FW: returns policy v7 FINAL (2)",
    when: "23:48",
    count: 9,
  },
  { from: "Mara Osei", subject: "RE: which one is the latest??", when: "21:02" },
  { from: "Ines, Tomás", subject: "RE: returns policy v7 FINAL", when: "18:15", count: 6 },
  { from: "Jonas Weck", subject: "FW: returns policy v6 (Jonas edits)", when: "Tue" },
  { from: "Priya, Tomás", subject: "RE: RE: refund days - can we confirm", when: "Tue", count: 4 },
  { from: "Jonas Weck", subject: "returns policy v5 for review", when: "Mon" },
]

const ATTACHMENTS = [
  "returns_policy_v7_FINAL.docx",
  "returns_policy_v7_FINAL (2).docx",
  "Returns policy v6 - TA edits.docx",
  "returns-policy-v7-final-IND.pdf",
]

/** A reply-all thread with four copies of the same policy attached. */
function EmailThreadScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <InboxIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="[font-weight:500]">Inbox</span>
        <SceneMeta>214 unread</SceneMeta>
        <span className="ms-auto hidden items-center gap-1.5 text-(--mkt-ink-soft) @md:flex">
          <ReplyAllIcon className="size-3.5" strokeWidth={1.5} />
          Reply all
        </span>
      </SceneBar>
      <div className="grid min-h-0 flex-1 @3xl:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="hidden border-e-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) @3xl:block">
          {INBOX.map((mail, index) => (
            <div
              key={mail.subject}
              className={cn(
                "border-b-[0.5px] border-(--mkt-line) px-4 py-3 leading-4.5",
                index === 0 && "bg-(--mkt-frame)"
              )}
            >
              <span className="flex items-center gap-2">
                <span className="truncate [font-weight:500]">{mail.from}</span>
                {mail.count && <SceneMeta className="tabular-nums">{mail.count}</SceneMeta>}
                <SceneMeta className="ms-auto shrink-0 tabular-nums">{mail.when}</SceneMeta>
              </span>
              <span className="mt-0.5 block truncate text-(--mkt-ink-soft)">{mail.subject}</span>
            </div>
          ))}
        </div>

        <div className="min-w-0 overflow-hidden px-5 py-5 @3xl:px-7">
          <p className="m-0 text-[1.0625rem] leading-6 tracking-[-0.014em] [font-weight:500]">
            RE: RE: FW: returns policy v7 FINAL (2)
          </p>
          <div className="mt-4 flex items-start gap-3">
            <SceneAvatar who="tomas" className="mt-0.5 size-7" />
            <div className="min-w-0 flex-1 leading-4.5">
              <span className="flex items-center gap-2">
                <span className="[font-weight:500]">Tomás Aller</span>
                <SceneMeta className="ms-auto tabular-nums">Wed 23:48</SceneMeta>
              </span>
              <SceneMeta className="block truncate">
                to Ines, Priya, Jonas, Mara, legal-team, cs-leads +4
              </SceneMeta>
            </div>
          </div>
          <p className="m-0 mt-4 max-w-[38rem] leading-[1.6]">
            Sorry, use the one attached here. The version Ines sent still had 14 days for refunds.
            Ignore v6. Priya, did you see Jonas’s changes or only mine?
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {ATTACHMENTS.map((file) => (
              <span
                key={file}
                className="inline-flex max-w-full items-center gap-1.5 rounded-[6px] px-2 py-1 text-[0.75rem] shadow-[inset_0_0_0_0.5px_var(--mkt-line-strong)]"
              >
                <PaperclipIcon
                  className="size-3 shrink-0 text-(--mkt-ink-soft)"
                  strokeWidth={1.5}
                />
                <span className="truncate">{file}</span>
              </span>
            ))}
            <SceneMeta className="self-center">+3 more</SceneMeta>
          </div>
          <div className="mt-5 border-s-2 border-(--mkt-line-strong) ps-3 text-(--mkt-ink-soft)">
            <SceneMeta className="block">On Wed at 18:15, Ines Duarte wrote:</SceneMeta>
            <p className="m-0 mt-1 leading-[1.6]">
              Use v7 FINAL. I accepted Tomás’s changes but not Jonas’s, those need Support first.
            </p>
            <div className="mt-3 border-s-2 border-(--mkt-line-strong) ps-3">
              <SceneMeta className="block">On Tue at 16:40, Jonas Weck wrote:</SceneMeta>
              <p className="m-0 mt-1 leading-[1.6]">
                Attached v6 with 45 days. Can everyone approve by Friday? Reply all so we have it in
                one place.
              </p>
              <div className="mt-3 border-s-2 border-(--mkt-line-strong) ps-3">
                <SceneMeta className="block">On Mon at 9:12, Priya Nair wrote:</SceneMeta>
                <p className="m-0 mt-1 leading-[1.6]">Which file is the latest one?</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

/** The same policy in Recto: one version, its changes, and who has approved. */
function RectoScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <FileTextIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="truncate [font-weight:500]">Returns policy, EU</span>
        <SceneMeta className="ms-auto whitespace-nowrap">
          Version 4<span className="hidden @md:inline"> · locked for approval</span>
        </SceneMeta>
      </SceneBar>
      <div className="grid min-h-0 flex-1 @3xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="hidden @3xl:block">
          <VersionCompareScene />
        </div>
        <div className="border-(--mkt-line) bg-(--mkt-frame-inset) @3xl:border-s-[0.5px]">
          <ApprovalPanelScene />
        </div>
      </div>
    </SceneRoot>
  )
}

function Side({
  label,
  description,
  align,
  children,
}: {
  label: string
  description: string
  align: "start" | "end"
  children: React.ReactNode
}) {
  return (
    <div className="relative size-full bg-(--mkt-wash) px-3.5 pt-14 sm:px-10 lg:px-14">
      <span
        className={cn(
          "absolute top-4.5 text-[0.9375rem] leading-6 tracking-[-0.01em] text-(--mkt-ink) [font-weight:500]",
          align === "start" ? "start-4 sm:start-10 lg:start-14" : "end-4 sm:end-10 lg:end-14"
        )}
      >
        {label}
      </span>
      <ProductFrame label={description} className="h-[44rem] w-full">
        {children}
      </ProductFrame>
    </div>
  )
}

/** The old way and the product, on either side of a line the visitor drags. */
export function FeaturesBeforeAfter({
  title = "Replace the thread, not the people on it.",
  description = "Drag the line. On the left, a returns policy on its way to sign-off by email. On the right, the same policy in Recto.",
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "With Recto",
  beforeDescription = "An email thread titled RE: RE: FW: returns policy v7 FINAL (2), with nine replies and four attachments that are each called final.",
  afterDescription = "The same policy in Recto: version 4 with two tracked changes, approved by Legal and Finance, with Support due on Thursday.",
  facts = DEFAULT_FACTS,
  footnote = "Example figures.",
  id,
  className,
}: FeaturesBeforeAfterProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <CompareSlider
          className={cn(
            "mt-(--mkt-head-gap) h-[30rem] rounded-(--mkt-radius-panel) bg-(--mkt-wash) sm:h-[34rem] lg:h-[38rem]",
            // A flat hairline divider in place of the glowing one.
            "[&>div[aria-hidden=true]]:w-px! [&>div[aria-hidden=true]]:bg-(--mkt-ink)! [&>div[aria-hidden=true]]:shadow-none!"
          )}
          handleClassName="size-10 border-[0.5px] border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink) shadow-(--mkt-frame-shadow) backdrop-blur-none focus-visible:ring-0 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
          label={`Compare ${beforeLabel} and ${afterLabel}`}
          getValueText={(position) =>
            `${Math.round(position)}% ${beforeLabel}, ${100 - Math.round(position)}% ${afterLabel}`
          }
          before={
            <Side label={beforeLabel} description={beforeDescription} align="start">
              {before ?? <EmailThreadScene />}
            </Side>
          }
          after={
            <Side label={afterLabel} description={afterDescription} align="end">
              {after ?? <RectoScene />}
            </Side>
          }
        />

        {facts.length > 0 && (
          <dl className="m-0 mt-14 grid gap-x-(--mkt-column-gap) gap-y-8 sm:grid-cols-3">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="flex items-baseline gap-3 text-(length:--mkt-size-section) leading-none tracking-[-0.04em] tabular-nums [font-family:var(--mkt-font-display)] [font-weight:var(--mkt-weight-display)]">
                  <span className="sr-only">
                    From {fact.from} to {fact.to}:
                  </span>
                  <span aria-hidden="true" className="text-(--mkt-ink-soft)">
                    {fact.from}
                  </span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-[0.6em] shrink-0 self-center text-(--mkt-ink-faint)"
                    strokeWidth={1.5}
                  />
                  <span aria-hidden="true" className="text-(--mkt-ink)">
                    {fact.to}
                  </span>
                </dt>
                <dd className="mkt-body m-0 mt-3 max-w-[18rem]">{fact.label}</dd>
              </div>
            ))}
          </dl>
        )}
        {footnote && <p className="mkt-meta mt-6">{footnote}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesBeforeAfterProps, BeforeAfterFact }
