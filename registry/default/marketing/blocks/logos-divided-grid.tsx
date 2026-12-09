"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

/** A group of customers the visitor can pick out of the grid. */
interface LogoSector {
  label: string
  /** The `name` of each logo in this group. */
  logos: string[]
  /** One line on what this group signs off, shown when it is picked. */
  summary?: string
}

interface LogosDividedGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Eight fills the grid: four columns on desktop, two on a phone. */
  logos?: MarketingLogo[]
  /** Groups to filter by. Pass `null` for a still grid. */
  sectors?: LogoSector[] | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LOGOS: MarketingLogo[] = [
  LOGOS.harrow,
  LOGOS.osprey,
  LOGOS.kiln,
  LOGOS.fathom,
  LOGOS.passage,
  LOGOS.bract,
  LOGOS.sundial,
  LOGOS.nomen,
]

const DEFAULT_SECTORS: LogoSector[] = [
  {
    label: "Retail",
    logos: ["Harrow", "Kiln", "Bract", "Nomen"],
    summary: "Supplier codes, returns terms and price lists, approved before a shop sees them.",
  },
  {
    label: "Rail",
    logos: ["Osprey Rail", "Passage", "Sundial"],
    summary: "Safety notices and site procedures, signed by every depot that has to follow them.",
  },
  {
    label: "Research",
    logos: ["Fathom Lab"],
    summary: "Test protocols with a named approver and a history an auditor can read.",
  },
]

/**
 * Two rows of logos on flat tiles, for a page with a longer customer list.
 * Choosing an industry keeps its customers in ink and steps the rest back.
 */
export function LogosDividedGrid({
  title = "Retailers, railways and one research lab.",
  description = "They publish different things. They all need the right people to agree first.",
  logos = DEFAULT_LOGOS,
  sectors = DEFAULT_SECTORS,
  id,
  className,
}: LogosDividedGridProps) {
  const titleId = React.useId()
  const [picked, setPicked] = React.useState<string | null>(null)
  const sector = sectors?.find((item) => item.label === picked) ?? null
  const sectorOf = (name: string) => sectors?.find((item) => item.logos.includes(name))?.label

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        {sectors && sectors.length > 0 && (
          <div className="mt-(--mkt-head-gap) flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Show customers by industry" className="flex flex-wrap gap-1 sm:gap-1.5">
              {[{ label: "All", count: logos.length }, ...sectors.map((item) => ({
                label: item.label,
                count: logos.filter((logo) => item.logos.includes(logo.name)).length,
              }))].map((chip) => {
                const on = chip.label === "All" ? picked === null : picked === chip.label
                return (
                  <button
                    key={chip.label}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked(chip.label === "All" ? null : chip.label)}
                    className={cn(
                      "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border-0 px-3.5 text-[0.875rem] sm:px-4.5 leading-none outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      on
                        ? "bg-(--mkt-ink) text-(--mkt-paper)"
                        : "bg-(--mkt-wash) text-(--mkt-ink) hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_6%)] active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_10%)]"
                    )}
                  >
                    {chip.label}
                    <span className={cn("tabular-nums", on ? "opacity-60" : "text-(--mkt-ink-soft)")}>
                      {chip.count}
                    </span>
                  </button>
                )
              })}
            </div>
            <p aria-live="polite" className="m-0 min-h-12 max-w-[42rem] text-[0.9375rem] leading-6 text-(--mkt-ink-soft) [text-wrap:pretty] sm:min-h-6 sm:text-end">
              {sector?.summary}
            </p>
          </div>
        )}

        {/* Flat tiles with whitespace between them, so no rule splits the logos. */}
        <ul
          className={cn(
            "m-0 grid list-none grid-cols-2 gap-2 p-0 lg:grid-cols-4 lg:gap-3",
            sectors && sectors.length > 0 ? "mt-6" : "mt-(--mkt-head-gap)"
          )}
        >
          {logos.map((logo) => {
            const group = sectorOf(logo.name)
            const out = sector !== null && group !== sector.label
            return (
              <li
                key={logo.name}
                className={cn(
                  "flex h-28 items-center justify-center rounded-(--mkt-radius-panel) border border-transparent px-4 sm:h-36 lg:h-44",
                  "motion-safe:transition-[background-color,border-color] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                  out
                    ? "border-(--mkt-line) bg-transparent"
                    : sector
                      ? "bg-(--mkt-accent-wash)"
                      : "bg-(--mkt-wash) hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_5%)]"
                )}
              >
                <LogoItem
                  logo={logo}
                  className={cn(
                    "sm:[zoom:1.15] lg:[zoom:1.3] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                    out ? "text-(--mkt-ink-faint)" : "text-(--mkt-ink)"
                  )}
                />
              </li>
            )
          })}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogoSector, LogosDividedGridProps }
