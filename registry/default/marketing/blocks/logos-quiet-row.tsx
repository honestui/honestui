"use client"

import * as React from "react"
import { Pause, Play } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"

import { cn } from "@/lib/utils"
import { EXAMPLE_LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoGroup, LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

/** The most recent thing a customer signed off. */
interface QuietRowSignoff {
  /** What was approved, e.g. "Supplier code, version 12". */
  document: string
  /** Who signed, e.g. "4 of 4 approved". */
  detail: string
}

interface LogosQuietRowProps {
  label?: string
  /** Five or six. */
  logos?: MarketingLogo[]
  /**
   * The latest sign-off at each customer, in the same order as `logos`. The
   * row walks through them, and pointing at a logo shows its own. Pass `null`
   * for a still row.
   */
  latest?: QuietRowSignoff[] | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LATEST: QuietRowSignoff[] = [
  { document: "Supplier code of conduct, version 12", detail: "4 of 4 approved" },
  { document: "Board paper on the Q3 capital plan", detail: "7 of 7 approved" },
  { document: "Returns policy, German edition", detail: "3 of 3 approved" },
  { document: "Safety notice 14, platform edges", detail: "Signed at 5 depots" },
  { document: "Engagement letter for Marlow Estates", detail: "Approved from a phone" },
  { document: "Test protocol TP-114, revision C", detail: "2 of 2 approved" },
]

const STEP_MS = 3400

function ApprovedMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" className={cn("size-3.5 shrink-0", className)} fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="6.25" fill="var(--mkt-accent)" />
      <path
        d="m4.4 7.2 1.8 1.8 3.4-3.7"
        stroke="var(--hui-color-foreground-accent-emphasis)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A short label and one row of logos at equal visual weight. Under the row,
 * one note names the last thing a customer signed off and travels to sit
 * under that customer, walking from logo to logo. Pointing at or focusing a
 * logo holds the note on that customer.
 */
export function LogosQuietRow({
  label = "Where policies get signed off in Recto",
  logos = EXAMPLE_LOGOS,
  latest = DEFAULT_LATEST,
  id,
  className,
}: LogosQuietRowProps) {
  const live = latest && latest.length > 0 ? latest : null
  const count = Math.min(logos.length, live?.length ?? 0)
  const lineId = React.useId()
  const [selected, setActive] = React.useState(0)
  const active = Math.max(0, Math.min(selected, count - 1))
  const [paused, setPaused] = React.useState(false)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  // Announce only what the visitor chose, never the automatic steps.
  const [chosen, setChosen] = React.useState(false)

  // Where the note and the ink on the rule sit, measured from the row.
  const rowRef = React.useRef<HTMLUListElement>(null)
  const noteRef = React.useRef<HTMLSpanElement>(null)
  const markRefs = React.useRef<(HTMLElement | null)[]>([])
  const [place, setPlace] = React.useState<{ note: number; bar: number; width: number } | null>(null)

  React.useEffect(() => {
    const row = rowRef.current
    if (!row || count < 2 || paused || hovered || focused) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let timer: number | undefined
    const sync = () => {
      window.clearInterval(timer)
      if (!visible || document.hidden || motion.matches) return
      timer = window.setInterval(() => {
        setChosen(false)
        setActive((index) => (index + 1) % count)
      }, STEP_MS)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(row)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [count, paused, hovered, focused])

  React.useLayoutEffect(() => {
    const row = rowRef.current
    if (!row || !count) return
    const measure = () => {
      const mark = markRefs.current[active]
      const note = noteRef.current
      if (!mark || !note) return
      const box = row.getBoundingClientRect()
      const at = mark.getBoundingClientRect()
      const left = at.left - box.left
      // The note starts under the logo, and ends under it when it would run off the row.
      const fits = left + note.offsetWidth <= box.width
      setPlace({
        note: fits ? left : Math.max(0, at.right - box.left - note.offsetWidth),
        bar: left,
        width: at.width,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    return () => observer.disconnect()
  }, [active, count])

  if (!logos.length) return null
  if (!live || !count) {
    return (
      <MarketingSection aria-label={label} id={id} className={className}>
        <MarketingContainer>
          <p className="mkt-title m-0 mb-10 text-(--mkt-ink)">
            {label}
          </p>
          <LogoGroup logos={logos} className="max-[360px]:[&_[data-slot=logo-item]]:[zoom:0.75] lg:flex-wrap xl:[&_[data-slot=logo-item]]:[zoom:1.35]" />
        </MarketingContainer>
      </MarketingSection>
    )
  }

  const choose = (index: number) => {
    setActive(index)
    setChosen(true)
  }
  const current = live[active]
  const glide = "motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"

  return (
    <MarketingSection aria-label={label} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="mkt-title m-0 text-(--mkt-ink)">{label}</p>
          {count > 1 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full motion-reduce:hidden"
              aria-controls={lineId}
              aria-label={paused ? "Play customer updates" : "Pause customer updates"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              {paused ? "Play" : "Pause"}
            </Button>
          )}
        </div>

        <ul
          ref={rowRef}
          onPointerEnter={(event) => event.pointerType !== "touch" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
          }}
          className="m-0 mt-8 grid list-none grid-cols-2 items-center gap-x-6 gap-y-2 p-0 sm:grid-cols-3 lg:mt-10 lg:flex lg:flex-wrap lg:justify-between lg:gap-4"
        >
          {logos.map((logo, index) => {
            const on = index === active
            const has = index < count
            const mark = (
              <LogoItem
                logo={has ? { ...logo, href: undefined } : logo}
                className={cn(
                  "max-[360px]:[zoom:0.75] min-[360px]:max-[430px]:[zoom:0.9] lg:[zoom:1.05] xl:[zoom:1.35] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                  on || !has ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                )}
              />
            )
            return (
              <li key={logo.name} className="flex">
                {has ? (
                  <button
                    ref={(node) => {
                      markRefs.current[index] = node
                    }}
                    type="button"
                    aria-pressed={on}
                    aria-describedby={on ? lineId : undefined}
                    onPointerEnter={() => choose(index)}
                    onFocus={() => choose(index)}
                    onClick={() => choose(index)}
                    className={cn(
                      "relative flex h-14 cursor-pointer items-center rounded-(--mkt-radius-control) border-0 bg-transparent outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4 lg:h-16",
                      // A phone has no rule under the row, so the chosen logo carries its own.
                      "after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-(--mkt-ink) after:content-[''] lg:after:hidden",
                      on ? "after:opacity-100" : "after:opacity-0"
                    )}
                  >
                    {mark}
                  </button>
                ) : (
                  <span className="flex h-14 items-center lg:h-16">{mark}</span>
                )}
              </li>
            )
          })}
        </ul>

        {/* One rule under the row. Its ink follows the customer the note is about. */}
        <div aria-hidden="true" className="relative mt-3 hidden h-px bg-(--mkt-line-strong) lg:block">
          <span
            className={cn(
              "absolute top-[-0.5px] left-0 h-[2px] w-px origin-left bg-(--mkt-ink)",
              glide,
              !place && "opacity-0"
            )}
            style={place ? { transform: `translateX(${place.bar}px) scaleX(${place.width})` } : undefined}
          />
        </div>

        {/* The latest sign-off. Room for two lines is kept so nothing below moves. */}
        <p
          id={lineId}
          aria-live={chosen ? "polite" : "off"}
          className="m-0 mt-6 min-h-[3.75rem] lg:mt-6"
        >
          <span
            ref={noteRef}
            className={cn("inline-block max-w-full lg:max-w-[30rem] lg:[transform:translateX(var(--x,0px))]", glide)}
            style={place ? ({ "--x": `${place.note}px` } as React.CSSProperties) : undefined}
          >
            <span key={active} className="mkt-swap flex flex-col gap-0.5">
              <span className="flex items-center gap-2.5 text-[1.0625rem] leading-6 tracking-[-0.012em] sm:text-[1.25rem] sm:leading-7 sm:tracking-[-0.016em] text-(--mkt-ink) [font-weight:500]">
                <ApprovedMark className="sm:size-4" />
                <span className="sr-only">{logos[active]?.name}:</span>
                {current.document}
              </span>
              <span className="ps-6 text-[0.9375rem] leading-6 text-(--mkt-ink-soft) tabular-nums sm:ps-[1.625rem] sm:text-[1rem]">
                {current.detail}
              </span>
            </span>
          </span>
        </p>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosQuietRowProps, QuietRowSignoff }
