"use client"

import * as React from "react"
import {
  FileCheck as FileCheckIcon,
  History as HistoryIcon,
  MessageSquare as MessageIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import {
  SceneAvatar,
  SceneChange,
  SceneMeta,
  SceneStatus,
} from "@/registry/default/marketing/scenes/parts"

interface ColumnFeature {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  title: string
  description: string
  /** A small picture of the feature. Without one, the icon stands alone. */
  visual?: React.ReactNode
  /**
   * What the picture shows when it plays, read to screen readers on its
   * button, such as "Show the comment closing". The picture plays while its
   * column is hovered or focused, and stays played after a tap or click.
   */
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


/* Small pictures of each benefit, drawn from the same scene parts as the
   larger product frames, so the section reads as the product. Each one has a
   resting state and one small moment, played while its column is hovered or
   focused: the classes keyed to `group-data-[live]/col` describe that moment. */

/** The sentence changes, and the comment about it closes. */
function CommentVisual() {
  return (
    <div className="w-full max-w-[21rem] text-[0.9375rem] leading-[1.65] text-(--mkt-ink)">
      <p className="m-0">
        Customers can return unworn items within{" "}
        <span className="relative inline-grid">
          <span
            className="col-start-1 row-start-1 rounded-(--hui-radius-1) bg-[color-mix(in_oklch,var(--hui-attention-9)_28%,transparent)] px-1 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-0"
          >
            45 days
          </span>
          <span
            className="col-start-1 row-start-1 rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-1 whitespace-nowrap text-(--mkt-accent-ink) underline decoration-1 underline-offset-[3px] opacity-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-100"
          >
            60 days
          </span>
        </span>{" "}
        of delivery.
      </p>
      <div className="relative mt-4 ms-2 sm:ms-6 md:ms-2 lg:ms-6 h-[5.5rem]">
        <div
          className="absolute inset-x-0 top-0 flex gap-3 rounded-(--mkt-radius-frame) bg-(--mkt-frame) p-3.5 shadow-(--mkt-frame-shadow) motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:-translate-y-1 group-data-[live]/col:scale-[0.97] group-data-[live]/col:opacity-0"
        >
          <SceneAvatar who="tomas" className="size-8 text-[0.6875rem]" />
          <div className="min-w-0 leading-6">
            <div className="flex items-baseline gap-2">
              <span className="[font-weight:500]">Tomás</span>
              <SceneMeta className="text-[0.8125rem] tabular-nums">9:42</SceneMeta>
            </div>
            <p className="m-0 text-(--mkt-ink-soft)">Is 45 enough for gifts?</p>
          </div>
        </div>
        <div
          className="absolute start-0 top-3 flex max-w-full translate-y-1 items-center gap-2 rounded-full bg-(--mkt-frame) py-1 ps-1 pe-3.5 opacity-0 border border-(--mkt-line-strong) motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:translate-y-0 group-data-[live]/col:opacity-100 group-data-[live]/col:delay-150"
        >
          <SceneAvatar who="tomas" className="size-6 opacity-70" />
          <span className="text-[0.8125rem] leading-4 text-(--mkt-ink-soft)">
            Closed · the sentence changed
          </span>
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
    <div className="w-full max-w-[21rem] rounded-(--mkt-radius-frame) bg-(--mkt-frame) text-[0.9375rem] leading-6 shadow-(--mkt-frame-shadow)">
      <div className="flex flex-wrap items-center justify-between gap-1 px-3 pt-3.5 pb-3">
        <span className="[font-weight:500]">Returns policy, EU</span>
        <span className="relative inline-grid justify-items-end">
          <SceneMeta className="col-start-1 row-start-1 text-[0.8125rem] motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-0">
            Version 4
          </SceneMeta>
          <span
            className="col-start-1 row-start-1 rounded-full bg-(--mkt-ink) px-2.5 text-[0.8125rem] leading-6 whitespace-nowrap text-(--mkt-paper) opacity-0 motion-safe:transition-all motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:opacity-100 group-data-[live]/col:delay-300"
          >
            v4 published
          </span>
        </span>
      </div>
      {APPROVERS.map(([who, team]) => (
        <div
          key={who}
          className="flex flex-wrap items-center gap-2 border-t border-(--mkt-line) px-3 py-2.5"
        >
          <SceneAvatar who={who} className="size-8 text-[0.6875rem]" />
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
  { v: "Version 2", note: "Approved by 2 · 2 Jun", why: "Why: the EU rule changed in May" },
]

/** The marker travels back a year, and the old reason opens. */
function HistoryVisual() {
  return (
    <div className="w-full max-w-[21rem] rounded-(--mkt-radius-frame) bg-(--mkt-frame) text-[0.9375rem] leading-6 shadow-(--mkt-frame-shadow)">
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
                <div
                  className="grid grid-rows-[0fr] opacity-0 motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-data-[live]/col:grid-rows-[1fr] group-data-[live]/col:opacity-100 group-data-[live]/col:delay-300"
                >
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
    title: "Talk where the words are",
    description:
      "Comments attach to the sentence they are about and close when that sentence changes.",
    visual: <CommentVisual />,
    moment: "Show the sentence change and its comment close",
  },
  {
    icon: FileCheckIcon,
    title: "Approve one exact version",
    description:
      "A yes belongs to the text you read. If the text changes, Recto asks you again.",
    visual: <ApproveVisual />,
    moment: "Show the last approval publish version 4",
  },
  {
    icon: HistoryIcon,
    title: "Trace it a year later",
    description:
      "Every version stays, with the names, dates and reasons that led to the next one.",
    visual: <HistoryVisual />,
    moment: "Show the reason behind version 2",
  },
]

/** Three benefits, each with a small picture of it, for the space right after a hero. */
export function FeaturesOpenColumns({
  title = "Fewer threads, one answer.",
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
        <ul className="m-0 mt-(--mkt-head-gap) grid grid-cols-1 list-none gap-y-14 p-0 md:grid-cols-3 md:gap-0">
          {features.map((feature) => (
            <Column key={feature.title} feature={feature} />
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

function Column({ feature }: { feature: ColumnFeature }) {
  const { icon: Icon, visual, moment, title, description } = feature
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  const root = React.useRef<HTMLLIElement>(null)
  const live = hovered || focused || pinned

  // Without hover, each picture plays once as it comes fully into view.
  React.useEffect(() => {
    const node = root.current
    if (!node || !visual || !window.matchMedia("(hover: none)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let timer = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        timer = window.setTimeout(() => setPinned(true), 500)
        observer.disconnect()
      },
      { threshold: 0.9 }
    )
    observer.observe(node.firstElementChild ?? node)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [visual])

  return (
    <li
      ref={root}
      data-live={live ? "" : undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="group/col flex min-w-0 flex-col md:row-span-2 md:grid md:grid-cols-1 md:grid-rows-subgrid md:gap-y-0"
    >
      {/* On wider screens the three pictures join into one band, so the
          section reads as one product strip with three captions under it. */}
      {visual ? (
        <button
          type="button"
          aria-pressed={pinned}
          aria-label={moment ?? `Play the picture for ${title}`}
          onClick={() => setPinned((value) => !value)}
          onFocus={(event) => setFocused(event.currentTarget.matches(":focus-visible"))}
          onBlur={() => setFocused(false)}
          className={cn(
            "flex min-h-[18rem] cursor-pointer items-center justify-center overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash) px-4 sm:px-6 md:px-3 py-10 text-left outline-none select-none focus-visible:z-1 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2",
            "md:min-h-[clamp(22rem,16rem+8vw,26rem)] md:rounded-none md:group-first/col:rounded-s-(--mkt-radius-panel) md:group-last/col:rounded-e-(--mkt-radius-panel) lg:px-[clamp(1.5rem,0.5rem+2vw,3rem)]",
            "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) md:group-data-[live]/col:bg-[color-mix(in_oklch,var(--mkt-ink)_4%,var(--mkt-wash))]"
          )}
        >
          <span aria-hidden="true" className="flex w-full min-w-0 justify-center">
            {visual}
          </span>
        </button>
      ) : null}
      <div className={cn(visual && "mt-6 md:mt-8", "md:pe-(--mkt-column-gap)")}>
        {/* With a picture the icon would only repeat it, so it shows alone. */}
        <div className="flex items-start gap-2.5">
          {!visual && (
            <Icon aria-hidden="true" className="mt-[0.2em] size-5 shrink-0 text-(--mkt-ink)" strokeWidth={1.5} />
          )}
          <h3 data-slot="feature-title" className="mkt-title text-(--mkt-ink)">
            {title}
          </h3>
        </div>
        <p className="mkt-body mt-2.5 max-w-[22rem]">{description}</p>
      </div>
    </li>
  )
}

export type { ColumnFeature, FeaturesOpenColumnsProps }
