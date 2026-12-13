"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon } from "honestui/icons"

import { cn } from "@/lib/utils"

import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLinkGroup } from "@/registry/default/marketing/foundation/types"

interface StudioClock {
  city: string
  /** An IANA time zone, such as "Europe/Lisbon". */
  timeZone: string
  /** Opening hours, as whole hours on a 24-hour clock. */
  opens: number
  closes: number
  /** Days the studio is open, 0 for Sunday to 6 for Saturday. */
  days?: number[]
}

interface FooterStudioProps {
  title?: React.ReactNode
  email?: string
  /** Address, hours, or a phone number. */
  details?: { label: string; lines: string[] }[]
  linkGroups?: MarketingLinkGroup[]
  /** Set large across the bottom. Pass null to leave it out. */
  wordmark?: string | null
  /** The wordmark's width in ems. Lower it until the word meets both edges. */
  wordmarkWidth?: number
  legal?: React.ReactNode
  /** The studio's own time, and whether someone is there to answer. Pass null to leave it out. */
  clock?: StudioClock | null
  surface?: Surface
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_DETAILS = [
  {
    label: "Studio",
    lines: ["Rua do Almada 412", "4050-034 Porto, Portugal"],
  },
]

const DEFAULT_GROUPS: MarketingLinkGroup[] = [
  {
    label: "Pages",
    links: [
      { label: "Work", href: "#work" },
      { label: "Studio", href: "#studio" },
      { label: "Journal", href: "#journal" },
    ],
  },
  {
    label: "Elsewhere",
    links: [
      { label: "Instagram", href: "#instagram" },
      { label: "Are.na", href: "#arena" },
      { label: "LinkedIn", href: "#linkedin" },
    ],
  },
]

const DEFAULT_CLOCK: StudioClock = {
  city: "Porto",
  timeZone: "Europe/Lisbon",
  opens: 9,
  closes: 18,
  days: [1, 2, 3, 4, 5],
}

/**
 * The invitation is the footer. The email copies with one press, and the
 * studio's own clock says whether anyone is in.
 */
export function FooterStudio({
  title = "Tell us about the place.",
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  linkGroups = DEFAULT_GROUPS,
  wordmark = "Ferrow",
  wordmarkWidth = 2.803,
  legal = "© 2026 Ferrow",
  clock = DEFAULT_CLOCK,
  surface = "inverse",
  id,
  className,
}: FooterStudioProps) {
  return (
    <MarketingSection
      as="footer"
      surface={surface}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(4.5rem, 3rem + 5vw, 8rem)", paddingBottom: 0 }}
    >
      <MarketingContainer>
        <MarketingHeading size="hero" className="-ms-[0.04em] max-w-[12em] [overflow-wrap:anywhere]">
          {title}
        </MarketingHeading>
        {email && <StudioEmail email={email} />}

        <div className="mt-[clamp(4rem,2rem+7vw,9rem)] grid grid-cols-2 gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12">
          <div className="col-span-2 flex flex-wrap gap-x-14 gap-y-8 lg:col-span-8">
            {clock && <StudioTime clock={clock} />}
            {details.map((detail) => (
              <div key={detail.label}>
                <p className="mkt-meta">{detail.label}</p>
                <address className="mt-3 text-[1rem] leading-6 not-italic">
                  {detail.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </div>
            ))}
          </div>
          {linkGroups.map((group) => (
            <nav key={group.label} aria-label={group.label} className="lg:col-span-2">
              <p className="mkt-meta">{group.label}</p>
              <ul className="m-0 mt-2 grid list-none p-0">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      data-touch=""
                      className="mkt-link inline-block py-1 text-[1rem] leading-6 pointer-coarse:py-2.5"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 border-t border-(--mkt-line-strong) py-5">
          <p className="mkt-meta">{legal}</p>
        </div>

        {wordmark && (
          <div aria-hidden="true" className="@container mt-4 overflow-clip pb-(--mkt-gutter)">
            {/* The line ends at the baseline, with room below it only for letters that descend. */}
            <p
              className={cn(
                "m-0 -ms-[0.086em] text-[calc(100cqw/var(--wordmark-width))] leading-[0.75] tracking-[-0.065em] whitespace-nowrap text-(--mkt-ink) [font-weight:500] select-none",
                /[gjpqyQ]/.test(wordmark) && "pb-[0.22em]"
              )}
              style={{ "--wordmark-width": wordmarkWidth } as React.CSSProperties}
            >
              {wordmark}
            </p>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

/** The email, set large, with a button that copies it. */
function StudioEmail({ email }: { email: string }) {
  const [manual, setManual] = React.useState(false)
  const address = React.useRef<HTMLAnchorElement>(null)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
      <a
        ref={address}
        href={`mailto:${email}`}
        className="mkt-link inline-block py-2 text-(length:--mkt-size-quote) leading-[1.2] tracking-[-0.03em] [overflow-wrap:anywhere]"
        data-underline=""
      >
        {email}
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email)
            setManual(false)
            setCopied(true)
          } catch {
            setCopied(false)
            setManual(true)
            if (address.current) {
              const range = document.createRange()
              range.selectNodeContents(address.current)
              const selection = window.getSelection()
              selection?.removeAllRanges()
              selection?.addRange(range)
            }
          }
        }}
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border-0 px-3.5 text-[0.875rem] leading-5 outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) pointer-coarse:h-11",
          copied
            ? "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)"
            : "bg-(--mkt-line) text-(--mkt-ink) hover:bg-(--mkt-line-strong)"
        )}
      >
        {copied ? (
          <CheckIcon aria-hidden="true" className="size-4" strokeWidth={2} />
        ) : (
          <CopyIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
        )}
        <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
      </button>
      {manual && <span role="status" className="mkt-meta">Copy the selected address manually.</span>}
    </div>
  )
}

/** The current minute, which the server does not know. */
const minuteClock = {
  subscribe(onChange: () => void) {
    const timer = window.setInterval(onChange, 15_000)
    return () => window.clearInterval(timer)
  },
  get: () => Math.floor(Date.now() / 60_000),
}

/** The time where the studio is, read once a minute. Blank until the page runs in a browser. */
function StudioTime({ clock }: { clock: StudioClock }) {
  const minute = React.useSyncExternalStore(minuteClock.subscribe, minuteClock.get, () => null)
  const now = minute === null ? null : new Date(minute * 60_000)

  let time = "--:--"
  let state = "\u00a0"
  if (now) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: clock.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    }).formatToParts(now)
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ""
    const hour = Number(get("hour"))
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"))
    const workday = (clock.days ?? [0, 1, 2, 3, 4, 5, 6]).includes(day)
    const open = workday && hour >= clock.opens && hour < clock.closes
    time = `${get("hour")}:${get("minute")}`
    state = open
      ? `In the studio until ${String(clock.closes).padStart(2, "0")}:00`
      : `Closed. We read mail from ${String(clock.opens).padStart(2, "0")}:00`
  }

  return (
    <div>
      <p className="mkt-meta">Now in {clock.city}</p>
      <p className="m-0 mt-2 text-[0.9375rem] leading-6">
        <span className="block text-(length:--mkt-size-title) leading-[1.3] tracking-[-0.019em] tabular-nums">
          {time}
        </span>
        <span className="block text-(--mkt-ink-soft)">{state}</span>
      </p>
    </div>
  )
}

export type { FooterStudioProps, StudioClock }
