"use client"

import * as React from "react"
import { Button } from "@/registry/default/ui/button"
import { ChevronLeft, ChevronRight, Check as CheckIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import type { MarketingImage } from "@/registry/default/marketing/foundation/types"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface TimelineStage {
  name: string
  /** Photograph or work sample for this stage. */
  image?: MarketingImage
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
  /** The week the playhead starts on, counted from one. */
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
    image: { src: "/marketing/courtyard.webp", alt: "An open courtyard and stair seen on a site walk." },
    weeks: 2,
    summary: "We walk the building with the people who work in it, before we draw anything.",
    deliverables: ["A two-page brief we both sign", "Notes and photos from the site walks"],
    people: "Two designers, your director, and whoever answers visitors' questions.",
  },
  {
    name: "Name & identity",
    image: { src: "/marketing/casa.webp", alt: "The new Casa da Vila wordmark on the guest guide." },
    weeks: 4,
    summary: "We test the name and visual identity on real objects, from key cards to a visitor’s map.",
    deliverables: ["A name, checked and cleared", "Wordmark, type and colour", "Ten first applications"],
    people: "Our naming lead and two designers, with you every Thursday.",
  },
  {
    name: "Signs & site",
    image: { src: "/marketing/museum.webp", alt: "The entrance marked in vermilion under the canopy." },
    weeks: 6,
    summary: "We design the signs, map their locations and build the first version of the website.",
    deliverables: ["Sign family and placement plan", "Website design and copy", "A printed sample wall"],
    people: "Three designers and a writer, with your facilities and front-of-house teams.",
  },
  {
    name: "Build",
    image: { src: "/marketing/arcade.webp", alt: "The arcade ready for installation." },
    weeks: 8,
    summary: "The site is built and the signs are made, fitted and checked on the walls.",
    deliverables: ["A website your team can edit", "Signs made and fitted", "Print, ready to reorder"],
    people: "Our developer, a fabricator in Maia, and your facilities team.",
  },
  {
    name: "Opening",
    image: {
      src: "/marketing/hotel.webp",
      alt: "The hotel’s first guests arriving at dusk.",
      position: "65% 50%",
    },
    weeks: 2,
    summary: "We open the finished place with your staff, then fix what the first week shows.",
    deliverables: ["A walk-through with staff", "Fixes from the first week", "A guide for whoever comes next"],
    people: "The whole project team, on site.",
  },
]

/**
 * The project's weeks laid out to scale, with a playhead. Drag anywhere on
 * the timeline, use the arrow keys (Page keys jump a stage), or pick a stage;
 * the deliverables below tick off as the weeks pass.
 */
export function ProcessTimelineScrub({
  title = "From brief to opening.",
  description = "Explore a 22-week project. Drag the marker to see who’s involved and what’s ready each week.",
  stages: supplied = DEFAULT_STAGES,
  defaultWeek = 5,
  footnote,
  id,
  className,
}: ProcessTimelineScrubProps) {
  const stages = supplied.filter((stage) => Number.isSafeInteger(stage.weeks) && stage.weeks > 0)
  if (!stages.length) return null
  return <Timeline {...{ title, description, stages, defaultWeek, footnote, id, className }} />
}

function Timeline({
  title,
  description,
  stages,
  defaultWeek,
  footnote,
  id,
  className,
}: ProcessTimelineScrubProps & { stages: TimelineStage[]; defaultWeek: number }) {
  const titleId = React.useId()
  const detailId = React.useId()
  const total = stages.reduce((sum, stage) => sum + stage.weeks, 0)
  const starts = stages.reduce<number[]>(
    (list, stage, index) => [...list, index === 0 ? 0 : list[index - 1]! + stages[index - 1]!.weeks],
    []
  )
  // Zero-based week index under the playhead, and under the pointer.
  const [selected, setWeek] = React.useState(() =>
    Number.isFinite(defaultWeek) ? Math.min(Math.max(Math.round(defaultWeek) - 1, 0), total - 1) : 0
  )
  const week = Math.min(selected, total - 1)
  const [hover, setHover] = React.useState<number | null>(null)
  const active = Math.max(
    0,
    starts.findLastIndex((start) => start <= week)
  )
  const stage = stages[active]!
  const first = starts[active]! + 1
  const pos = (w: number) => ((w + 0.5) / total) * 100
  const at = pos(week)

  // Each deliverable is due at an even step through its stage.
  const due = (stageIndex: number, item: number) => {
    const s = stages[stageIndex]!
    return starts[stageIndex]! + Math.ceil(((item + 1) * s.weeks) / s.deliverables.length)
  }
  // The list keeps the height of the longest stage, so scrubbing never moves the page.
  const mostDeliverables = Math.max(...stages.map((s) => s.deliverables.length))

  const range = (from: number, to: number) => (from === to ? `Week ${from}` : `Weeks ${from}–${to}`)
  const stride = Math.ceil(total / 100)
  const ticks = Array.from({ length: Math.ceil(total / stride) }, (_, i) => i * stride)
  const ready = stage.deliverables.filter((_, i) => due(active, i) <= week + 1).length

  // The active stage's label steps aside when the playhead would cross it.
  const labelRef = React.useRef<HTMLSpanElement>(null)
  const [nudge, setNudge] = React.useState(0)
  React.useLayoutEffect(() => {
    const label = labelRef.current
    const segment = label?.parentElement
    if (!label || !segment) return
    const place = () => {
      const width = segment.clientWidth
      const x = ((week - first + 1.5) / stage.weeks) * width
      const pad = 10
      const crosses = x > pad - 4 && x < pad + label.offsetWidth + 6
      const shift = crosses && x + pad + label.offsetWidth < width - 4 ? x - 2 : 0
      setNudge(getComputedStyle(segment).direction === "rtl" ? -shift : shift)
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(segment)
    return () => observer.disconnect()
  }, [week, first, stage.weeks])

  const weekAt = (event: React.PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const x = (rtl ? rect.right - event.clientX : event.clientX - rect.left) / rect.width
    return Math.min(total - 1, Math.max(0, Math.floor(x * total)))
  }

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn(
        "[--mkt-accent:#bd3817] [--mkt-accent-ink:#8e2c15] [--mkt-accent-wash:#ffe7db]",
        "dark:[--mkt-accent:#d04927] dark:[--mkt-accent-ink:#ffc3b1] dark:[--mkt-accent-wash:#482419]",
        className
      )}
    >
      <MarketingContainer>
        <SectionHeading
          titleId={titleId}
          title={title}
          description={description}
          align="split"
          className="[&_.mkt-heading]:text-[clamp(2.875rem,5vw,4.75rem)] [&_.mkt-heading]:leading-[1.035] [&_.mkt-heading]:tracking-[-0.033em]"
        />

        <div className="mt-(--mkt-head-gap)">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[0.9375rem] text-(--mkt-ink) tabular-nums [font-weight:550]">
              Stage {active + 1} of {stages.length}
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full [&_svg]:[stroke-width:1.7]"
                aria-label="Previous stage"
                aria-controls={detailId}
                disabled={active === 0}
                onClick={() => setWeek(starts[active - 1]!)}
              >
                <ChevronLeft className="rtl:rotate-180" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-full [&_svg]:[stroke-width:1.7]"
                aria-label="Next stage"
                aria-controls={detailId}
                disabled={active === stages.length - 1}
                onClick={() => setWeek(starts[active + 1]!)}
              >
                <ChevronRight className="rtl:rotate-180" aria-hidden="true" />
              </Button>
            </div>
          </div>
          {/* The playhead's label rides above the timeline and never leaves its edges. */}
          <div aria-hidden="true" className="relative h-9">
            <span
              className="absolute top-0 flex h-7 max-w-full rtl:[--sign:1] [--sign:-1] items-center gap-1.5 rounded-full bg-(--mkt-accent) px-3 text-[0.8125rem] leading-none whitespace-nowrap text-white tabular-nums [font-weight:500] motion-safe:transition-[inset-inline-start,transform] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
              style={{ insetInlineStart: `${at}%`, transform: `translateX(calc(var(--sign) * ${at}%))` }}
            >
              Week {week + 1}
              <span className="opacity-70 [font-weight:400]">of {total}</span>
              <span className="truncate opacity-80 [font-weight:400] lg:hidden">· {stage.name}</span>
            </span>
          </div>

          <div className="relative">
            {/* The whole timeline is the slider: press anywhere to move the playhead there. */}
            <input
              type="range"
              min={0}
              max={total - 1}
              step={1}
              value={week}
              onChange={(event) => setWeek(Number(event.target.value))}
              onPointerMove={(event) => event.pointerType === "mouse" && setHover(weekAt(event))}
              onPointerLeave={() => setHover(null)}
              onKeyDown={(event) => {
                // Page keys move a whole stage.
                if (event.key === "PageDown" || event.key === "PageUp") {
                  event.preventDefault()
                  const next =
                    event.key === "PageDown" ? active + 1 : week > starts[active]! ? active : active - 1
                  if (next >= 0 && next < stages.length) setWeek(starts[next]!)
                  else if (next < 0) setWeek(0)
                }
              }}
              aria-label="Project week"
              aria-valuetext={`Week ${week + 1} of ${total}, ${stage.name}`}
              aria-controls={detailId}
              className={cn(
                "peer absolute inset-0 z-10 m-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0 outline-none",
                "[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none",
                "[&::-moz-range-track]:h-full [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0"
              )}
            />

            {/* Stages, drawn to scale. The one under the playhead fills as the weeks pass. */}
            <div aria-hidden="true" className="flex gap-0.5">
              {stages.map((item, index) => {
                const on = index === active
                const past = index < active
                const fill = on ? ((week - starts[index]! + 0.5) / item.weeks) * 100 : 0
                return (
                  <span
                    key={item.name}
                    style={{ flexGrow: item.weeks, flexBasis: 0 }}
                    className={cn(
                      "relative h-14 min-w-0 overflow-hidden rounded-md lg:h-[5rem]",
                      "motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      on
                        ? "bg-(--mkt-accent-wash)"
                        : past
                          ? "bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_7%)]"
                          : "bg-(--mkt-wash)"
                    )}
                  >
                    {on && (
                      <span
                        className="absolute inset-y-0 start-0 bg-[color-mix(in_oklch,var(--mkt-accent)_14%,transparent)] motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
                        style={{ width: `${fill}%` }}
                      />
                    )}
                    {/* A one-week stage is narrow, so its label may wrap. */}
                    <span
                      ref={on ? labelRef : undefined}
                      className="absolute start-2.5 top-3 hidden max-w-[calc(100%-1.25rem)] flex-col gap-0.5 [overflow-wrap:anywhere] lg:flex motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
                      style={on && nudge ? { translate: `${nudge}px 0` } : undefined}
                    >
                      <span
                        className={cn(
                          "text-[0.9375rem] leading-5 tracking-[-0.012em] [font-weight:500]",
                          on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink)"
                        )}
                      >
                        {item.name}
                      </span>
                      <span className={cn("mkt-meta tabular-nums", on && "text-(--mkt-accent-ink)")}>
                        {item.weeks === 1 ? "1 wk" : `${item.weeks} wks`}
                      </span>
                    </span>
                    {/* On a phone the segments carry their length only; the label names the stage. */}
                    <span
                      className={cn(
                        "absolute bottom-2 start-2 text-[0.75rem] leading-none tabular-nums lg:hidden",
                        on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {item.weeks}
                    </span>
                  </span>
                )
              })}
            </div>

            {/* One tick a week, a longer one every four, and the playhead's knob. */}
            <div aria-hidden="true" className="relative h-7">
              <div className="absolute inset-0 flex">
                {ticks.map((i) => (
                  <span key={i} className="absolute" style={{ insetInlineStart: `${pos(i)}%` }}>
                    <span
                      className={cn(
                        "absolute top-2 start-1/2 w-px -translate-x-1/2 rtl:translate-x-1/2",
                        i % (4 * stride) === 0 ? "h-3 bg-(--mkt-ink-faint)" : "h-1.5 bg-(--mkt-line-strong)"
                      )}
                    />
                  </span>
                ))}
              </div>
            </div>
            <div aria-hidden="true" className="mkt-meta relative h-5 tabular-nums">
              {ticks
                .filter((i) => i % (4 * stride) === 0)
                .map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "absolute -translate-x-1/2 rtl:translate-x-1/2",
                      i % (8 * stride) !== 0 && "max-sm:hidden"
                    )}
                    style={{ insetInlineStart: `${pos(i)}%` }}
                  >
                    {i + 1}
                  </span>
                ))}
            </div>

            {/* A faint line where the pointer would put the playhead. */}
            {hover !== null && hover !== week && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 bottom-12 w-px -translate-x-1/2 rtl:translate-x-1/2 bg-(--mkt-ink-faint)"
                style={{ insetInlineStart: `${pos(hover)}%` }}
              />
            )}

            {/* The playhead: a line through the stages, ending in a knob that shows focus. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 bottom-12 w-0.5 -translate-x-1/2 rtl:translate-x-1/2 bg-(--mkt-accent) motion-safe:transition-[inset-inline-start] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
              style={{ insetInlineStart: `${at}%` }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[2.5625rem] size-3.5 -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-(--mkt-accent) shadow-[0_0_0_3px_var(--mkt-paper)] peer-focus-visible:[outline:var(--hui-focus-ring)] peer-focus-visible:outline-offset-2 motion-safe:transition-[inset-inline-start] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
              style={{ insetInlineStart: `${at}%` }}
            />
          </div>

          {/* On a phone the stages are named here, and each one jumps the playhead. */}
          <ul className="m-0 mt-5 flex list-none flex-wrap gap-1.5 p-0 lg:hidden">
            {stages.map((item, index) => {
              const on = index === active
              return (
                <li key={item.name} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-controls={detailId}
                    onClick={() => setWeek(starts[index]!)}
                    className={cn(
                      "flex min-h-9 max-w-full cursor-pointer items-center py-2 text-start [overflow-wrap:anywhere] gap-1.5 rounded-full border-0 px-3.5 text-[0.875rem] leading-none outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) pointer-coarse:min-h-10",
                      on
                        ? "bg-(--mkt-accent-wash) text-(--mkt-accent-ink) [font-weight:500]"
                        : "bg-(--mkt-wash) text-(--mkt-ink) hover:bg-(--mkt-line-strong)"
                    )}
                  >
                    {item.name}
                    <span className={cn("tabular-nums", on ? "opacity-75" : "text-(--mkt-ink-soft)")}>
                      {item.weeks}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* What the stage under the playhead is, and what the client has by now. */}
          <div
            id={detailId}
            aria-live="polite"
            className="mt-8 grid items-center gap-x-8 gap-y-6 lg:grid-cols-12"
          >
            {stage.image && (
              <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-(--mkt-wash) lg:col-span-3 lg:aspect-[5/6]">
                <ThemedImage key={stage.name} image={stage.image} className="mkt-swap" />
              </div>
            )}
            {/* Every stage sits in one cell, so the column is as tall as the longest. */}
            <div className={cn("grid", stage.image ? "lg:col-span-4" : "lg:col-span-6")}>
              {stages.map((item, index) => {
                const shown = index === active
                const from = starts[index]! + 1
                return (
                  <div
                    key={item.name}
                    aria-hidden={!shown || undefined}
                    className={cn("[grid-area:1/1]", !shown && "invisible")}
                  >
                    <h3
                      className={cn(
                        "mkt-heading m-0 text-[clamp(1.75rem,2.5vw,2.125rem)] tracking-[-0.02em] text-(--mkt-ink)",
                        shown && "mkt-swap"
                      )}
                    >
                      {item.name}
                    </h3>
                    <p className="mkt-meta mt-2 text-(--mkt-accent-ink) tabular-nums [font-weight:550]">
                      {range(from, from + item.weeks - 1)}
                    </p>
                    <p className="mkt-body mt-4 max-w-[32rem]">{item.summary}</p>
                    <p className="mkt-meta mt-5 text-(--mkt-ink) [font-weight:550]">Project team</p>
                    <p className="mkt-body mt-1.5 max-w-[32rem]">{item.people}</p>
                  </div>
                )
              })}
            </div>

            <div
              className={cn(
                "rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-4 sm:p-6",
                stage.image ? "lg:col-span-5" : "lg:col-span-6"
              )}
            >
              <div className="mkt-meta flex flex-wrap items-center justify-between gap-2">
                <p className="m-0 [font-weight:500] text-(--mkt-ink)">Deliverables</p>
                {stage.deliverables.length > 0 && (
                  <span className="inline-flex items-center gap-2 text-(--mkt-ink-soft) tabular-nums">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-16 overflow-hidden rounded-full bg-(--mkt-line)"
                    >
                      <span
                        className="block h-full rounded-full bg-(--mkt-accent) motion-safe:transition-[width]"
                        style={{ width: `${(100 * ready) / stage.deliverables.length}%` }}
                      />
                    </span>
                    {ready} of {stage.deliverables.length} ready
                  </span>
                )}
              </div>
              <ul
                className="m-0 mt-3 list-none p-0"
                key={stage.name}
                style={{ minHeight: `${mostDeliverables * 3.3125}rem` }}
              >
                {stage.deliverables.map((item, i) => {
                  const when = due(active, i)
                  const done = when <= week + 1
                  return (
                    <li
                      key={item}
                      className="mkt-swap flex items-center gap-2.5 border-t border-(--mkt-line) py-3.5 first:border-t-0"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-5 shrink-0 place-items-center rounded-full motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          done
                            ? "bg-(--mkt-accent) text-white"
                            : "shadow-[inset_0_0_0_1px_var(--mkt-line-strong)]"
                        )}
                      >
                        <CheckIcon
                          className={cn(
                            "size-3 motion-safe:transition-[opacity,scale] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                            done ? "scale-100 opacity-100" : "scale-50 opacity-0"
                          )}
                          strokeWidth={2.5}
                        />
                      </span>
                      <span
                        className={cn(
                          "min-w-0 flex-1 text-[0.9375rem] leading-6 [overflow-wrap:anywhere] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          done ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                        )}
                      >
                        {item}
                        <span className="sr-only">{done ? ", ready" : `, due week ${when}`}</span>
                      </span>
                      <span aria-hidden="true" className="mkt-meta shrink-0 text-xs tabular-nums">
                        {done ? "Ready" : `Week ${when}`}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          {footnote && <p className="mkt-meta mt-12">{footnote}</p>}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ProcessTimelineScrubProps, TimelineStage }
