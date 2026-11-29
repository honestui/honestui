import * as React from "react"

import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import type {
  MarketingLink,
  MarketingLinkGroup,
} from "@/registry/default/marketing/foundation/types"

interface FooterDirectoryProps {
  logo?: React.ReactNode
  homeHref?: string
  description?: React.ReactNode
  /** Four groups. */
  groups?: MarketingLinkGroup[]
  copyright?: React.ReactNode
  /** Legal pages, a status page, or a language. */
  utilityLinks?: MarketingLink[]
  surface?: Surface
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const link = (label: string): MarketingLink => ({
  label,
  href: `#${label.toLowerCase().replace(/[^a-z]+/g, "-")}`,
})

const DEFAULT_GROUPS: MarketingLinkGroup[] = [
  {
    label: "Product",
    links: ["Documents", "Approvals", "Versions", "Search", "Pricing"].map(link),
  },
  {
    label: "Resources",
    links: ["Guides", "Templates", "Changelog", "Status"].map(link),
  },
  {
    label: "Company",
    links: ["About", "Customers", "Careers", "Press"].map(link),
  },
  {
    label: "Support",
    links: ["Help center", "Contact", "Security", "Data regions"].map(link),
  },
]

/** A brand column and four link groups on one twelve-column grid. */
export function FooterDirectory({
  logo = <RectoLogo />,
  homeHref = "/",
  description = "Document approval for teams whose words have to be right.",
  groups = DEFAULT_GROUPS,
  copyright = "© 2026 Recto Software AB",
  utilityLinks = ["Privacy", "Terms", "Cookies"].map(link),
  surface = "wash",
  id,
  className,
}: FooterDirectoryProps) {
  return (
    <MarketingSection
      as="footer"
      surface={surface}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(4rem, 3.2rem + 2.6vw, 6rem)", paddingBottom: 0 }}
    >
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a href={homeHref} className="mkt-link inline-flex" data-touch="">
              {logo}
            </a>
            {description && <p className="mkt-body mt-4 max-w-[17rem]">{description}</p>}
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:col-span-8 lg:gap-x-(--mkt-column-gap)">
            {groups.map((group) => (
              <nav key={group.label} aria-label={group.label}>
                <p className="mkt-meta">{group.label}</p>
                <ul className="m-0 mt-2.5 list-none p-0">
                  {group.links.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="mkt-link inline-block py-1 text-[0.9375rem] leading-6 tracking-[-0.008em] pointer-coarse:py-2.5"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-[clamp(3.5rem,2.5rem+3vw,6rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t-[0.5px] border-(--mkt-line-strong) py-6">
          <p className="mkt-meta">{copyright}</p>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0">
            {utilityLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="mkt-link mkt-meta inline-block py-1"
                  data-tone="soft"
                  data-touch=""
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FooterDirectoryProps }
