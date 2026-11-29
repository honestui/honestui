import * as React from "react"

import { SpoolLogo } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"

interface FooterMinimalProps {
  logo?: React.ReactNode
  homeHref?: string
  description?: React.ReactNode
  links?: MarketingLink[]
  copyright?: React.ReactNode
  legalLinks?: MarketingLink[]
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

/** Two calm rows: the brand with its links, then the legal line. */
export function FooterMinimal({
  logo = <SpoolLogo />,
  homeHref = "/",
  description = "Webhooks that arrive once, in order.",
  links = DEFAULT_LINKS,
  copyright = "© 2026 Spool Systems",
  legalLinks = DEFAULT_LEGAL,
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
        <div className="grid gap-x-12 gap-y-9 border-t-[0.5px] border-(--mkt-line-strong) pt-12 pb-12 md:grid-cols-[1fr_auto] md:pt-14">
          <div>
            <a href={homeHref} className="mkt-link inline-flex" data-touch="">
              {logo}
            </a>
            {description && <p className="mkt-meta mt-3 max-w-[22rem]">{description}</p>}
          </div>
          <nav aria-label="Footer">
            <ul className="m-0 grid list-none grid-cols-2 gap-x-8 p-0 sm:flex sm:flex-wrap">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="mkt-link inline-flex min-h-11 items-center text-[0.9375rem] leading-6 tracking-[-0.008em] md:min-h-0"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t-[0.5px] border-(--mkt-line) py-5">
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

export type { FooterMinimalProps }
