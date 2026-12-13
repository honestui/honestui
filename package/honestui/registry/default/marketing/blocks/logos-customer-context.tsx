"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"
import { SceneStatus } from "@/registry/default/marketing/scenes/parts"

/** The document a customer approves, drawn as a page. */
interface ContextDocument {
  title: string
  /** Version, owner or scope, e.g. "Version 7 · 14 languages". */
  meta: string
  /** One sentence from the page, so it reads as a real document. */
  excerpt: string
  /** Who signs it, in order, with when. The first three are drawn. */
  approvers: { name: string; role: string; at?: string }[]
  /** The footer line once everyone has signed. */
  signed: string
}

interface ContextCustomer {
  logo: MarketingLogo
  note: string
  document?: ContextDocument
}

interface LogosCustomerContextProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Six reads best. Keep each note under about ten words. Add a `document` to draw it. */
  customers?: ContextCustomer[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CUSTOMERS: ContextCustomer[] = [
  {
    logo: LOGOS.osprey,
    note: "Safety notices, approved by five depots",
    document: {
      title: "Safety notice 14: platform edge works",
      meta: "Version 3 · 5 depots",
      excerpt: "From 3 March, platforms 2 and 3 at Lennox Street close between 22:00 and 05:00.",
      approvers: [
        { name: "Dario Bellini", role: "General counsel", at: "26 Feb, 09:12" },
        { name: "Aoife Kerr", role: "Lennox depot", at: "26 Feb, 11:40" },
        { name: "Marek Novak", role: "Holloway depot", at: "26 Feb, 14:05" },
        { name: "Ruth Ansah", role: "Calder depot" },
        { name: "Sam Ellery", role: "Wexford depot" },
        { name: "Joan Pike", role: "Marsh Lane depot" },
      ],
      signed: "Printed at every depot with the same footer",
    },
  },
  {
    logo: LOGOS.kiln,
    note: "Returns and warranty terms in 14 languages",
    document: {
      title: "Returns and warranty terms",
      meta: "Version 7 · 14 languages",
      excerpt: "Unused pieces can be returned within 60 days, and seconds within 30.",
      approvers: [
        { name: "Hanne Lindqvist", role: "Operations", at: "Mon, 10:02" },
        { name: "Jens Moller", role: "Legal", at: "Mon, 15:30" },
        { name: "Ida Berg", role: "Customer care", at: "Tue, 08:47" },
      ],
      signed: "Translations wait until the English is signed",
    },
  },
  {
    logo: LOGOS.fathom,
    note: "Test protocols with a named approver",
    document: {
      title: "Test protocol TP-114",
      meta: "Revision C · Stability study",
      excerpt: "Samples are held at 40 °C and 75% humidity and read at weeks 1, 2, 4 and 8.",
      approvers: [
        { name: "Sol Martínez", role: "Quality lead", at: "12 May, 16:20" },
        { name: "Theo Grant", role: "Study director", at: "13 May, 09:05" },
      ],
      signed: "Every revision kept, with who approved it",
    },
  },
  {
    logo: LOGOS.alder,
    note: "Engagement letters, signed off the same day",
    document: {
      title: "Engagement letter: Marlow Estates",
      meta: "Version 2 · Client ready",
      excerpt: "Our fees for the lease review are fixed at £4,800, payable on completion.",
      approvers: [
        { name: "Priya Shah", role: "Associate", at: "Today, 07:31" },
        { name: "Ted Okafor", role: "Managing partner", at: "Today, 07:52" },
      ],
      signed: "Approved from a phone at 07:52",
    },
  },
  {
    logo: LOGOS.harrow,
    note: "One supplier code across 60 shops",
    document: {
      title: "Supplier code of conduct",
      meta: "Version 12 · 60 shops",
      excerpt: "Suppliers publish the factories they use and allow one unannounced visit a year.",
      approvers: [
        { name: "Wren Adeyemi", role: "Director of policy", at: "3 Apr, 12:15" },
        { name: "Callum Reid", role: "Buying", at: "3 Apr, 14:48" },
        { name: "Nadia Haddad", role: "Legal", at: "4 Apr, 10:01" },
        { name: "Owen Price", role: "Sustainability", at: "4 Apr, 16:30" },
      ],
      signed: "The same version in every shop's binder",
    },
  },
  {
    logo: LOGOS.tidewater,
    note: "Board papers, with every version kept",
    document: {
      title: "Board paper: Q3 capital plan",
      meta: "Version 5 · For the 18 September board",
      excerpt: "We propose moving £2.1m from the depot refit to the new berth at Calder Quay.",
      approvers: [
        { name: "Noor Haddad", role: "Chief of staff", at: "11 Sep, 17:20" },
        { name: "Felix Ward", role: "Finance director", at: "12 Sep, 09:34" },
        { name: "Grace Lim", role: "Company secretary", at: "12 Sep, 11:02" },
      ],
      signed: "Five versions kept, the board sees the last",
    },
  },
]

function DocumentPage({
  customer,
  doc,
  hidden,
  className,
}: {
  customer: ContextCustomer
  doc: ContextDocument
  hidden: boolean
  className?: string
}) {
  const shown = doc.approvers.slice(0, 3)
  const more = doc.approvers.length - shown.length

  return (
    <div
      aria-hidden={hidden || undefined}
      aria-label={`${customer.logo.name}: ${doc.title}`}
      role="group"
      className={cn("mkt-frame flex flex-col [grid-area:1/1]", hidden ? "invisible" : "mkt-swap", className)}
    >
      {/* The page's own line: which version, and that it is signed. */}
      <header className="flex items-center justify-between gap-4 border-b border-(--mkt-line) px-5 py-3.5 sm:px-8">
        <span className="min-w-0 truncate text-[0.875rem] leading-5 text-(--mkt-ink-soft) tabular-nums">{doc.meta}</span>
        <SceneStatus status="approved" className="text-[0.875rem]" />
      </header>

      <div className="px-5 pt-6 pb-6 sm:px-8 sm:pt-7 sm:pb-7">
        <p className="m-0 text-[1.375rem] leading-[1.25] tracking-[-0.024em] text-(--mkt-ink) [font-weight:500] [text-wrap:balance] sm:text-[1.625rem]">
          {doc.title}
        </p>
        <p className="m-0 mt-4 max-w-[36rem] text-[1rem] leading-[1.6] text-(--mkt-ink) [text-wrap:pretty]">
          {doc.excerpt}
        </p>
      </div>

      <div className="flex-1 bg-(--mkt-frame-inset) px-5 py-5 sm:px-8">
        <ol className="m-0 flex list-none flex-col gap-3 p-0" aria-label="Approved by">
          {shown.map((person) => (
            <li key={person.name} className="flex items-center gap-3 text-[0.9375rem] leading-5">
              <Portrait person={person} size="sm" className="bg-(--mkt-frame)" />
              <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:gap-1.5">
                <span className="truncate">{person.name}</span>
                <span className="truncate text-(--mkt-ink-soft)">
                  <span aria-hidden="true" className="max-sm:hidden">· </span>
                  {person.role}
                </span>
              </span>
              {person.at && (
                <span className="shrink-0 text-[0.875rem] text-(--mkt-ink-soft) tabular-nums">
                  <span className="sr-only">Signed </span>
                  {person.at}
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="mkt-meta mt-4">
          {more > 0 ? `and ${more} more · ` : ""}
          {doc.signed}
        </p>
      </div>
    </div>
  )
}

/**
 * Each logo with a few words on what that customer uses the product for.
 * The page beside the list runs past the panel's bottom edge.
 * Pointing at or choosing a customer opens the page they approve, with the
 * people who signed it.
 */
export function LogosCustomerContext({
  title = "What they approve with Recto",
  description = "Choose a customer to see the page they sign off.",
  customers = DEFAULT_CUSTOMERS,
  id,
  className,
}: LogosCustomerContextProps) {
  const titleId = React.useId()
  const panelId = React.useId()
  const withDocs = customers.filter((item) => item.document)
  const [active, setActive] = React.useState(() => Math.max(0, customers.findIndex((item) => item.document)))

  // Customers without a document keep the still layout: logo above note.
  if (withDocs.length === 0) {
    return (
      <MarketingSection aria-labelledby={titleId} id={id} className={className}>
        <MarketingContainer>
          <SectionHeading titleId={titleId} title={title} description={description} />
          <ul className="m-0 mt-(--mkt-head-gap) grid list-none gap-x-(--mkt-column-gap) gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {customers.map(({ logo, note }) => (
              <li key={logo.name}>
                <div className="flex h-8 items-center">
                  <LogoItem logo={logo} />
                </div>
                <p className="mkt-body mt-4 max-w-[20rem]">{note}</p>
              </li>
            ))}
          </ul>
        </MarketingContainer>
      </MarketingSection>
    )
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12 lg:items-stretch">
          <ul className="m-0 flex list-none flex-col gap-1 p-0 lg:col-span-5 lg:-ms-4" aria-label="Customers">
            {customers.map((customer, index) => {
              const on = index === active
              const has = Boolean(customer.document)
              return (
                <li key={customer.logo.name}>
                  <button
                    type="button"
                    disabled={!has}
                    aria-pressed={on}
                    aria-controls={panelId}
                    onPointerEnter={() => has && setActive(index)}
                    onFocus={() => has && setActive(index)}
                    onClick={() => has && setActive(index)}
                    className={cn(
                      "group/row flex w-full cursor-pointer flex-col items-start gap-2 rounded-(--mkt-radius-frame) border-0 px-4 py-4 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default sm:flex-row sm:items-center sm:gap-6",
                      "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                      on ? "bg-(--mkt-wash)" : "bg-transparent"
                    )}
                  >
                    <span className="flex h-8 w-44 shrink-0 items-center">
                      <LogoItem
                        logo={customer.logo}
                        className={cn(
                          "sm:[zoom:1.12] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                          on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft) group-hover/row:text-(--mkt-ink)"
                        )}
                      />
                    </span>
                    <span
                      className={cn(
                        "text-[0.9375rem] leading-6 text-pretty motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {customer.note}
                    </span>
                  </button>
                  {/* On a phone the page opens under the customer, not far below the list. */}
                  {on && customer.document && (
                    <div className="mt-1 mb-3 grid rounded-(--mkt-radius-panel) bg-(--mkt-accent-wash) p-2 lg:hidden">
                      <DocumentPage customer={customer} doc={customer.document} hidden={false} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {/*
            The page sits in a flat panel and runs past its bottom edge, so it
            reads as a page in the product, not a card.
          */}
          <div
            id={panelId}
            aria-live="polite"
            className="relative hidden overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-accent-wash) lg:col-span-7 lg:block lg:min-h-[31rem]"
          >
            <div className="absolute inset-x-10 top-10 -bottom-4 grid">
              {/* Every page shares one cell, so switching never moves the layout. */}
              {customers.map((customer, index) =>
                customer.document ? (
                  <DocumentPage
                    key={customer.logo.name}
                    customer={customer}
                    doc={customer.document}
                    hidden={index !== active}
                    className="h-full"
                  />
                ) : null
              )}
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContextCustomer, ContextDocument, LogosCustomerContextProps }
