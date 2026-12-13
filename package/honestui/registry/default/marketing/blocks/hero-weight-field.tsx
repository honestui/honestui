"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"

interface HeroWeightFieldProps {
  /** Set very large. Letters near the pointer grow heavier. */
  title?: string
  description?: React.ReactNode
  links?: MarketingLink[]
  /** Small facts between two rules, such as a place and a year. */
  caption?: string[]
  /** The resting weight, from 100 to 900. */
  baseWeight?: number
  /** The weight right under the pointer, from 100 to 900. */
  peakWeight?: number
  /** How far the pointer reaches, as a share of the headline's width. */
  reach?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "See the work", href: "#work" },
  { label: "Write to the studio", href: "#contact" },
]

const DEFAULT_CAPTION: string[] = []

const smooth = (t: number) => t * t * (3 - 2 * t)

/** The idle pass: a pause after load, the time per line, and the rest between passes. */
const IDLE_DELAY = 900
const IDLE_LINE = 2600
const IDLE_REST = 2400

/**
 * A very large headline. Each letter takes its weight from the pointer's
 * distance, so the line thickens where you look. While nobody points, a slow
 * pass reads the headline line by line. A finger drags the same field. Reduced
 * motion keeps the resting weight.
 */
export function HeroWeightField({
  title = "Signs, names and pages for places people return to.",
  description = "Ferrow is a studio of nine in Porto. We make identities, wayfinding and websites for museums, hotels and towns.",
  links = DEFAULT_LINKS,
  caption = DEFAULT_CAPTION,
  baseWeight = 400,
  peakWeight = 800,
  reach = 0.25,
  id,
  className,
}: HeroWeightFieldProps) {
  const titleId = React.useId()
  const words = React.useMemo(() => title.split(/\s+/).filter(Boolean), [title])

  const fieldRef = React.useRef<HTMLDivElement>(null)
  const ghostRef = React.useRef<HTMLSpanElement>(null)
  const placedRef = React.useRef<HTMLSpanElement>(null)
  // Where each word starts a new line, set at the heaviest weight.
  const [lines, setLines] = React.useState<number[][] | null>(null)

  const centers = React.useRef<{ x: number; y: number }[]>([])
  const weights = React.useRef<number[]>([])
  const lineCenters = React.useRef<number[]>([])
  const readoutRef = React.useRef<HTMLSpanElement>(null)
  const meterRef = React.useRef<HTMLSpanElement>(null)
  const pointer = React.useRef<{ x: number; y: number } | null>(null)
  const frame = React.useRef<number | null>(null)

  // Lines are measured on an invisible copy at the peak weight, then fixed,
  // so a heavier word can never push another one to the next line.
  React.useLayoutEffect(() => {
    const ghost = ghostRef.current
    const placed = placedRef.current
    const field = fieldRef.current
    if (!ghost || !placed || !field) return

    const measure = () => {
      // Lines break where the heaviest weight would, so no line can outgrow the column.
      const spans = Array.from(ghost.querySelectorAll<HTMLElement>("[data-word]"))
      const grouped: number[][] = []
      let top: number | null = null
      spans.forEach((span, index) => {
        if (top === null || Math.abs(span.offsetTop - top) > 2) {
          grouped.push([])
          top = span.offsetTop
        }
        grouped[grouped.length - 1].push(index)
      })
      setLines((current) =>
        current && JSON.stringify(current) === JSON.stringify(grouped) ? current : grouped,
      )

      // Letter positions come from the same lines at the resting weight.
      const origin = field.getBoundingClientRect()
      lineCenters.current = Array.from(placed.querySelectorAll<HTMLElement>("[data-line]")).map(
        (line) => {
          const box = line.getBoundingClientRect()
          return box.top - origin.top + box.height / 2
        },
      )
      centers.current = Array.from(placed.querySelectorAll<HTMLElement>("[data-letter]")).map(
        (letter) => {
          const box = letter.getBoundingClientRect()
          return {
            x: box.left - origin.left + box.width / 2,
            y: box.top - origin.top + box.height / 2,
          }
        },
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(field)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [words, lines])

  React.useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    // A new render drew every letter at the resting weight.
    weights.current = []
    const letters = Array.from(field.querySelectorAll<HTMLElement>("[data-live]"))
    let visible = true
    // While nobody points, a slow pass reads the headline line by line.
    let idleSince = performance.now()

    const idleTarget = (now: number) => {
      const rows = lineCenters.current
      if (!rows.length || reduce.matches || !visible || document.hidden) return null
      const elapsed = now - idleSince - IDLE_DELAY
      if (elapsed < 0) return null
      const cycle = rows.length * IDLE_LINE + IDLE_REST
      const t = elapsed % cycle
      const row = Math.floor(t / IDLE_LINE)
      if (row >= rows.length) return null
      const progress = (t - row * IDLE_LINE) / IDLE_LINE
      const width = field.clientWidth
      const x = -0.2 * width + progress * 1.4 * width
      return { x: row % 2 === 0 ? x : width - x, y: rows[row] }
    }

    const tick = (now: number) => {
      frame.current = null
      const radius = Math.max(field.clientWidth * reach, 1)
      const idle = pointer.current ? null : idleTarget(now)
      const target = pointer.current ?? idle
      let moving = false
      let heaviest = baseWeight

      letters.forEach((letter, index) => {
        const center = centers.current[index]
        let goal = baseWeight
        if (target && center) {
          const distance = Math.hypot(center.x - target.x, (center.y - target.y) * 1.2)
          goal = baseWeight + (peakWeight - baseWeight) * smooth(Math.max(0, 1 - distance / radius))
        }
        const current = weights.current[index] ?? baseWeight
        const next = current + (goal - current) * (idle ? 0.12 : 0.2)
        const settled = Math.abs(goal - next) < 0.5
        const value = settled ? goal : next
        if (!settled) moving = true
        if (Math.round(value) !== Math.round(current)) {
          letter.style.fontWeight = String(Math.round(value))
        }
        weights.current[index] = value
        heaviest = Math.max(heaviest, value)
      })

      if (readoutRef.current) readoutRef.current.textContent = String(Math.round(heaviest))
      if (meterRef.current) {
        const span = Math.max(peakWeight - baseWeight, 1)
        meterRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (heaviest - baseWeight) / span))})`
      }

      // The idle pass keeps the loop alive; otherwise it stops once settled.
      const idleRunning =
        !pointer.current &&
        !reduce.matches &&
        visible &&
        !document.hidden &&
        lineCenters.current.length > 0
      if (moving || idleRunning) frame.current = requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (frame.current === null) frame.current = requestAnimationFrame(tick)
    }

    const point = (event: PointerEvent) => {
      const box = field.getBoundingClientRect()
      pointer.current = {
        x: event.clientX - box.left,
        y: event.clientY - box.top,
      }
      schedule()
    }
    const onMove = (event: PointerEvent) => {
      if (reduce.matches) return
      // Touch only counts while the finger is down on the headline.
      if (event.pointerType !== "mouse" && event.buttons === 0) return
      point(event)
    }
    const onDown = (event: PointerEvent) => {
      if (reduce.matches || event.pointerType === "mouse") return
      point(event)
    }
    const onLeave = () => {
      pointer.current = null
      idleSince = performance.now()
      schedule()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) schedule()
    })
    observer.observe(field)

    field.addEventListener("pointermove", onMove)
    field.addEventListener("pointerdown", onDown)
    field.addEventListener("pointerleave", onLeave)
    field.addEventListener("pointerup", onLeave)
    field.addEventListener("pointercancel", onLeave)
    schedule()
    return () => {
      observer.disconnect()
      field.removeEventListener("pointermove", onMove)
      field.removeEventListener("pointerdown", onDown)
      field.removeEventListener("pointerleave", onLeave)
      field.removeEventListener("pointerup", onLeave)
      field.removeEventListener("pointercancel", onLeave)
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
    }
  }, [baseWeight, peakWeight, reach, lines])

  const renderWord = (wordIndex: number) => (
    <span key={wordIndex} className="inline-block whitespace-nowrap">
      {Array.from(words[wordIndex]).map((char, charIndex) => (
        <span key={charIndex} data-live="" style={{ fontWeight: baseWeight }}>
          {char}
        </span>
      ))}
    </span>
  )

  const headline =
    "m-0 -ms-[0.05em] font-(family-name:--mkt-font-display) text-[clamp(2.75rem,0.25rem+11.6vw,11.5rem)] leading-[0.94] tracking-[-0.058em] text-(--mkt-ink) [text-wrap:balance]"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn("flex flex-col pb-0! md:min-h-[min(100svh,64rem)]", className)}
      style={{ paddingTop: "clamp(2.5rem, 1.6rem + 3.4vw, 5rem)" }}
    >
      <MarketingContainer size="wide" className="flex flex-1 flex-col">
        <h1 id={titleId} className="sr-only">
          {title}
        </h1>

        <div ref={fieldRef} className="relative touch-pan-y">
          {/* Sets the lines at the heaviest weight the pointer can reach. */}
          <span
            ref={ghostRef}
            aria-hidden="true"
            className={cn(headline, "pointer-events-none invisible absolute inset-x-0 top-0 block")}
            style={{ fontWeight: Math.max(baseWeight, peakWeight) }}
          >
            {words.map((word, index) => (
              <React.Fragment key={index}>
                <span data-word="" className="inline-block whitespace-nowrap">
                  {word}
                </span>{" "}
              </React.Fragment>
            ))}
          </span>
          {/* The same lines at the resting weight, where each letter's center is read. */}
          <span
            ref={placedRef}
            aria-hidden="true"
            className={cn(headline, "pointer-events-none invisible absolute inset-x-0 top-0 block")}
            style={{ fontWeight: baseWeight }}
          >
            {(lines ?? [words.map((_, index) => index)]).map((line, lineIndex) => (
              <span key={lineIndex} data-line="" className="block whitespace-nowrap">
                {line.map((wordIndex, position) => (
                  <React.Fragment key={wordIndex}>
                    {position > 0 && " "}
                    <span className="inline-block whitespace-nowrap">
                      {Array.from(words[wordIndex]).map((char, charIndex) => (
                        <span key={charIndex} data-letter="">
                          {char}
                        </span>
                      ))}
                    </span>
                  </React.Fragment>
                ))}
              </span>
            ))}
          </span>

          <p aria-hidden="true" className={cn(headline, "mkt-enter select-none")}>
            {lines
              ? lines.map((line, lineIndex) => (
                  <span key={lineIndex} className="block whitespace-nowrap">
                    {line.map((wordIndex, position) => (
                      <React.Fragment key={wordIndex}>
                        {position > 0 && " "}
                        {renderWord(wordIndex)}
                      </React.Fragment>
                    ))}
                  </span>
                ))
              : words.map((_, wordIndex) => (
                  <React.Fragment key={wordIndex}>
                    {wordIndex > 0 && " "}
                    {renderWord(wordIndex)}
                  </React.Fragment>
                ))}
          </p>
        </div>

        {/* The foot of the poster: the paragraph and the links on the grid, then a colophon. */}
        <div
          className="mkt-enter mt-auto grid gap-x-(--mkt-column-gap) gap-y-6 pt-[clamp(2.5rem,1.5rem+3vw,4.5rem)] pb-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] lg:grid-cols-12 lg:items-end"
          style={{ "--mkt-step": 1 } as React.CSSProperties}
        >
          {description && (
            <p className="mkt-lead max-w-[36rem] text-(--mkt-ink) lg:col-span-6 lg:col-start-1">
              {description}
            </p>
          )}
          {links.length > 0 && (
            <div className="flex flex-wrap gap-x-8 gap-y-2 lg:col-span-5 lg:col-start-8 lg:justify-end">
              {links.map((link) => (
                <TextLink key={link.label} link={link} className="text-[1rem]" />
              ))}
            </div>
          )}
        </div>

        {/* A rule and the live weight; your own facts, when given, sit on the same row. */}
        <div
          className={cn(
            "mkt-enter flex flex-wrap gap-x-6 gap-y-1.5 border-t border-(--mkt-line-strong) pt-4 pb-[clamp(1.5rem,1rem+1.4vw,2.25rem)] text-[0.9375rem] leading-6 tracking-[-0.008em] sm:grid sm:grid-cols-4 sm:gap-x-(--mkt-column-gap) lg:grid-cols-12",
            caption.length === 0 && "max-sm:hidden",
          )}
          style={{ "--mkt-step": 2 } as React.CSSProperties}
        >
          {caption.map((item, index) => (
            <p
              key={item}
              className={cn(
                "m-0 lg:col-span-3",
                index === 0 ? "text-(--mkt-ink) [font-weight:500]" : "text-(--mkt-ink-soft)",
              )}
            >
              {item}
            </p>
          ))}
          <p
            aria-hidden="true"
            className="m-0 hidden items-baseline gap-2 text-(--mkt-ink-soft) tabular-nums sm:flex lg:col-span-3 lg:col-end-13 lg:justify-end"
          >
            Weight
            <span ref={readoutRef} className="inline-block min-w-[3ch] text-end text-(--mkt-ink)">
              {baseWeight}
            </span>
            {/* Where the heaviest letter sits between the resting and the peak weight. */}
            <span className="relative ms-1 h-[3px] w-16 translate-y-[-0.2em] rounded-full bg-(--mkt-line-strong)">
              <span
                ref={meterRef}
                className="absolute inset-y-0 start-0 w-full origin-left rounded-full bg-(--mkt-ink)"
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </p>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroWeightFieldProps }
