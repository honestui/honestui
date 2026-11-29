import * as React from "react"

import { cn } from "@/lib/utils"

import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLinkGroup } from "@/registry/default/marketing/foundation/types"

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

/** The invitation is the footer. Everything else is small and well aligned. */
export function FooterStudio({
  title = "Tell us about the place.",
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  linkGroups = DEFAULT_GROUPS,
  wordmark = "Ferrow",
  wordmarkWidth = 2.803,
  legal = "© 2026 Ferrow",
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
      <MarketingContainer size="wide">
        <MarketingHeading size="hero" className="-ms-[0.04em] max-w-[12em] [overflow-wrap:anywhere]">
          {title}
        </MarketingHeading>
        {email && (
          <a
            href={`mailto:${email}`}
            className="mkt-link mt-4 inline-block py-2 text-(length:--mkt-size-quote) leading-[1.2] tracking-[-0.03em] [overflow-wrap:anywhere]"
            data-underline=""
          >
            {email}
          </a>
        )}

        <div className="mt-[clamp(4rem,2rem+7vw,9rem)] grid grid-cols-2 gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12">
          <div className="col-span-2 flex flex-wrap gap-x-14 gap-y-8 lg:col-span-8">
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
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-[0.5px] border-(--mkt-line-strong) py-5">
          <p className="mkt-meta">{legal}</p>
          <a href="#top" className="mkt-link mkt-meta" data-tone="soft" data-touch="">
            Back to top
          </a>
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

export type { FooterStudioProps }
