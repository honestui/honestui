"use client"

import * as React from "react"
import {
  FileCheck as FileCheckIcon,
  History as HistoryIcon,
  MessageSquare as MessageIcon,
  Play,
  RotateCcw,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { SceneAvatar, SceneChange, SceneMeta, SceneStatus } from "@/registry/default/marketing/scenes/parts"

interface ColumnFeature {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  title: string
  description: string
  /** A small picture of the feature. Without one, the icon stands alone. */
  visual?: React.ReactNode
  /** Accessible label for the button that previews a feature. */
  moment?: string
}

interface FeaturesOpenColumnsProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three, with two or three lines each. */
  features?: ColumnFeature[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** The sentence changes, and the comment about it closes. */
function CommentVisual() {
  return (
    <div className="w-full max-w-[21rem] text-[0.9375rem] leading-[1.65] text-(--mkt-ink)">
      <p className="m-0 rounded-(--mkt-radius-frame) bg-(--mkt-frame) px-5 pt-4 pb-9 shadow-(--mkt-frame-shadow)">
        <span className="mb-2 block font-medium">Return window</span>
        Return unworn items within{" "}
        <span className="relative inline-grid">
          <span className="col-start-1 row-start-1 rounded-(--hui-radius-1) bg-[color-mix(in_oklch,var(--hui-attention-9)_28%,transparent)] px-1 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-0">
            45 days
          </span>
          <span className="col-start-1 row-start-1 rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-1 whitespace-nowrap text-(--mkt-accent-ink) underline decoration-1 underline-offset-[3px] opacity-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-100">
            60 days
          </span>
        </span>{" "}
        of delivery.
      </p>
      <div className="relative -mt-5 ms-4 h-[5.5rem] sm:-me-2 sm:ms-7">
        <div className="absolute inset-x-0 top-0 flex gap-3 rounded-(--mkt-radius-frame) bg-(--mkt-frame) p-3.5 shadow-(--mkt-frame-shadow) motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:-translate-y-1 group-data-[live]/col:scale-[0.97] group-data-[live]/col:opacity-0">
          <SceneAvatar who="tomas" className="size-7 text-[0.6875rem]" />
          <div className="min-w-0 leading-6">
            <div className="flex items-baseline gap-2">
              <span className="[font-weight:500]">Tomás</span>
              <SceneMeta className="text-[0.8125rem] tabular-nums">9:42</SceneMeta>
            </div>
            <p className="m-0 text-(--mkt-ink-soft)">Can we allow 60 days?</p>
          </div>
        </div>
        <div className="absolute start-0 top-3 flex max-w-full translate-y-1 items-center gap-2 rounded-full bg-(--mkt-frame) py-1 ps-1 pe-3.5 opacity-0 border border-(--mkt-line-strong) motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:translate-y-0 group-data-[live]/col:opacity-100 group-data-[live]/col:delay-150">
          <SceneAvatar who="tomas" className="size-6 opacity-70" />
          <span className="text-[0.8125rem] leading-4 text-(--mkt-ink-soft)">Resolved by Tomás</span>
        </div>
      </div>
    </div>
  )
}

const APPROVERS = [
  ["ines", "Legal"],
  ["tomas", "Finance"],
  ["priya", "Support"],
] as const

/** The last reviewer answers, and the version publishes. */
function ApproveVisual() {
  return (
    <div className="w-full max-w-[21rem] rounded-(--mkt-radius-frame) bg-(--mkt-frame) text-[14px] leading-6 shadow-(--mkt-frame-shadow)">
      <div className="flex flex-wrap items-center justify-between gap-1 px-3 pt-3.5 pb-3">
        <span className="[font-weight:500]">Returns policy, EU</span>
        <span className="relative inline-grid justify-items-end">
          <SceneMeta className="col-start-1 row-start-1 text-[0.8125rem] motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-0">
            Version 4
          </SceneMeta>
          <span className="col-start-1 row-start-1 rounded-full bg-(--mkt-ink) px-2.5 text-[0.8125rem] leading-6 whitespace-nowrap text-(--mkt-paper) opacity-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-100 group-data-[live]/col:delay-300">
            Published
          </span>
        </span>
      </div>
      {APPROVERS.map(([who, team]) => (
        <div key={who} className="flex flex-wrap items-center gap-2 border-t border-(--mkt-line) px-3 py-2.5">
          <SceneAvatar who={who} className="size-7 text-[0.6875rem]" />
          <span className="flex-1 text-(--mkt-ink-soft)">{team}</span>
          {who === "priya" ? (
            <span className="relative inline-grid justify-items-end">
              <SceneStatus
                status="waiting"
                className="col-start-1 row-start-1 text-[0.875rem] motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-0"
              />
              <SceneStatus
                status="approved"
                className="col-start-1 row-start-1 text-[0.875rem] translate-x-1 opacity-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:translate-x-0 group-data-[live]/col:opacity-100"
              />
            </span>
          ) : (
            <SceneStatus status="approved" className="text-[0.875rem]" />
          )}
        </div>
      ))}
    </div>
  )
}

const VERSIONS = [
  { v: "Version 4", note: <SceneChange from="14 days" to="5 working days" />, why: "" },
  { v: "Version 3", note: "Approved by 3 · 18 Sep", why: "" },
  { v: "Version 2", note: "Approved by 2 · 2 Jun", why: "The team extended holiday returns." },
]

/** The marker travels back a year, and the old reason opens. */
function HistoryVisual() {
  return (
    <div className="w-full max-w-[21rem] rounded-(--mkt-radius-frame) bg-(--mkt-frame) text-[14px] leading-6 shadow-(--mkt-frame-shadow)">
      <div className="px-4 pt-3.5 pb-3 [font-weight:500]">Returns policy, EU</div>
      <ol className="relative m-0 list-none border-t border-(--mkt-line) px-4 pt-3.5 pb-4">
        <span
          aria-hidden="true"
          className="absolute start-[calc(1rem+4.5px)] top-[1.625rem] h-[7.5rem] w-px bg-(--mkt-line-strong)"
        />
        {/* The marker: it rests on the current version and moves to the oldest. */}
        <span
          aria-hidden="true"
          className="absolute start-4 top-[calc(0.875rem+7px)] z-1 size-2.5 rounded-full bg-(--mkt-accent) outline-3 outline-(--mkt-frame) motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-(--mkt-ease) group-data-[live]/col:translate-y-[7.5rem]"
        />
        {VERSIONS.map((item, index) => {
          const last = index === VERSIONS.length - 1
          return (
            <li key={item.v} className="relative flex gap-3.5 pb-4 last:pb-0">
              <span
                aria-hidden="true"
                className="relative mt-[7px] size-2.5 shrink-0 rounded-full border border-(--mkt-ink-faint) bg-(--mkt-frame)"
              />
              <div className="min-w-0">
                <div
                  className={
                    index === 0
                      ? "[font-weight:500] motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:text-(--mkt-ink-soft) group-data-[live]/col:[font-weight:400]"
                      : last
                        ? "text-(--mkt-ink-soft) motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:text-(--mkt-ink) group-data-[live]/col:[font-weight:500]"
                        : "text-(--mkt-ink-soft)"
                  }
                >
                  {item.v}
                </div>
                <div className="text-[0.8125rem] leading-5 text-(--mkt-ink-soft) tabular-nums">{item.note}</div>
                {item.why && (
                  <div className="grid grid-rows-[0fr] opacity-0 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:grid-rows-[1fr] group-data-[live]/col:opacity-100 group-data-[live]/col:delay-300">
                    <span className="min-h-0 overflow-hidden">
                      <span className="mt-2 block rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-2.5 py-1.5 text-[0.8125rem] leading-5 text-(--mkt-accent-ink)">
                        {item.why}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const DEFAULT_FEATURES: ColumnFeature[] = [
  {
    icon: MessageIcon,
    title: "Comments in context",
    description: "Tie feedback to a sentence. The comment closes when you update the wording.",
    visual: <CommentVisual />,
    moment: "Show the sentence change and its comment close",
  },
  {
    icon: FileCheckIcon,
    title: "Version-specific approvals",
    description: "Each approval applies to one draft. A new edit starts a fresh review.",
    visual: <ApproveVisual />,
    moment: "Show the last approval publish version 4",
  },
  {
    icon: HistoryIcon,
    title: "A complete history",
    description: "Revisit any version to see who changed what, when and why.",
    visual: <HistoryVisual />,
    moment: "Show the reason behind version 2",
  },
]

/** Three benefits, each with a small picture of it, for the space right after a hero. */
export function FeaturesOpenColumns({
  title = "Every decision, on the record.",
  description,
  features = DEFAULT_FEATURES,
  id,
  className,
}: FeaturesOpenColumnsProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />
        <ul className="m-0 mt-(--mkt-head-gap) grid grid-cols-1 list-none gap-x-4 gap-y-11 p-0 lg:grid-cols-3 lg:gap-y-6">
          {features.map((feature, index) => (
            <Column key={feature.title} feature={feature} index={index} />
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

const SURFACES = [
  "bg-[#e1edff] dark:bg-[#1c2c43]",
  "bg-[#f2ebe0] dark:bg-[#332b27]",
  "bg-[#e9e6fc] dark:bg-[#2a2942]",
]

function Column({ feature, index }: { feature: ColumnFeature; index: number }) {
  const { icon: Icon, visual, moment, title, description } = feature
  const [live, setLive] = React.useState(false)
  return (
    <li
      data-live={live ? "" : undefined}
      className="group/col min-w-0 lg:row-span-2 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid"
    >
      {visual && (
        <div
          className={cn(
            "relative isolate flex min-h-[21rem] items-center justify-center overflow-hidden rounded-[22px] px-5 py-14 sm:px-8 lg:px-5 xl:px-7",
            SURFACES[index % SURFACES.length]
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-1 bg-[radial-gradient(currentColor_.75px,transparent_.9px)] bg-size-[14px_14px] opacity-[.13] [mask-image:linear-gradient(to_top,black,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            inert
            className={cn(
              "flex w-full min-w-0 justify-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
              !live && "motion-safe:group-hover/col:-translate-y-1"
            )}
          >
            {visual}
          </div>
          <button
            type="button"
            aria-label={moment ?? `Preview ${title}`}
            aria-pressed={live}
            onClick={() => setLive((value) => !value)}
            className="absolute inset-0 flex cursor-pointer items-end justify-end rounded-[inherit] p-3.5 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2"
          >
            <span className="grid size-9 place-items-center rounded-full border border-(--mkt-line) bg-(--mkt-frame) text-(--mkt-ink) shadow-sm motion-safe:transition-transform motion-safe:group-hover/col:scale-105">
              {live ? (
                <RotateCcw aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="ms-0.5 size-4" />
              )}
            </span>
          </button>
        </div>
      )}
      <div className={cn("mx-auto max-w-[30rem] lg:mx-0 lg:pe-4", visual && "mt-5 lg:mt-0")}>
        <div className="flex items-start gap-2.5">
          {!visual && <Icon aria-hidden="true" className="mt-1 size-5 shrink-0" strokeWidth={1.6} />}
          <h3 data-slot="feature-title" className="mkt-title">
            {title}
          </h3>
        </div>
        <p className="mkt-body mt-2 text-(--mkt-ink-soft)">{description}</p>
      </div>
    </li>
  )
}

export type { ColumnFeature, FeaturesOpenColumnsProps }
