"use client"

import * as React from "react"

import { ChevronDown, Globe } from "honestui/icons"
import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
  type Surface,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLink, MarketingLinkGroup } from "@/registry/default/marketing/foundation/types"

interface FooterLanguage {
  /** A language tag, such as "sv" or "de". */
  code: string
  /** The language's own name, such as "Svenska". */
  label: string
  description?: React.ReactNode
  groups: MarketingLinkGroup[]
  utilityLinks?: MarketingLink[]
}

interface FooterDirectoryProps {
  logo?: React.ReactNode
  homeHref?: string
  description?: React.ReactNode
  /** Four groups. */
  groups?: MarketingLinkGroup[]
  copyright?: React.ReactNode
  /** Legal pages, a status page, or a language. */
  utilityLinks?: MarketingLink[]
  /** The name of the language the props above are written in. */
  languageLabel?: string
  /**
   * Other languages the footer can switch to, each with its own groups. The
   * example has Swedish and German; pass your own when you change the links.
   */
  languages?: FooterLanguage[]
  /** Called with the chosen language's code, or "default" for the props above. */
  onLanguageChange?: (code: string) => void
  surface?: Surface
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const slug = (label: string) => `#${label.toLowerCase().replace(/[^a-z]+/g, "-")}`
const link = (label: string): MarketingLink => ({ label, href: slug(label) })

/** The same pages in another language: labels change, addresses stay. */
const translate = (groups: MarketingLinkGroup[], labels: string[], words: string[][]): MarketingLinkGroup[] =>
  groups.map((group, index) => ({
    label: labels[index],
    links: group.links.map((item, position) => ({
      ...item,
      label: words[index][position] ?? item.label,
    })),
  }))

export const RECTO_GROUPS: MarketingLinkGroup[] = [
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

const DEFAULT_DESCRIPTION = "Document approval for teams whose words have to be right."
const DEFAULT_UTILITY = ["Privacy", "Terms", "Cookies"].map(link)

export const RECTO_LANGUAGES: FooterLanguage[] = [
  {
    code: "sv",
    label: "Svenska",
    description: "Dokumentgodkännande för team vars ord måste stämma.",
    groups: translate(
      RECTO_GROUPS,
      ["Produkt", "Resurser", "Företaget", "Support"],
      [
        ["Dokument", "Godkännanden", "Versioner", "Sök", "Priser"],
        ["Guider", "Mallar", "Ändringslogg", "Driftstatus"],
        ["Om oss", "Kunder", "Jobba hos oss", "Press"],
        ["Hjälpcenter", "Kontakt", "Säkerhet", "Dataregioner"],
      ]
    ),
    utilityLinks: DEFAULT_UTILITY.map((item, index) => ({
      ...item,
      label: ["Integritet", "Villkor", "Kakor"][index],
    })),
  },
  {
    code: "de",
    label: "Deutsch",
    description: "Dokumentfreigaben für Teams, deren Worte stimmen müssen.",
    groups: translate(
      RECTO_GROUPS,
      ["Produkt", "Ressourcen", "Unternehmen", "Hilfe"],
      [
        ["Dokumente", "Freigaben", "Versionen", "Suche", "Preise"],
        ["Anleitungen", "Vorlagen", "Änderungen", "Status"],
        ["Über uns", "Kunden", "Karriere", "Presse"],
        ["Hilfe-Center", "Kontakt", "Sicherheit", "Datenregionen"],
      ]
    ),
    utilityLinks: DEFAULT_UTILITY.map((item, index) => ({
      ...item,
      label: ["Datenschutz", "AGB", "Cookies"][index],
    })),
  },
]

/**
 * A brand column and four link groups on one twelve-column grid. The brand
 * column carries a language switch, and the whole directory changes with it.
 */
export function FooterDirectory({
  logo = <RectoLogo />,
  homeHref = "/",
  description = DEFAULT_DESCRIPTION,
  groups = RECTO_GROUPS,
  copyright = "© 2026 Recto Software AB",
  utilityLinks = DEFAULT_UTILITY,
  languageLabel = "English",
  languages,
  onLanguageChange,
  surface = "wash",
  id,
  className,
}: FooterDirectoryProps) {
  // The example translations only fit the example links.
  const isExample =
    groups === RECTO_GROUPS && description === DEFAULT_DESCRIPTION && utilityLinks === DEFAULT_UTILITY
  const others = languages ?? (isExample ? RECTO_LANGUAGES : [])
  const [code, setCode] = React.useState("default")
  const current = others.find((language) => language.code === code)

  const shown = {
    description: current ? (current.description ?? description) : description,
    groups: current?.groups ?? groups,
    utilityLinks: current?.utilityLinks ?? utilityLinks,
  }
  const options = [{ code: "default", label: languageLabel }, ...others]

  return (
    <MarketingSection as="footer" surface={surface} id={id} className={className} style={{ paddingBottom: 0 }}>
      <MarketingContainer>
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_2.3fr]">
          <div className="flex min-w-0 flex-col items-start gap-5">
            <a href={homeHref} className="mkt-link inline-flex" data-touch="">
              {logo}
            </a>
            {shown.description && (
              <p key={code} lang={current?.code} className="mkt-swap mkt-body max-w-[28ch]">
                {shown.description}
              </p>
            )}
            {others.length > 0 && (
              <div className="relative inline-flex max-w-full items-center">
                <Globe
                  aria-hidden="true"
                  strokeWidth={1.6}
                  className="pointer-events-none absolute start-3 size-4"
                />
                <select
                  aria-label="Language"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value)
                    onLanguageChange?.(event.target.value)
                  }}
                  className="h-10 cursor-pointer appearance-none rounded-lg border border-(--mkt-line-strong) bg-transparent ps-9 pe-8 text-sm text-(--mkt-ink) hover:bg-(--mkt-frame) focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  {options.map((option) => (
                    <option
                      key={option.code}
                      value={option.code}
                      lang={option.code === "default" ? undefined : option.code}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 size-3.5" />
              </div>
            )}
          </div>

          <div
            key={code}
            lang={current?.code}
            className="grid grid-cols-2 gap-x-5 gap-y-9 [overflow-wrap:anywhere] sm:grid-cols-4"
          >
            {shown.groups.map((group, index) => (
              <nav
                key={index}
                aria-label={group.label}
                className="mkt-swap"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <p className="mkt-meta text-(--mkt-ink) [font-weight:560]">{group.label}</p>
                <ul className="m-0 mt-3 list-none p-0">
                  {group.links.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        target={item.external ? "_blank" : undefined}
                        rel={item.external ? "noreferrer" : undefined}
                        className="mkt-link inline-block py-1.5 text-[0.9375rem] leading-6 pointer-coarse:py-2.5"
                        data-tone="soft"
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

        <div className="mt-[clamp(2.75rem,2rem+2.5vw,4.5rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-(--mkt-line) py-6">
          <p className="mkt-meta">{copyright}</p>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0" lang={current?.code}>
            {shown.utilityLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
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

export type { FooterDirectoryProps, FooterLanguage }
