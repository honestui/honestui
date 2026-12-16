"use client"

import * as React from "react"
import { ArrowUpRight, ChevronDown, CircleAlert } from "honestui/icons"

import { cn } from "@/lib/utils"
import { SpoolLogo } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import { Button } from "@/registry/default/ui/button"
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
  /** The current state, e.g. "All systems operational". */
  heading?: string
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
  heading: "Deliveries on schedule",
  summary: "On time for 88 of 90 days.",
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
    <MarketingSection as="footer" surface={surface} id={id} className={className} style={{ paddingBottom: 0 }}>
      <MarketingContainer>
        <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-5 border-t border-(--mkt-line-strong) pt-9">
          <div>
            <a href={homeHref} className="mkt-link inline-flex" data-touch="">
              {logo}
            </a>
            {description && <p className="mkt-body mt-3 max-w-[24rem]">{description}</p>}
          </div>
          {links.length > 0 && (
            <nav aria-label="Footer">
              <FooterLinks links={links} />
            </nav>
          )}
        </div>
        {status && status.days.length > 0 && <StatusStrip status={status} />}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-(--mkt-line) py-5">
          <p className="mkt-meta">{copyright}</p>
          {legalLinks.length > 0 && <FooterLinks links={legalLinks} quiet />}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function FooterLinks({ links, quiet = false }: { links: MarketingLink[]; quiet?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0 sm:gap-x-8">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            data-tone={quiet ? "soft" : undefined}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noopener noreferrer" : undefined}
            className={cn(
              "mkt-link inline-flex min-h-11 items-center gap-1 leading-snug",
              quiet ? "mkt-meta" : "text-[0.9375rem] font-medium"
            )}
          >
            {link.label}
            {link.external && (
              <>
                <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                <span className="sr-only"> (opens in a new tab)</span>
              </>
            )}
          </a>
        </li>
      ))}
    </ul>
  )
}

/** Keyboard and pointer selections persist. Hover only previews another day. */
function StatusStrip({ status }: { status: FooterStatus }) {
  const label = React.useId()
  const list = React.useId()
  const last = status.days.length - 1
  const range = React.useRef<HTMLInputElement>(null)
  const [picked, setPicked] = React.useState<number | null>(null)
  const [hover, setHover] = React.useState<number | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  const incidents = status.days.flatMap((item, index) => (item.incident ? [index] : [])).reverse()
  const selected = picked === null || !status.days[picked] ? last : picked
  const day = hover !== null && status.days[hover] ? hover : selected
  const shown = status.days[day]
  const [figure, ...details] = shown.detail.split(" · ")
  const live = status.days[last]
  const position = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const share = (event.clientX - box.left) / box.width
    return Math.max(0, Math.min(last, Math.floor(share * status.days.length)))
  }
  const select = (index: number) => {
    setHover(null)
    setPicked(index)
  }
  return (
    <div className="mt-8 rounded-[18px] border border-(--mkt-line) bg-(--mkt-frame-inset) p-4 sm:mt-10 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="m-0 flex items-center gap-2.5 text-[1.0625rem] leading-6 font-medium tracking-tight">
              <span
                aria-hidden="true"
                className={cn(
                  "ms-1 size-2 rounded-full ring-4",
                  live.incident ? "bg-[#cb4c1b] ring-[#cb4c1b1f]" : "bg-[#14976b] ring-[#14976b1c]"
                )}
              />
              {status.heading ?? (live.incident ? "Incident reported" : "No active incidents")}
            </p>
            {incidents.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                aria-expanded={expanded}
                aria-controls={list}
                onClick={() => setExpanded(!expanded)}
                className="gap-1.5 rounded-full text-[0.8125rem]"
              >
                {incidents.length} {incidents.length === 1 ? "incident" : "incidents"}
                <ChevronDown
                  strokeWidth={1.75}
                  className={cn("size-3.5 motion-safe:transition-transform", expanded && "rotate-180")}
                  aria-hidden="true"
                />
              </Button>
            )}
          </div>
          <p id={label} className="mkt-meta mt-1.5">
            {status.summary}
          </p>
        </div>
        <div className="min-w-0 text-start tabular-nums md:text-end">
          <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-[1.375rem] leading-tight font-medium tracking-[-0.025em] md:justify-end">
            <span className="mkt-meta">{shown.label}</span>
            {figure}
          </p>
          <p className={cn("mkt-meta mt-1 min-h-5", shown.incident && "text-[#923815]! dark:text-[#ffab86]!")}>
            {shown.incident && "Incident · "}
            {details.join(" · ")}
          </p>
        </div>
      </div>

      <div
        className="group/strip relative mt-6 h-14 has-focus-visible:rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-(--mkt-accent-ink)"
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") setHover(position(event))
        }}
        onPointerLeave={() => setHover(null)}
      >
        <div
          aria-hidden="true"
          dir="ltr"
          className="grid h-full items-end"
          style={{
            gridTemplateColumns: `repeat(${status.days.length},minmax(0,1fr))`,
            columnGap: `min(3px,${26 / status.days.length}%)`,
          }}
        >
          {status.days.map((item, index) => (
            <span
              key={index}
              className={cn(
                "rounded-[2px] motion-safe:transition-colors",
                index === day
                  ? "bg-(--mkt-ink)"
                  : item.incident
                    ? "bg-[#d96928] dark:bg-[#fd9f68]"
                    : "bg-[#77c5a8] dark:bg-[#268a69]",
                item.incident &&
                  "relative after:absolute after:-top-2 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rotate-45 after:bg-[#c44816] dark:after:bg-[#fd9f68]"
              )}
              style={{ height: `${Math.round(22 + 78 * Math.min(1, Math.max(0, item.value ?? 0.8)))}%` }}
            />
          ))}
        </div>
        <input
          ref={range}
          type="range"
          dir="ltr"
          min={0}
          max={last}
          step={1}
          value={day}
          aria-label="Service history by day"
          aria-describedby={label}
          aria-valuetext={`${shown.label}: ${shown.detail}`}
          onKeyDown={(event) => {
            if (event.key === "Escape") select(last)
          }}
          onChange={(event) => select(Number(event.currentTarget.value))}
          onPointerUp={(event) => select(position(event))}
          className="absolute inset-0 m-0 size-full cursor-crosshair appearance-none opacity-0"
        />
      </div>
      <div
        dir="ltr"
        className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)"
      >
        <span>{status.days[0].label}</span>
        {status.link && (
          <a
            href={status.link.href}
            data-underline=""
            data-touch=""
            className="mkt-link"
            target={status.link.external ? "_blank" : undefined}
            rel={status.link.external ? "noopener noreferrer" : undefined}
          >
            {status.link.label}
            {status.link.external && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        )}
        {last > 0 &&
          (selected === last ? (
            <span>{live.label}</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                select(last)
                range.current?.focus()
              }}
              className="mkt-link cursor-pointer underline underline-offset-4"
            >
              Back to {live.label.toLowerCase()}
            </button>
          ))}
      </div>

      <ul hidden={!expanded} id={list} className="m-0 mt-5 list-none p-0">
        {incidents.map((index) => {
          const issue = status.days[index]
          return (
            <li key={index} className="border-t border-(--mkt-line)">
              <button
                type="button"
                aria-pressed={index === selected}
                onClick={() => select(index === selected ? last : index)}
                className="flex min-h-12 w-full cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded-sm py-3 text-start text-[0.9375rem] hover:underline focus-visible:[outline:var(--hui-focus-ring)]"
              >
                <CircleAlert
                  aria-hidden="true"
                  className="size-4 text-[#cf5817] dark:text-[#ffb181]"
                  strokeWidth={2}
                />
                <span className="font-medium">{issue.label}</span>
                <span className="text-(--mkt-ink-soft)">{issue.detail}</span>
                {selected === index && <span className="ms-auto text-sm font-medium">Selected</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export type { FooterMinimalProps, FooterStatus, FooterStatusDay }
