"use client"

import * as React from "react"
import { Pause, Play } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"

import { cn } from "@/lib/utils"
import { EXAMPLE_LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoGroup, LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
      <circle cx="7" cy="7" r="6.25" fill="var(--hui-success-9)" />
      <path
        d="m4.4 7.2 1.8 1.8 3.4-3.7"
        stroke="var(--hui-color-foreground-success-emphasis)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A short label and one row of logos at equal visual weight. Under the row,
 * a caption follows the most recent approval at each company. Pointing at or focusing a
 * logo holds the note on that customer.
 */
export function LogosQuietRow({
  label = "Teams that publish with Recto",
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

  const rowRef = React.useRef<HTMLUListElement>(null)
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

  if (!logos.length) return null
  if (!live || !count) {
    return (
      <MarketingSection aria-label={label} id={id} className={className}>
        <MarketingContainer>
          <p className="mkt-body mb-9 text-center [font-weight:480]">{label}</p>
          <LogoGroup
            logos={logos}
            className="max-[360px]:[&_[data-slot=logo-item]]:[zoom:0.75] lg:flex-wrap xl:[&_[data-slot=logo-item]]:[zoom:1.35]"
          />
        </MarketingContainer>
      </MarketingSection>
    )
  }

  const choose = (index: number) => {
    setActive(index)
    setChosen(true)
  }
  const current = live[active]
  return (
    <MarketingSection aria-label={label} id={id} className={className}>
      <MarketingContainer>
        <p className="mkt-body text-center text-balance [font-weight:480]">{label}</p>
        <ul
          ref={rowRef}
          onPointerEnter={(event) => event.pointerType !== "touch" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
          }}
          className="m-0 mt-4 grid list-none grid-cols-2 items-center justify-items-center gap-x-2 gap-y-2 p-0 sm:grid-cols-3 lg:mt-5 lg:flex lg:flex-wrap lg:justify-between lg:gap-3"
        >
          {logos.map((logo, index) => {
            const on = index === active
            const has = index < count
            const mark = (
              <LogoItem
                logo={has ? { ...logo, href: undefined } : logo}
                className={cn(
                  "max-[360px]:[zoom:0.75] min-[360px]:max-[430px]:[zoom:0.9] sm:max-lg:[zoom:1.25] lg:[zoom:1.05] xl:[zoom:1.35] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                  on || !has ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                )}
              />
            )
            return (
              <li key={logo.name} className="flex">
                {has ? (
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-describedby={on ? lineId : undefined}
                    onPointerEnter={(event) => event.pointerType !== "touch" && choose(index)}
                    onFocus={() => choose(index)}
                    onClick={() => choose(index)}
                    className={cn(
                      "relative flex h-14 cursor-pointer items-center rounded-(--mkt-radius-control) border-0 bg-transparent outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4 sm:h-20",
                      "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-(--mkt-accent) after:content-[''] motion-safe:after:transition-opacity",
                      on ? "after:opacity-100" : "after:opacity-0"
                    )}
                  >
                    {mark}
                  </button>
                ) : (
                  <span className="flex h-14 items-center sm:h-20">{mark}</span>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex min-h-[4rem] items-center justify-center gap-3 border-t border-(--mkt-line) pt-3">
          <p id={lineId} aria-live={chosen ? "polite" : "off"} className="mkt-meta min-w-0 text-center">
            <span
              key={active}
              className="mkt-swap inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5"
            >
              <span className="inline-flex items-center gap-2 text-(--mkt-ink)">
                <ApprovedMark />
                <span className="sr-only">{logos[active]?.name}</span>
                {current.document}
              </span>
              <span className="tabular-nums">{current.detail}</span>
            </span>
          </p>
          {count > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="rounded-full text-(--mkt-ink-soft) motion-reduce:hidden"
              aria-controls={lineId}
              aria-label={paused ? "Play customer updates" : "Pause customer updates"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </Button>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosQuietRowProps, QuietRowSignoff }
