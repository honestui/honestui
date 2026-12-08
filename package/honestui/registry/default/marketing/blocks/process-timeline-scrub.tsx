"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface TimelineStage {
  name: string
  /** Whole weeks. Segments are drawn in proportion. */
  weeks: number
  /** One sentence on what happens. */
  summary: string
  /** What the client has at the end of the stage. */
  deliverables: string[]
  /** Who is in the room, on both sides. */
  people: string
}

interface ProcessTimelineScrubProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three to six, in order. */
  stages?: TimelineStage[]
  /** The week the handle starts on, counted from one. */
  defaultWeek?: number
  /** Shown under the timeline. Pass null to leave it out. */
  footnote?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_STAGES: TimelineStage[] = [
  {
    name: "Listen",
    weeks: 2,
    summary: "We walk the building with the people who work in it, before we draw anything.",
    deliverables: ["A two-page brief we both sign", "Notes and photos from the site walks"],
    people: "Two designers, your director, and whoever answers visitors' questions.",
  },
  {
    name: "Name & identity",
    weeks: 4,
    summary: "A name if you need one, then the mark, the type and the colours that carry it.",
    deliverables: ["A name, checked and cleared", "Wordmark, type and colour", "Ten first applications"],
    people: "Our naming lead and two designers, with you every Thursday.",
  },
  {
    name: "Signs & site",
    weeks: 6,
    summary: "The sign family and where every sign goes, and the website designed alongside it.",
    deliverables: ["Sign family and placement plan", "Website design and copy", "A printed sample wall"],
    people: "Three designers and a writer, with your facilities and front-of-house teams.",
  },
  {
    name: "Build",
    weeks: 8,
    summary: "The site is built and the signs are made, fitted and checked on the walls.",
    deliverables: ["A website your team can edit", "Signs made and fitted", "Print, ready to reorder"],
    people: "Our developer, a fabricator in Maia, and your facilities team.",
  },
  {
    name: "Open day",
    weeks: 1,
    summary: "We walk the finished place with your staff and fix what the first week shows.",
    deliverables: ["A walk-through with staff", "Fixes from the first week", "A guide for whoever comes next"],
    people: "The whole project team, on site.",
  },
]

const THUMB = 20

/**
 * The project's weeks laid out to scale. Drag the handle, use the arrow keys,
 * or pick a stage; the details below follow the week under the handle.
 */
export function ProcessTimelineScrub({
  title = "How a project runs.",
  description = "About five months from the first site walk to the open day. Drag through it to see what happens when, and who is in the room.",
  stages = DEFAULT_STAGES,
  defaultWeek = 5,
  footnote = "A typical museum project. Yours will have its own schedule.",
  id,
  className,
}: ProcessTimelineScrubProps) {
  const titleId = React.useId()
  const detailId = React.useId()
  const total = stages.reduce((sum, stage) => sum + stage.weeks, 0)
  const starts = stages.reduce<number[]>(
    (list, stage, index) => [...list, index === 0 ? 0 : list[index - 1]! + stages[index - 1]!.weeks],
    []
  )
  // Zero-based week index under the handle.
  const [week, setWeek] = React.useState(Math.min(Math.max(defaultWeek - 1, 0), total - 1))
  const active = Math.max(
    0,
    starts.findLastIndex((start) => start <= week)
  )
  const stage = stages[active]!
  const first = starts[active]! + 1
  const last = starts[active]! + stage.weeks
  const at = ((week + 0.5) / total) * 100

  const range = (from: number, to: number) => (from === to ? `Week ${from}` : `Weeks ${from}–${to}`)
  const ticks = Array.from({ length: total }, (_, i) => i)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <div className="mt-(--mkt-head-gap)">
          <div className="relative">
            {/* Stages, drawn to scale. Each one jumps the handle to its first week. */}
            <div className="flex gap-0.5">
              {stages.map((item, index) => {
                const on = index === active
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={on}
                    aria-controls={detailId}
                    onClick={() => setWeek(starts[index]!)}
                    style={{ flexGrow: item.weeks, flexBasis: 0 }}
                    className={cn(
                      "group/stage relative min-w-0 cursor-pointer rounded-(--mkt-radius-control) border-0 px-0 text-left outline-none focus-visible:z-10 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2",
                      "h-11 lg:h-[5.5rem] motion-safe:transition-colors motion-safe:duration-300",
                      on ? "bg-(--mkt-accent-wash)" : "bg-(--mkt-wash) hover:bg-(--mkt-line-strong)"
                    )}
                  >
                    <span className="sr-only">
                      {item.name}, {item.weeks === 1 ? "1 week" : `${item.weeks} weeks`}
                    </span>
                    {/* A one-week stage is narrow, so its label may wrap. */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 top-3 hidden flex-col gap-0.5 [overflow-wrap:break-word] lg:flex"
                    >
                      <span
                        className={cn(
                          "text-[0.9375rem] leading-5 tracking-[-0.012em] [font-weight:500]",
                          on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink)"
                        )}
                      >
                        {item.name}
                      </span>
                      <span
                        className={cn(
                          "mkt-meta tabular-nums",
                          on && "text-(--mkt-accent-ink)"
                        )}
                      >
                        {item.weeks === 1 ? "1 wk" : `${item.weeks} wks`}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            {/* The scrubber: one tick a week, a longer one every four. */}
            <div className="relative h-12">
              <div aria-hidden="true" className="absolute inset-0 flex">
                {ticks.map((i) => (
                  <span key={i} className="relative flex-1">
                    <span
                      className={cn(
                        "absolute top-0 left-1/2 w-px -translate-x-1/2",
                        i % 4 === 0 ? "h-3.5 bg-(--mkt-ink-faint)" : "h-2 bg-(--mkt-line-strong)"
                      )}
                    />
                  </span>
                ))}
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 h-2.5 w-0.5 -translate-x-1/2 bg-(--mkt-accent)"
                style={{ left: `${at}%` }}
              />
              <input
                type="range"
                min={0}
                max={total - 1}
                step={1}
                value={week}
                onChange={(event) => setWeek(Number(event.target.value))}
                onKeyDown={(event) => {
                  // Page keys move a whole stage.
                  if (event.key === "PageDown" || event.key === "PageUp") {
                    event.preventDefault()
                    const next = event.key === "PageDown" ? active + 1 : active - 1
                    if (next >= 0 && next < stages.length) setWeek(starts[next]!)
                    else if (next < 0) setWeek(0)
                  }
                }}
                aria-label="Project week"
                aria-valuetext={`Week ${week + 1} of ${total}, ${stage.name}`}
                className={cn(
                  "absolute top-0 m-0 h-full cursor-ew-resize appearance-none bg-transparent outline-none",
                  "[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-runnable-track]:bg-transparent",
                  "[&::-moz-range-track]:bg-transparent",
                  "[&::-webkit-slider-thumb]:mt-2.5 [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-(--mkt-paper) [&::-webkit-slider-thumb]:bg-(--mkt-accent) [&::-webkit-slider-thumb]:shadow-[0_0_0_0.5px_var(--mkt-line-strong)]",
                  "[&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-(--mkt-paper) [&::-moz-range-thumb]:bg-(--mkt-accent)",
                  "focus-visible:[&::-webkit-slider-thumb]:[outline:var(--hui-focus-ring)] focus-visible:[&::-moz-range-thumb]:[outline:var(--hui-focus-ring)]"
                )}
                // The thumb's center sits on the middle of its week.
                style={{
                  left: `calc(${50 / total}% - ${THUMB / 2}px)`,
                  width: `calc(${100 - 100 / total}% + ${THUMB}px)`,
                }}
              />
            </div>

            <div aria-hidden="true" className="mkt-meta relative h-5 tabular-nums">
              {ticks
                .filter((i) => i % 4 === 0)
                .map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "absolute",
                      i === 0 ? "" : "-translate-x-1/2",
                      i % 8 !== 0 && "max-sm:hidden"
                    )}
                    style={{ left: i === 0 ? 0 : `${((i + 0.5) / total) * 100}%` }}
                  >
                    {i === 0 ? "Week 1" : i + 1}
                  </span>
                ))}
            </div>
          </div>

          {/* What the stage under the handle is. */}
          <p className="mkt-meta mt-[clamp(2.5rem,1.75rem+2.5vw,4rem)] tabular-nums">
            Week {week + 1} of {total}
          </p>
          <div
            id={detailId}
            aria-live="polite"
            className="mt-3 grid gap-x-(--mkt-column-gap) gap-y-8 border-t-[0.5px] border-(--mkt-line-strong) pt-7 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <div>
                <h3
                  key={stage.name}
                  className="mkt-heading mkt-swap mt-2 text-(--mkt-ink)"
                >
                  {stage.name}
                </h3>
                <p className="mkt-lead mt-2 tabular-nums">
                  {range(first, last)} · {stage.weeks === 1 ? "1 week" : `${stage.weeks} weeks`}
                </p>
                <p className="mkt-body mt-5 max-w-[32rem]">{stage.summary}</p>
              </div>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:col-span-7" key={stage.name}>
              <div className="mkt-swap">
                <p className="mkt-meta [font-weight:500] text-(--mkt-ink)">What you get</p>
                <ul className="m-0 mt-3 list-none p-0">
                  {stage.deliverables.map((item) => (
                    <li
                      key={item}
                      className="border-t-[0.5px] border-(--mkt-line) py-2.5 text-[1rem] leading-6 text-(--mkt-ink) first:border-t-0 first:pt-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mkt-swap">
                <p className="mkt-meta [font-weight:500] text-(--mkt-ink)">Who&apos;s involved</p>
                <p className="mkt-body mt-3">{stage.people}</p>
              </div>
            </div>
          </div>
          {footnote && <p className="mkt-meta mt-10">{footnote}</p>}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ProcessTimelineScrubProps, TimelineStage }
