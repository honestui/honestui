"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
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
const translate = (
  groups: MarketingLinkGroup[],
  labels: string[],
  words: string[][],
): MarketingLinkGroup[] =>
  groups.map((group, index) => ({
    label: labels[index],
    links: group.links.map((item, position) => ({
      ...item,
      label: words[index][position] ?? item.label,
    })),
  }))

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

const DEFAULT_DESCRIPTION = "Document approval for teams whose words have to be right."
const DEFAULT_UTILITY = ["Privacy", "Terms", "Cookies"].map(link)

const DEFAULT_LANGUAGES: FooterLanguage[] = [
  {
    code: "sv",
    label: "Svenska",
    description: "Dokumentgodkännande för team vars ord måste stämma.",
    groups: translate(
      DEFAULT_GROUPS,
      ["Produkt", "Resurser", "Företaget", "Support"],
      [
        ["Dokument", "Godkännanden", "Versioner", "Sök", "Priser"],
        ["Guider", "Mallar", "Ändringslogg", "Driftstatus"],
        ["Om oss", "Kunder", "Jobba hos oss", "Press"],
        ["Hjälpcenter", "Kontakt", "Säkerhet", "Dataregioner"],
      ],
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
      DEFAULT_GROUPS,
      ["Produkt", "Ressourcen", "Unternehmen", "Hilfe"],
      [
        ["Dokumente", "Freigaben", "Versionen", "Suche", "Preise"],
        ["Anleitungen", "Vorlagen", "Änderungen", "Status"],
        ["Über uns", "Kunden", "Karriere", "Presse"],
        ["Hilfe-Center", "Kontakt", "Sicherheit", "Datenregionen"],
      ],
    ),
    utilityLinks: DEFAULT_UTILITY.map((item, index) => ({
      ...item,
      label: ["Datenschutz", "AGB", "Cookies"][index],
    })),
  },
]

/**
 * A brand column and four link groups on one twelve-column grid. The legal
 * line carries a language switch, and the whole directory changes with it.
 */
export function FooterDirectory({
  logo = <RectoLogo />,
  homeHref = "/",
  description = DEFAULT_DESCRIPTION,
  groups = DEFAULT_GROUPS,
  copyright = "© 2026 Recto Software AB",
  utilityLinks = DEFAULT_UTILITY,
  languageLabel = "English",
  languages,
  onLanguageChange,
  surface = "wash",
  id,
  className,
}: FooterDirectoryProps) {
  const switchId = React.useId()
  // The example translations only fit the example links.
  const isExample =
    groups === DEFAULT_GROUPS &&
    description === DEFAULT_DESCRIPTION &&
    utilityLinks === DEFAULT_UTILITY
  const others = languages ?? (isExample ? DEFAULT_LANGUAGES : [])
  const [code, setCode] = React.useState("default")
  const current = others.find((language) => language.code === code)

  const shown = {
    description: current ? (current.description ?? description) : description,
    groups: current?.groups ?? groups,
    utilityLinks: current?.utilityLinks ?? utilityLinks,
  }
  const options = [{ code: "default", label: languageLabel }, ...others]

  return (
    <MarketingSection
      as="footer"
      surface={surface}
      id={id}
      className={className}
      style={{
        paddingTop: "clamp(4rem, 3.2rem + 2.6vw, 6rem)",
        paddingBottom: 0,
      }}
    >
      <MarketingContainer>
        {/* The brand and the language it speaks, on one line above the sentence. */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4">
          <a href={homeHref} className="mkt-link inline-flex" data-touch="">
            {logo}
          </a>
          {others.length > 0 && (
            <fieldset className="m-0 min-w-0 border-0 p-0">
              <legend className="sr-only">Language</legend>
              <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-[1.5rem] bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_6%)] p-1">
                {options.map((option) => (
                  <label
                    key={option.code}
                    lang={option.code === "default" ? undefined : option.code}
                    className={cn(
                      "inline-flex h-10 cursor-pointer items-center rounded-full px-2 text-[0.9375rem] min-[360px]:px-3 sm:px-4 leading-5 tracking-[-0.008em] has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-1 motion-safe:transition-[background-color,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      code === option.code
                        ? "bg-(--mkt-frame) text-(--mkt-ink) [font-weight:500]"
                        : "text-(--mkt-ink-soft) hover:bg-[color-mix(in_oklch,var(--mkt-frame)_50%,transparent)] hover:text-(--mkt-ink)",
                    )}
                  >
                    <input
                      type="radio"
                      name={`${switchId}-language`}
                      value={option.code}
                      checked={code === option.code}
                      onChange={() => {
                        setCode(option.code)
                        onLanguageChange?.(option.code)
                      }}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        <div className="mt-[clamp(2rem,1.5rem+1.5vw,3rem)] grid gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12">
          {shown.description && (
            <p
              key={code}
              lang={current?.code}
              className="mkt-swap m-0 max-w-[17em] text-[clamp(2rem,1.45rem+2.2vw,3.25rem)] leading-[1.04] tracking-[-0.04em] text-(--mkt-ink) -ms-[0.03em] [text-wrap:balance] [font-weight:500] lg:col-span-8"
            >
              {shown.description}
            </p>
          )}
        </div>

        <div
          key={code}
          lang={current?.code}
          className="mt-[clamp(3.5rem,2.5rem+3vw,5.5rem)] grid grid-cols-2 gap-x-(--mkt-column-gap) gap-y-10 sm:grid-cols-4"
        >
          {shown.groups.map((group, index) => (
            <nav
              key={index}
              aria-label={group.label}
              className="mkt-swap"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <p className="mkt-meta">{group.label}</p>
              <ul className="m-0 mt-3 list-none p-0">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="mkt-link inline-block py-1.5 text-[1rem] leading-6 tracking-[-0.011em] hover:text-(--mkt-ink-soft) pointer-coarse:py-2.5"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-[clamp(3.5rem,2.5rem+3vw,5.5rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-(--mkt-line-strong) py-5">
          <p className="mkt-meta">{copyright}</p>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 p-0" lang={current?.code}>
            {shown.utilityLinks.map((item) => (
              <li key={item.href}>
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

export type { FooterDirectoryProps, FooterLanguage }
