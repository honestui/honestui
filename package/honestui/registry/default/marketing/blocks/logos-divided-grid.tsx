"use client"

import * as React from "react"

import { Check } from "honestui/icons"

import { cn } from "@/lib/utils"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
    summary: "Supplier codes, return policies and price lists.",
  },
  {
    label: "Rail",
    logos: ["Osprey Rail", "Passage", "Sundial"],
    summary: "Platform notices and procedures for each depot.",
  },
  {
    label: "Research",
    logos: ["Fathom Lab"],
    summary: "Test protocols with a complete revision history.",
  },
]

/** Keep positions stable when highlighting all the customers in one industry. */
export function LogosDividedGrid({
  title = "Teams using Recto.",
  description,
  logos = DEFAULT_LOGOS,
  sectors = DEFAULT_SECTORS,
  id,
  className,
}: LogosDividedGridProps) {
  const titleId = React.useId()
  const [picked, setPicked] = React.useState<string | null>(null)
  const groups = sectors?.filter((item) => logos.some((logo) => item.logos.includes(logo.name))) ?? []
  const sector = groups.find((item) => item.label === picked) ?? null
  const choices = [null, ...groups]

  if (!logos.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-wrap items-end justify-between gap-7">
          <SectionHeading titleId={titleId} title={title} description={description} />
          {groups.length > 0 && (
            <div
              role="group"
              aria-label="Highlight customers by industry"
              className="grid w-full grid-cols-2 gap-1 rounded-[18px] bg-(--mkt-wash) p-1 sm:flex sm:w-fit sm:flex-wrap sm:rounded-full"
            >
              {choices.map((item) => {
                const on = sector === item
                const count = item
                  ? logos.filter((logo) => item.logos.includes(logo.name)).length
                  : logos.length
                return (
                  <button
                    key={item?.label ?? "All"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked(item?.label ?? null)}
                    className={cn(
                      "inline-flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-2 text-sm font-medium focus-visible:[outline:var(--hui-focus-ring)] sm:rounded-full sm:px-4 motion-safe:transition-colors",
                      on
                        ? "bg-(--mkt-frame) text-(--mkt-ink) shadow-sm"
                        : "text-(--mkt-ink-soft) hover:text-(--mkt-ink)"
                    )}
                  >
                    {item?.label ?? "All"}
                    <span className="text-[0.8125rem] text-(--mkt-ink-soft) tabular-nums">{count}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <ul className="mt-9 grid list-none grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-(--mkt-line) bg-(--mkt-line) p-0 lg:grid-cols-4">
          {logos.map((logo) => {
            const matched = sector?.logos.includes(logo.name) ?? false
            return (
              <li
                key={logo.name}
                className={cn(
                  "relative flex min-h-27 min-w-0 items-center justify-center bg-(--mkt-paper) py-6 sm:min-h-40 lg:min-h-44 motion-safe:transition-colors motion-safe:duration-300",
                  matched && "bg-[#eaf2ff] dark:bg-[#132c50]"
                )}
              >
                <LogoItem
                  logo={logo}
                  className={cn(
                    "max-[420px]:[zoom:0.8] sm:[zoom:1.4] xl:[zoom:1.55] motion-safe:transition-colors motion-safe:duration-300",
                    sector && (matched ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink-soft)")
                  )}
                />
                {matched && (
                  <span
                    aria-hidden="true"
                    className="mkt-swap absolute top-2 end-2 grid size-5 place-items-center rounded-full bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis) sm:top-4 sm:end-4"
                  >
                    <Check className="size-3.5" />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        {groups.length > 0 && (
          <p role="status" className="mkt-meta mt-5 min-h-6 text-center">
            {sector && (
              <>
                <span className="sr-only">
                  {sector.label}.{" "}
                  {logos
                    .filter((logo) => sector.logos.includes(logo.name))
                    .map((logo) => logo.name)
                    .join(", ")}
                  .{" "}
                </span>
                {sector.summary}
              </>
            )}
          </p>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogoSector, LogosDividedGridProps }
