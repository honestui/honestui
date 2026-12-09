"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { SpoolLogo } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"

interface FooterStatusDay {
  /** When, such as "Today" or "12 days ago". */
  label: string
  /** What happened that day, in a few words. */
  detail: string
  /** Marks the day in the strip. */
  incident?: boolean
  /** The bar's height, from 0 to 1, such as the day's volume against the busiest day. */
  value?: number
}

interface FooterStatus {
  /** One line on the whole period. */
  summary: string
  /** Oldest first. The last day is shown until the visitor points at another. */
  days: FooterStatusDay[]
  /** A link to the full status page. */
  link?: MarketingLink
}

interface FooterMinimalProps {
  logo?: React.ReactNode
  homeHref?: string
  description?: React.ReactNode
  links?: MarketingLink[]
  copyright?: React.ReactNode
  legalLinks?: MarketingLink[]
  /** A strip of recent days the visitor can read one by one. Pass null to leave it out. */
  status?: FooterStatus | null
  surface?: Surface
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "Docs", href: "#docs" },
  { label: "Pricing", href: "#pricing" },
  { label: "Status", href: "#status" },
  { label: "Changelog", href: "#changelog" },
  { label: "GitHub", href: "#github" },
]

const DEFAULT_LEGAL: MarketingLink[] = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
]

/** Example days: steady volume, and two short incidents that were caught. */
const INCIDENTS: Record<number, string> = {
  23: "1.84M delivered · 212 retried late, up to 9 min",
  61: "2.02M delivered · one region paused 4 min, none lost",
}

const DEFAULT_STATUS: FooterStatus = {
  summary: "Every webhook delivered once, in order, for 88 of the last 90 days.",
  days: Array.from({ length: 90 }, (_, index) => {
    const ago = 89 - index
    const volume = (1.6 + ((index * 37) % 23) / 40 + (index > 60 ? 0.2 : 0)).toFixed(2)
    return {
      label: ago === 0 ? "Today" : ago === 1 ? "Yesterday" : `${ago} days ago`,
      detail: INCIDENTS[index] ?? `${volume}M delivered · all in order`,
      incident: index in INCIDENTS,
      value: (Number(volume) - 1.3) / 1.1,
    }
  }),
}

/**
 * Two calm rows, the brand with its links and the legal line, and between
 * them a strip of the last ninety days that reads out one day at a time.
 */
export function FooterMinimal({
  logo = <SpoolLogo />,
  homeHref = "/",
  description,
  links = DEFAULT_LINKS,
  copyright = "© 2026 Spool Systems",
  legalLinks = DEFAULT_LEGAL,
  status = DEFAULT_STATUS,
  surface = "plain",
  id,
  className,
}: FooterMinimalProps) {
  return (
    <MarketingSection
      as="footer"
      surface={surface}
      id={id}
      className={className}
      style={{ paddingBottom: 0 }}
    >
      <MarketingContainer>
        <div className="grid gap-x-12 gap-y-9 border-t border-(--mkt-line-strong) pt-12 md:grid-cols-[1fr_auto] md:pt-14">
          <div>
            <a href={homeHref} className="mkt-link inline-flex" data-touch="">
              {logo}
            </a>
            {description && <p className="mkt-body mt-3 max-w-[22rem] text-(--mkt-ink-soft)">{description}</p>}
          </div>
          <nav aria-label="Footer">
            <ul className="m-0 flex list-none flex-wrap gap-x-7 p-0 sm:gap-x-8">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="mkt-link inline-flex min-h-11 items-center text-[1rem] leading-6 tracking-[-0.011em] md:min-h-0"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {status && status.days.length > 0 && <StatusStrip status={status} />}

        <div
          className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-(--mkt-line) py-5"
        >
          <p className="mkt-meta">{copyright}</p>
          <ul className="m-0 flex list-none gap-6 p-0">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="mkt-link mkt-meta inline-block py-1"
                  data-tone="soft"
                  data-touch=""
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/**
 * One bar per day. A range input lies over the bars, so a pointer, a finger,
 * or the arrow keys all choose the day that is read out.
 */
function StatusStrip({ status }: { status: FooterStatus }) {
  const labelId = React.useId()
  const last = status.days.length - 1
  const [picked, setPicked] = React.useState<number | null>(null)
  const day = picked ?? last
  const shown = status.days[day]

  const [figure, ...more] = shown.detail.split(" · ")

  return (
    <div className="mt-14 md:mt-16">
      <div className="grid gap-x-(--mkt-column-gap) gap-y-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          <p
            id={labelId}
            className="m-0 max-w-[30rem] text-(length:--mkt-size-title) leading-[1.3] tracking-[-0.019em] text-(--mkt-ink) [text-wrap:balance] [font-weight:500]"
          >
            {status.summary}
          </p>
          {status.link && (
            <a
              href={status.link.href}
              className="mkt-link mkt-meta mt-3 inline-block"
              data-underline=""
              data-touch=""
            >
              {status.link.label}
            </a>
          )}
        </div>
        <p className="m-0 min-w-0 md:col-span-6 md:text-end">
          <span className="block text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
            {shown.label}
            {shown.incident && <span className="text-(--mkt-ink)"> · Incident</span>}
          </span>
          <span
            className="mt-1 block text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.15] tracking-[-0.03em] text-(--mkt-ink) tabular-nums [font-weight:500]"
          >
            {figure}
          </span>
          {more.length > 0 && (
            <span className="mt-1 block text-[0.9375rem] leading-6 text-(--mkt-ink-soft) tabular-nums">
              {more.join(" · ")}
            </span>
          )}
        </p>
      </div>

      <div
        className="group/strip relative mt-6 h-16 md:h-20"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          const box = event.currentTarget.getBoundingClientRect()
          const share = (event.clientX - box.left) / box.width
          setPicked(Math.min(last, Math.max(0, Math.floor(share * status.days.length))))
        }}
        onPointerLeave={() => setPicked(null)}
      >
        <div aria-hidden="true" className="flex h-full items-end gap-[2px]">
          {status.days.map((item, index) => (
            <span
              key={index}
              className={cn(
                "min-w-0 flex-1 rounded-[1.5px] motion-safe:transition-[background-color,height] motion-safe:duration-150 motion-safe:ease-(--mkt-ease)",
                index === day
                  ? "bg-(--mkt-accent)"
                  : item.incident
                    ? "bg-(--mkt-ink)"
                    : "bg-(--mkt-line-strong)"
              )}
              style={{ height: `${Math.round(28 + 72 * Math.min(1, Math.max(0, item.value ?? 0.7)))}%` }}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={day}
          aria-labelledby={labelId}
          aria-valuetext={`${shown.label}: ${shown.detail}`}
          onChange={(event) => setPicked(Number(event.currentTarget.value))}
          className="absolute inset-0 m-0 size-full cursor-crosshair appearance-none opacity-0"
        />
        {/* The keyboard focus ring sits on the strip, not on the invisible input. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-[6px] group-has-focus-visible/strip:[outline:var(--hui-focus-ring)]"
        />
      </div>
      <div aria-hidden="true" className="mt-3 flex items-center justify-between gap-4 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
        <span>{status.days[0].label}</span>
        <span>{status.days[last].label}</span>
      </div>
    </div>
  )
}

export type { FooterMinimalProps, FooterStatus, FooterStatusDay }
