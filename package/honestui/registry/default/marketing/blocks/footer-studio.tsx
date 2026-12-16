"use client"

import * as React from "react"
import { ArrowUpRight, Check as CheckIcon, Copy as CopyIcon } from "honestui/icons"

import { cn } from "@/lib/utils"

import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import {
  FERROW_CLOCK,
  useStudioClock,
  type StudioClock,
} from "@/registry/default/marketing/foundation/studio-clock"
import type { MarketingLinkGroup } from "@/registry/default/marketing/foundation/types"

interface FooterStudioProps {
  title?: React.ReactNode
  email?: string
  /** Address, hours, or a phone number. */
  details?: { label: string; lines: string[] }[]
  linkGroups?: MarketingLinkGroup[]
  /** Set large across the bottom. Pass null to leave it out. */
  wordmark?: string | null
  /** An optional optical width in ems. Without it, the word fits its container. */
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

/**
 * The invitation is the footer. The email copies with one press, and the
 * studio's own clock says whether anyone is in.
 */
export function FooterStudio({
  title = "Have a place in mind?",
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  linkGroups = DEFAULT_GROUPS,
  wordmark = "Ferrow",
  wordmarkWidth,
  legal = "© 2026 Ferrow",
  clock = FERROW_CLOCK,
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
      style={{ paddingTop: "clamp(3rem, 5.8vw, 6rem)", paddingBottom: 0 }}
    >
      <MarketingContainer>
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <div className="min-w-0">
            <MarketingHeading
              size="hero"
              className="-ms-[0.035em] text-[clamp(3rem,5.6vw,5.25rem)] leading-[1.02] tracking-[-0.033em] [overflow-wrap:anywhere]"
            >
              {title}
            </MarketingHeading>
            {email && <StudioEmail email={email} />}
          </div>
          {clock && <StudioTime clock={clock} />}
        </div>
        <div className="mt-[clamp(2rem,4vw,4.25rem)] grid grid-cols-2 gap-x-(--mkt-column-gap) gap-y-8 border-t border-(--mkt-line-strong) pt-7 md:grid-cols-[minmax(0,1.75fr)_1fr_1fr_auto] lg:grid-cols-12">
          <div className="col-span-2 flex flex-wrap gap-x-10 gap-y-6 md:col-span-1 lg:col-span-6">
            {details.map((detail) => (
              <div key={detail.label}>
                <p className="mkt-meta">{detail.label}</p>
                <address className="mt-3 text-[0.9375rem] leading-6 not-italic">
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
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      data-touch=""
                      className="mkt-link inline-block py-1 text-[0.9375rem] leading-6 pointer-coarse:py-2.5"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <p className="mkt-meta col-span-2 md:col-span-1 md:text-end lg:col-span-2">{legal}</p>
        </div>
        {wordmark && <Wordmark text={wordmark} width={wordmarkWidth} />}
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
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <a
        ref={address}
        href={`mailto:${email}`}
        className="mkt-link group/mail inline-flex min-w-0 items-center gap-2 py-2 text-[clamp(1.2rem,2vw,2rem)] leading-[1.2] tracking-[-0.015em] [overflow-wrap:anywhere]"
        data-underline=""
      >
        <span>{email}</span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-[0.9em] shrink-0 motion-safe:transition-transform group-hover/mail:translate-x-0.5 group-hover/mail:-translate-y-0.5"
        />
      </a>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy address"}
        title={copied ? "Copied" : "Copy address"}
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
          "inline-flex size-10 cursor-pointer items-center justify-center gap-2 rounded-full border-0 sm:w-auto sm:px-3.5 text-[0.875rem] leading-5 outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) pointer-coarse:h-11",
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
        <span aria-live="polite" className="max-sm:sr-only">
          {copied ? "Copied" : "Copy address"}
        </span>
      </button>
      {manual && (
        <span role="status" className="mkt-meta">
          Copy the selected address manually.
        </span>
      )}
    </div>
  )
}

/** The dial and label both read the same minute in the studio's time zone. */
function StudioTime({ clock }: { clock: StudioClock }) {
  const local = useStudioClock(clock)
  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <svg
        viewBox="0 0 100 100"
        className="size-20 shrink-0 sm:size-[clamp(6rem,9vw,9.5rem)]"
        aria-hidden="true"
        fill="none"
      >
        <circle cx="50" cy="50" r="50" fill="#ff613b" />
        <g stroke="#241307">
          {Array.from({ length: 60 }, (_, index) => (
            <path
              key={index}
              d={index % 5 === 0 ? "M50 4v9" : "M50 4v3"}
              strokeWidth={index % 5 === 0 ? 2.25 : 0.7}
              transform={`rotate(${index * 6} 50 50)`}
            />
          ))}
          {local && (
            <>
              <path
                d="M50 54V25"
                strokeWidth="5"
                transform={`rotate(${local.hour * 30 + local.minute / 2} 50 50)`}
              />
              <path d="M50 55V13" strokeWidth="3" transform={`rotate(${local.minute * 6} 50 50)`} />
            </>
          )}
        </g>
        <circle cx="50" cy="50" r="2.3" fill="#fff4e5" />
      </svg>
      <div className="min-w-0">
        <p className="mkt-meta">{clock.city}</p>
        <p className="my-1 text-[clamp(1.6rem,3vw,3rem)] leading-none tracking-[-0.045em] tabular-nums">
          {local ? <time dateTime={local.time}>{local.time}</time> : "––:––"}
        </p>
        <p className="mkt-meta">{local?.status ?? "\u00a0"}</p>
      </div>
    </div>
  )
}

/** Measure the same face at a constant size so a font swap can never trigger a resize loop. */
function Wordmark({ text, width }: { text: string; width?: number }) {
  const sample = React.useRef<HTMLSpanElement>(null)
  const mark = React.useRef<HTMLSpanElement>(null)
  const manual = width && width > 0 ? width : undefined
  React.useLayoutEffect(() => {
    const source = sample.current
    const target = mark.current
    if (!source || !target || manual) return
    const fit = () => {
      if (source.offsetWidth)
        target.style.setProperty("--wordmark-width", String(source.offsetWidth / 100 + 0.06))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(source)
    return () => observer.disconnect()
  }, [manual, text])

  return (
    <div
      aria-hidden="true"
      className="@container relative mt-[clamp(2rem,4.5vw,5rem)] overflow-clip pb-(--mkt-gutter) text-[#ff613b] leading-[0.88] tracking-[-0.045em] whitespace-nowrap [font-weight:570]"
    >
      {!manual && (
        <span ref={sample} className="invisible absolute block w-max text-[100px] tracking-[-0.045em]">
          {text}
        </span>
      )}
      <span
        ref={mark}
        className="-ms-[0.035em] block text-[calc(100cqw/var(--wordmark-width))] leading-[0.88] tracking-[-0.045em]"
        style={{ "--wordmark-width": manual ?? 3 } as React.CSSProperties}
      >
        {text}
      </span>
    </div>
  )
}

export type { FooterStudioProps, StudioClock }
