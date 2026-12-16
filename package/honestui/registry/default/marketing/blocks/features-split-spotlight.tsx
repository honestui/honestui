"use client"

import * as React from "react"
import {
  BellRing as BellIcon,
  Download as DownloadIcon,
  FileText as FileTextIcon,
  Lock as LockIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { ProductStage, type StageGround } from "@/registry/default/marketing/foundation/product-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { StageBackdrop } from "@/registry/default/marketing/foundation/stage-backdrop"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  SceneButton,
  SceneMeta,
  SceneRoot,
  SceneStatus,
  type CastMember,
  type Status,
} from "@/registry/default/marketing/scenes/parts"

interface SpotlightDetail {
  title: string
  description: string
}

interface FeaturesSplitSpotlightProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /**
   * Up to three. Each one names something the visitor can see in the picture.
   * Choosing one turns the default picture to it.
   */
  details?: SpotlightDetail[]
  link?: MarketingLink
  /** Puts the picture on the left. */
  reverse?: boolean
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /**
   * Replaces the default product scene. Positioned inside the stage. Pass a
   * function to follow the chosen detail: it receives the detail's index.
   */
  visual?: React.ReactNode | ((active: number) => React.ReactNode)
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_DETAILS: SpotlightDetail[] = [
  {
    title: "Lock the version",
    description:
      "An edit starts a new version. The last approved copy stays published until everyone signs again.",
  },
  {
    title: "Remind the right people",
    description: "Only reviewers who haven’t signed get a reminder the day before the deadline.",
  },
  {
    title: "Export the approval record",
    description: "Download a dated record of every approval, including the version each person read.",
  },
]

const APPROVERS: { who: CastMember; status: Status; note: string }[] = [
  { who: "ines", status: "approved", note: "Tue 14:10" },
  { who: "tomas", status: "approved", note: "Wed 9:44" },
  { who: "priya", status: "waiting", note: "Due Thu 17:00" },
]

const RECORD: { who: CastMember; what: string; when: string }[] = [
  { who: "jonas", what: "Asked for approval on version 4", when: "Mon 9:12" },
  { who: "ines", what: "Approved version 4", when: "Tue 14:10" },
  { who: "tomas", what: "Approved version 4", when: "Wed 9:44" },
  { who: "priya", what: "Was reminded, once", when: "Wed 17:00" },
]

const SCENE_LABELS = [
  "Version 4 of a returns policy, locked for approval. Legal and Finance have approved it.",
  "The approvals on version 4. Priya Nair in Support is due on Thursday at 17:00 and gets one reminder on Wednesday.",
  "The approval record for version 4: who asked, who approved and when, with a button to export it as a PDF.",
]

/* The scene parts are drawn for small frames; this one is read at full size. */
function Meta({ className, ...props }: React.ComponentProps<typeof SceneMeta>) {
  return <SceneMeta className={cn("text-[0.8125rem]", className)} {...props} />
}

function Avatar({ className, ...props }: React.ComponentProps<typeof SceneAvatar>) {
  return <SceneAvatar className={cn("size-8 text-[0.6875rem]", className)} {...props} />
}

/** The side panel of the document, turned to whichever detail is chosen. */
function SpotlightPanel({ active }: { active: number }) {
  if (active === 1) {
    return (
      <div key="due" className="mkt-swap flex min-h-[22rem] flex-col">
        <div className="px-5 pt-5 pb-4">
          <p className="m-0 text-[1.125rem] leading-7 tracking-[-0.018em] [font-weight:500]">
            Due Thursday at 17:00
          </p>
        </div>
        <div className="px-2">
          {APPROVERS.map((approver, index) => {
            const waiting = approver.status === "waiting"
            return (
              <div
                key={approver.who}
                style={{ "--mkt-step": index } as React.CSSProperties}
                className={cn(
                  "mkt-enter flex items-center gap-3 rounded-(--mkt-radius-control) px-3 py-2.5",
                  waiting && "bg-(--mkt-accent-wash)"
                )}
              >
                <Avatar who={approver.who} className="size-9" />
                <span className="min-w-0 leading-5">
                  <span className="block truncate [font-weight:500]">{CAST[approver.who].name}</span>
                  <span className="block text-[0.8125rem] text-(--mkt-ink-soft)">
                    {CAST[approver.who].team}
                  </span>
                </span>
                <span className="ms-auto text-end leading-5">
                  <SceneStatus status={approver.status} className="text-[0.875rem]" />
                  <span
                    className={cn(
                      "block text-[0.8125rem] tabular-nums",
                      waiting ? "text-(--mkt-accent-ink) [font-weight:500]" : "text-(--mkt-ink-soft)"
                    )}
                  >
                    {approver.note}
                  </span>
                </span>
              </div>
            )
          })}
        </div>
        <div className="mx-5 mt-4 border-t border-(--mkt-line) pt-4">
          <Meta>Reminders for Priya</Meta>
          <ol className="m-0 mt-2 list-none space-y-2.5 p-0">
            <li className="mkt-enter flex items-center gap-2.5 [--mkt-step:3]">
              <span className="flex size-7 items-center justify-center rounded-full bg-(--mkt-ink) text-(--mkt-paper)">
                <BellIcon className="size-3" strokeWidth={1.75} />
              </span>
              <span className="flex-1">One reminder</span>
              <Meta className="tabular-nums">Wed 17:00</Meta>
            </li>
            <li className="mkt-enter flex items-center gap-2.5 text-(--mkt-ink-soft) [--mkt-step:4]">
              <span className="flex size-7 items-center justify-center rounded-full border border-(--mkt-line-strong)">
                <BellIcon className="size-3" strokeWidth={1.75} />
              </span>
              <span className="flex-1 line-through decoration-(--mkt-line-strong)">After she answers</span>
              <Meta>None</Meta>
            </li>
          </ol>
        </div>
      </div>
    )
  }

  if (active === 2) {
    return (
      <div key="record" className="mkt-swap flex min-h-[22rem] flex-col">
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
          <span className="min-w-0">
            <Meta>Approval record</Meta>
            <p className="m-0 mt-1 text-[1.125rem] leading-7 tracking-[-0.018em] [font-weight:500]">
              Version 4, in full
            </p>
          </span>
          <SceneButton tone="solid" className="mt-1">
            <DownloadIcon className="size-3.5" strokeWidth={1.75} />
            PDF
          </SceneButton>
        </div>
        <ol className="m-0 list-none px-5 py-0">
          {RECORD.map((entry, index) => (
            <li
              key={entry.what + entry.when}
              style={{ "--mkt-step": index } as React.CSSProperties}
              className="mkt-enter relative flex gap-3 pb-4 last:pb-0"
            >
              {index < RECORD.length - 1 && (
                <span className="absolute start-[15.5px] top-9 bottom-1 w-px bg-(--mkt-line-strong)" />
              )}
              <Avatar who={entry.who} />
              <span className="min-w-0 flex-1 leading-5">
                <span className="block">
                  <span className="[font-weight:500]">{CAST[entry.who].name.split(" ")[0]}</span>{" "}
                  <span className="text-(--mkt-ink-soft)">{entry.what.toLowerCase()}</span>
                </span>
                <Meta className="tabular-nums">{entry.when}</Meta>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-auto px-5 pt-4 pb-5">
          <p className="m-0 rounded-(--mkt-radius-control) bg-(--mkt-frame-inset) px-3 py-2.5 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
            Signed hash 4f1c·9a02. Matches the text published on Thursday.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div key="locked" className="mkt-swap flex min-h-[22rem] flex-col">
      <div className="px-5 pt-5 pb-4">
        <p className="m-0 flex items-baseline gap-2 text-[1.125rem] leading-7 tracking-[-0.018em] [font-weight:500]">
          <span className="tabular-nums">2 of 3</span>
          <span className="text-[0.9375rem] text-(--mkt-ink-soft) [font-weight:400]">approved</span>
        </p>
        <span className="mt-3 flex gap-1" aria-hidden="true">
          {APPROVERS.map((approver, index) => (
            <span
              key={approver.who}
              style={{ "--mkt-step": index } as React.CSSProperties}
              className={cn(
                "mkt-enter h-1 flex-1 rounded-full",
                approver.status === "approved" ? "bg-(--hui-success-9)" : "bg-(--mkt-line-strong)"
              )}
            />
          ))}
        </span>
      </div>
      <div className="px-2">
        {APPROVERS.map((approver) => (
          <div key={approver.who} className="flex items-center gap-3 px-3 py-2.5">
            <Avatar who={approver.who} />
            <span className="flex-1 truncate">{CAST[approver.who].name}</span>
            <SceneStatus status={approver.status} className="text-[0.875rem]" />
          </div>
        ))}
      </div>
      {/* What an edit would do: the claim on the left, drawn. */}
      <div className="mx-4 mt-auto mb-4 rounded-(--mkt-radius-control) bg-(--mkt-wash) p-4 text-(--mkt-ink-soft)">
        <span className="flex items-baseline justify-between gap-3">
          <span>
            <span className="text-(--mkt-ink) [font-weight:500]">Version 5</span>, if anyone edits
          </span>
          <span className="tabular-nums">0 of 3</span>
        </span>
        <span aria-hidden="true" className="mt-2.5 flex gap-1">
          {APPROVERS.map((approver) => (
            <span key={approver.who} className="h-1 flex-1 rounded-full bg-(--mkt-line)" />
          ))}
        </span>
      </div>
    </div>
  )
}

const DETAIL_ICONS = [LockIcon, BellIcon, DownloadIcon]

/** Stack the signed version in front of earlier drafts. */
function SpotlightScene({ active }: { active: number }) {
  return (
    <SceneRoot className="flex flex-col bg-(--mkt-frame)">
      <div className="flex min-h-14 items-center gap-2.5 border-b border-(--mkt-line) px-5">
        <FileTextIcon className="size-4 shrink-0 text-(--mkt-accent)" strokeWidth={1.7} />
        <span className="truncate [font-weight:550]">Returns policy, EU</span>
        <span className="ms-auto inline-flex items-center gap-1.5 rounded-md border border-(--mkt-line) px-2 py-1 text-xs whitespace-nowrap text-(--mkt-ink-soft)">
          <LockIcon className="size-3" strokeWidth={1.75} />
          v4
        </span>
      </div>
      <SpotlightPanel active={active} />
    </SceneRoot>
  )
}

/** One feature, shown at a size where its text can be read. Its details turn the picture. */
export function FeaturesSplitSpotlight({
  title = "Everyone signs the same version.",
  description = "Choose who needs to sign. Recto publishes the document as soon as the last reviewer approves.",
  details = DEFAULT_DETAILS,
  link,
  reverse = false,
  backdrop = <StageBackdrop variant="grid" />,
  visual,
  id,
  className,
}: FeaturesSplitSpotlightProps) {
  const titleId = React.useId()
  const panelId = React.useId()
  const [active, setActive] = React.useState(0)
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])

  const choose = (index: number, focus = false) => {
    setActive(index)
    if (focus) tabs.current[index]?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = details.length - 1
    const next =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1
    if (next === -1) return
    event.preventDefault()
    choose(next, true)
  }

  const picture =
    typeof visual === "function" ? (
      visual(active)
    ) : visual !== undefined ? (
      visual
    ) : (
      <div
        role="img"
        aria-label={SCENE_LABELS[active % SCENE_LABELS.length]}
        className="relative mx-auto w-full max-w-[26rem] text-start"
      >
        <div aria-hidden="true" inert className="isolate select-none">
          {[-7, 4].map((angle) => (
            <span
              key={angle}
              style={{ transform: `rotate(${angle}deg)` }}
              className="mkt-frame absolute inset-1 -z-1 opacity-85"
            />
          ))}
          <div className="mkt-frame">
            <SpotlightScene active={active % SCENE_LABELS.length} />
          </div>
        </div>
      </div>
    )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-[clamp(2.5rem,1rem+4vw,5rem)] gap-y-8 lg:grid-cols-12 lg:grid-rows-[1fr_1fr]">
          <div className={cn("lg:col-span-5 lg:self-end", reverse && "lg:col-start-8")}>
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            {description && <p className="mkt-lead mt-5">{description}</p>}
            {link && <TextLink link={link} className="mt-6 self-start" />}
          </div>

          <ProductStage
            id={panelId}
            role="tabpanel"
            aria-label={details[active]?.title}
            backdrop={backdrop}
            className={cn(
              "grid items-center px-3 py-10 sm:px-10 sm:py-14 lg:col-span-7 lg:row-span-2 lg:row-start-1 lg:min-h-[36rem]",
              reverse ? "lg:col-start-1" : "lg:col-start-6"
            )}
          >
            {picture}
          </ProductStage>

          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label="Details"
            className={cn("flex flex-col self-start lg:col-span-5 lg:row-start-2", reverse && "lg:col-start-8")}
          >
            {details.map((detail, index) => {
              const selected = index === active
              const Icon = DETAIL_ICONS[index % DETAIL_ICONS.length]
              return (
                <button
                  key={detail.title}
                  ref={(node) => {
                    tabs.current[index] = node
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(index)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cn(
                    "relative cursor-pointer border-s-2 px-5 py-3.5 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-0",
                    "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                    selected ? "border-(--mkt-accent)" : "border-(--mkt-line) hover:border-(--mkt-line-strong)"
                  )}
                >
                  <span
                    className={cn(
                      "flex items-center gap-3 text-[1.0625rem] leading-6 tracking-[-0.008em] [font-weight:540] motion-safe:transition-colors motion-safe:duration-200",
                      selected ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                    )}
                  >
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className={cn("size-4.5 shrink-0", selected && "text-(--mkt-accent-ink)")}
                    />
                    {detail.title}
                  </span>
                  <span
                    className={cn(
                      "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300",
                      selected ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="mkt-body mt-2 block ps-[1.875rem] text-[0.9375rem]">
                        {detail.description}
                      </span>
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesSplitSpotlightProps, SpotlightDetail }
