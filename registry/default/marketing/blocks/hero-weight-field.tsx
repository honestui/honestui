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

const DEFAULT_CAPTION = ["Ferrow", "Porto, Portugal", "Since 2014"]

const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * A very large headline. Each letter takes its weight from the pointer's
 * distance, so the line thickens where you look. Touch and reduced motion keep
 * the resting weight.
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
  // Where each word starts a new line at the resting weight.
  const [lines, setLines] = React.useState<number[][] | null>(null)

  const centers = React.useRef<{ x: number; y: number }[]>([])
  const weights = React.useRef<number[]>([])
  const pointer = React.useRef<{ x: number; y: number } | null>(null)
  const frame = React.useRef<number | null>(null)

  // Lines are measured on an invisible copy at the resting weight, then fixed,
  // so a heavier word can never push another one to the next line.
  React.useLayoutEffect(() => {
    const ghost = ghostRef.current
    const field = fieldRef.current
    if (!ghost || !field) return

    const measure = () => {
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
        current && JSON.stringify(current) === JSON.stringify(grouped) ? current : grouped
      )

      const origin = field.getBoundingClientRect()
      centers.current = Array.from(ghost.querySelectorAll<HTMLElement>("[data-letter]")).map(
        (letter) => {
          const box = letter.getBoundingClientRect()
          return {
            x: box.left - origin.left + box.width / 2,
            y: box.top - origin.top + box.height / 2,
          }
        }
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(field)
    document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [words])

  React.useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    // A new render drew every letter at the resting weight.
    weights.current = []
    const letters = Array.from(field.querySelectorAll<HTMLElement>("[data-live]"))

    const tick = () => {
      frame.current = null
      const radius = Math.max(field.clientWidth * reach, 1)
      const target = pointer.current
      let moving = false

      letters.forEach((letter, index) => {
        const center = centers.current[index]
        let goal = baseWeight
        if (target && center) {
          const distance = Math.hypot(center.x - target.x, (center.y - target.y) * 1.2)
          goal = baseWeight + (peakWeight - baseWeight) * smooth(Math.max(0, 1 - distance / radius))
        }
        const current = weights.current[index] ?? baseWeight
        const next = current + (goal - current) * 0.2
        const settled = Math.abs(goal - next) < 0.5
        const value = settled ? goal : next
        if (!settled) moving = true
        if (Math.round(value) !== Math.round(current)) {
          letter.style.fontWeight = String(Math.round(value))
        }
        weights.current[index] = value
      })

      if (moving) frame.current = requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (frame.current === null) frame.current = requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce.matches) return
      const box = field.getBoundingClientRect()
      pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top }
      schedule()
    }
    const onLeave = () => {
      pointer.current = null
      schedule()
    }

    field.addEventListener("pointermove", onMove)
    field.addEventListener("pointerleave", onLeave)
    return () => {
      field.removeEventListener("pointermove", onMove)
      field.removeEventListener("pointerleave", onLeave)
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
    "m-0 -ms-[0.05em] font-(family-name:--mkt-font-display) text-[clamp(3rem,1rem+8vw,8.5rem)] leading-[0.98] tracking-[-0.055em] text-(--mkt-ink) [text-wrap:balance]"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 4.6vw, 6.5rem)" }}
    >
      <MarketingContainer size="wide">
        <h1 id={titleId} className="sr-only">
          {title}
        </h1>

        <div ref={fieldRef} className="relative">
          {/* Sets the lines and the letter positions at the resting weight. */}
          <span
            ref={ghostRef}
            aria-hidden="true"
            className={cn(headline, "pointer-events-none invisible absolute inset-x-0 top-0 block")}
            style={{ fontWeight: baseWeight }}
          >
            {words.map((word, index) => (
              <React.Fragment key={index}>
                <span data-word="" className="inline-block whitespace-nowrap">
                  {Array.from(word).map((char, charIndex) => (
                    <span key={charIndex} data-letter="">
                      {char}
                    </span>
                  ))}
                </span>{" "}
              </React.Fragment>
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

        <div
          className="mkt-enter mt-[clamp(2.5rem,1.5rem+3vw,4.5rem)] grid gap-x-(--mkt-column-gap) gap-y-6 lg:grid-cols-12"
          style={{ "--mkt-step": 1 } as React.CSSProperties}
        >
          {description && (
            <p className="mkt-lead max-w-[34rem] text-(--mkt-ink) lg:col-span-5 lg:col-start-8">
              {description}
            </p>
          )}
          {links.length > 0 && (
            <div className="flex flex-wrap gap-x-7 gap-y-2 lg:col-span-5 lg:col-start-8">
              {links.map((link) => (
                <TextLink key={link.label} link={link} />
              ))}
            </div>
          )}
        </div>

        {caption.length > 0 && (
          <div
            className="mkt-enter mt-[clamp(3rem,2rem+3vw,5rem)] flex flex-wrap justify-between gap-x-8 gap-y-1 border-y-[0.5px] border-(--mkt-line-strong) py-3.5"
            style={{ "--mkt-step": 2 } as React.CSSProperties}
          >
            {caption.map((item) => (
              <p key={item} className="mkt-meta">
                {item}
              </p>
            ))}
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroWeightFieldProps }
