"use client"

import * as React from "react"

import { ChevronDown } from "honestui/icons"

import { cn } from "@/lib/utils"
import { LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingImage, MarketingLogo } from "@/registry/default/marketing/foundation/types"
import { SceneStatus } from "@/registry/default/marketing/scenes/parts"

/** The document a customer approves, drawn as a page. */
interface ContextDocument {
  title: string
  /** Version, owner or scope, e.g. "Version 7 · 14 languages". */
  meta: string
  /** One sentence from the page, so it reads as a real document. */
  excerpt: string
  /** Who signs it, in order, with when. The first three are shown by default. */
  approvers: { name: string; role: string; at?: string }[]
  /** The footer line once everyone has signed. */
  signed: string
}

interface ContextCustomer {
  logo: MarketingLogo
  note: string
  image?: MarketingImage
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
    image: { src: "/marketing/osprey.webp", alt: "", position: "35% 42%" },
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
    image: { src: "/marketing/kiln.webp", alt: "", position: "50% 31%" },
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
    image: { src: "/marketing/fathom.webp", alt: "", position: "45% 47%" },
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
    image: { src: "/marketing/hotel.webp", alt: "", position: "46% 52%" },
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
    image: { src: "/marketing/vessels.webp", alt: "", position: "42% 40%" },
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
    image: { src: "/marketing/tidewater.webp", alt: "", position: "56% 60%" },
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

function DocumentPage({ doc }: { doc: ContextDocument }) {
  const [expanded, setExpanded] = React.useState(false)
  const rest = doc.approvers.length - 3
  const listId = React.useId()
  return (
    <div className="mkt-frame relative w-full self-center rounded-[16px]">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-(--mkt-line) px-4 py-4 sm:px-7">
        <span className="text-sm text-(--mkt-ink-soft)">{doc.meta}</span>
        <SceneStatus status="approved" className="text-sm" />
      </header>

      <div className="p-4 sm:p-7">
        <p className="mkt-serif m-0 text-[clamp(1.375rem,1rem+0.91vw,1.875rem)] leading-[1.15] tracking-[-0.027em] text-balance">
          {doc.title}
        </p>
        <p className="m-0 mt-3 text-base leading-relaxed text-pretty">{doc.excerpt}</p>
      </div>

      <div className="border-t border-(--mkt-line) bg-(--mkt-frame-inset) p-4 sm:px-7 sm:py-5">
        <ol className="m-0 flex list-none flex-col gap-3.5 p-0" aria-label="Approved by" id={listId}>
          {doc.approvers.slice(0, expanded ? doc.approvers.length : 3).map((person) => (
            <li key={person.name} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5">
              <Portrait person={person} size="sm" className="bg-(--mkt-accent-wash)" />
              <span className="flex min-w-[7ch] flex-1 flex-col text-pretty">
                <span className="font-medium">{person.name}</span>
                <span className="text-(--mkt-ink-soft)">{person.role}</span>
              </span>
              {person.at && (
                <span className="ms-auto hidden shrink-0 text-sm text-(--mkt-ink-soft) tabular-nums min-[440px]:block">
                  <span className="sr-only">Signed </span>
                  {person.at}
                </span>
              )}
            </li>
          ))}
        </ol>
        {rest > 0 && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={() => setExpanded((value) => !value)}
            className="mkt-link mt-2 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded text-sm font-medium text-(--mkt-accent-ink)"
          >
            {expanded ? "Show fewer" : `Show ${rest} more${rest === 1 ? " signer" : " signers"}`}
            <ChevronDown aria-hidden="true" className={cn("size-4", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      <p className="m-0 border-t border-dashed border-(--mkt-line-strong) px-4 py-4 text-sm text-pretty text-(--mkt-ink-soft) sm:px-7">
        {doc.signed}
      </p>
    </div>
  )
}

/** A customer list with a signed document inset into a photograph of the team's work. */
export function LogosCustomerContext({
  title = "What our customers sign.",
  description,
  customers = DEFAULT_CUSTOMERS,
  id,
  className,
}: LogosCustomerContextProps) {
  const titleId = React.useId()
  const panelId = React.useId()
  const [selection, setActive] = React.useState("")
  const active =
    customers.find(({ logo, document }) => logo.name === selection && document) ??
    customers.find((item) => item.document)

  if (!customers.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="center" />
        <ul
          className={cn(
            "m-0 mt-8 grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-3",
            active ? "lg:flex" : "gap-8"
          )}
          aria-label="Customers"
        >
          {customers.map((customer) => {
            const { logo, document, note } = customer
            const selected = customer === active
            return (
              <li key={logo.name} className="min-w-0 flex-1">
                {document ? (
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={logo.name}
                    aria-controls={panelId}
                    onClick={() => setActive(logo.name)}
                    className={cn(
                      "flex min-h-14 w-full cursor-pointer items-center justify-center rounded-[14px] border border-transparent py-3 focus-visible:[outline:var(--hui-focus-ring)] sm:min-h-17 motion-safe:transition-colors",
                      selected ? "border-(--mkt-line) bg-(--mkt-wash)" : "hover:bg-(--mkt-wash)"
                    )}
                  >
                    <LogoItem
                      logo={{ ...logo, href: undefined }}
                      className={cn(
                        "max-[400px]:[zoom:0.8] sm:[zoom:1.08] motion-safe:transition-colors",
                        !selected && "text-(--mkt-ink-soft)"
                      )}
                    />
                  </button>
                ) : (
                  <div className="flex flex-col items-center px-1 text-center">
                    <LogoItem logo={logo} className="h-10 max-[400px]:[zoom:0.8] sm:[zoom:1.08]" />
                    <p className="mkt-body mt-3 max-w-[18rem]">{note}</p>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {active?.document && (
          <div
            className="relative isolate mt-5 overflow-hidden rounded-[24px] bg-[#1a2333]"
            id={panelId}
            aria-live="polite"
          >
            {active.image && (
              <ThemedImage
                key={active.logo.name}
                image={active.image}
                className="mkt-swap -z-2 h-[23rem] [mask-image:linear-gradient(#000_75%,transparent)] sm:h-[28rem] lg:h-full lg:[mask-image:none]"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-1 bg-linear-to-b from-black/85 via-black/15 via-30% to-transparent lg:bg-linear-to-t lg:from-black/85 lg:via-black/20 lg:to-transparent"
            />
            <div className="grid min-h-[30rem] grid-cols-1 gap-6 p-3 sm:p-7 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-12">
              <p
                key={active.note}
                className="mkt-swap mt-3 mb-32 max-w-[19ch] self-end px-2 text-[clamp(1.625rem,1.2rem+1.85vw,2.875rem)] leading-[1.11] font-medium tracking-[-0.032em] text-balance text-white lg:mb-1 lg:px-0"
              >
                <span className="sr-only">{active.logo.name}. </span>
                {active.note}
              </p>
              <DocumentPage key={active.logo.name} doc={active.document} />
            </div>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContextCustomer, ContextDocument, LogosCustomerContextProps }
