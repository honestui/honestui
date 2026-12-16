"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import type {
  MarketingImage,
  MarketingLogo,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

/** The sign-off the quote talks about, shown with its review times. */
interface SignatureRecord {
  /** The document, e.g. "Returns and warranty terms". */
  title: string
  /** Version and outcome, e.g. "Version 7 · All approved". */
  meta: string
  /** Who signed, in order. Mark the people the quote's `claim` is about with `named`. */
  signers: { name: string; role: string; at: string; named?: boolean }[]
  /** One line once everyone has signed. */
  footer?: string
}

interface TestimonialsSignatureQuoteProps {
  quote?: React.ReactNode
  person?: MarketingPerson
  logo?: MarketingLogo
  /** The customer's place or product. Leave it out for a type-only section. */
  image?: MarketingImage | null
  /**
   * Words from a plain-text `quote`. Pointing at or focusing them lights up
   * the `named` signers on the record.
   */
  claim?: string
  /** The sign-off the quote is about, shown below the attribution. Pass `null` for the photo alone. */
  record?: SignatureRecord | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/kiln.webp",
  alt: "Hanne Lindqvist passing a ceramic bowl across the workbench at Kiln.",
  position: "50% 28%",
}

const DEFAULT_RECORD: SignatureRecord = {
  title: "Returns and warranty terms",
  meta: "Version 7 · All approved",
  signers: [
    { name: "Jens Moller", role: "Legal", at: "08:12" },
    { name: "Ida Berg", role: "Phone support", at: "09:40", named: true },
    { name: "Tomas Ek", role: "Phone support", at: "09:52", named: true },
    { name: "Lea Nyman", role: "Phone support", at: "10:05", named: true },
  ],
}

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={cn("size-4 shrink-0", className)}>
      <circle cx="8" cy="8" r="7.25" fill="currentColor" />
      <path
        d="m5 8.2 2 2 4-4.3"
        stroke="var(--mkt-frame)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function RecordCard({ record, lit, className }: { record: SignatureRecord; lit: boolean; className?: string }) {
  return (
    <div className={cn("w-full border-t border-(--mkt-line) pt-5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-1 pb-3">
        <p className="m-0 text-[0.9375rem] leading-6 tracking-[-0.01em] text-(--mkt-ink) [font-weight:500]">
          {record.title}
        </p>
        <p className="m-0 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">{record.meta}</p>
      </div>
      <ol
        aria-label="Signed by"
        className="-mx-2 my-0 grid list-none grid-cols-1 gap-x-2 gap-y-1 p-0 sm:grid-cols-2"
      >
        {record.signers.map((signer) => {
          const on = lit && signer.named
          return (
            <li
              key={signer.name}
              className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm leading-5",
                "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                on ? "bg-(--mkt-accent-wash)" : "bg-transparent"
              )}
            >
              <Check
                className={cn(
                  "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                  on ? "text-(--mkt-accent)" : "text-(--hui-success-9)"
                )}
              />
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className={on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink)"}>{signer.name}</span>
                <span className="block text-xs text-(--mkt-ink-soft)">{signer.role}</span>
              </span>
              <span className="shrink-0 text-xs text-(--mkt-ink-soft) tabular-nums">{signer.at}</span>
            </li>
          )
        })}
      </ol>
      {record.footer && (
        <p className="m-0 mt-1 rounded-[calc(var(--mkt-radius-frame)-0.25rem)] bg-(--mkt-frame) px-4 py-2.5 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
          {record.footer}
        </p>
      )}
    </div>
  )
}

/**
 * One quote set large, with the customer's portrait
 * beside it. The sign-off the quote talks about sits under it, by the person:
 * point at the claim in the quote and the people it names light up.
 */
export function TestimonialsSignatureQuote({
  quote = "Customers used to tell us when a policy changed. Now the people who answer the phone approve it first.",
  person = PEOPLE.hanne,
  logo = LOGOS.kiln,
  image = DEFAULT_IMAGE,
  claim = "the people who answer the phone",
  record = DEFAULT_RECORD,
  id,
  className,
}: TestimonialsSignatureQuoteProps) {
  const [lit, setLit] = React.useState(false)
  const [pinned, setPinned] = React.useState(false)
  const shownRecord = image ? record : null
  const at = typeof quote === "string" && claim && shownRecord ? quote.indexOf(claim) : -1
  const on = lit || pinned

  const text =
    typeof quote === "string" && at >= 0 ? (
      <>
        {quote.slice(0, at)}
        {/* A span, so the phrase wraps with the line; a button would box it. */}
        <span
          role="button"
          tabIndex={0}
          aria-pressed={pinned}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              setLit(false)
              setPinned((value) => !value)
            }
          }}
          onPointerEnter={(event) => event.pointerType !== "touch" && setLit(true)}
          onPointerLeave={() => setLit(false)}
          onFocus={(event) => setLit(event.currentTarget.matches(":focus-visible"))}
          onBlur={() => setLit(false)}
          onClick={() => {
            setLit(false)
            setPinned((value) => !value)
          }}
          className={cn(
            "cursor-pointer rounded-(--hui-radius-1) underline decoration-[0.06em] underline-offset-[0.16em] outline-none [box-decoration-break:clone] focus-visible:[outline:var(--hui-focus-ring)]",
            "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
            on
              ? "bg-(--mkt-accent-wash) text-(--mkt-accent-ink) decoration-transparent"
              : "decoration-(--mkt-line-strong) hover:decoration-current"
          )}
        >
          {claim}
        </span>
        {quote.slice(at + claim.length)}
      </>
    ) : (
      quote
    )

  return (
    <MarketingSection aria-label="Customer quote" id={id} className={className}>
      <MarketingContainer>
        <div
          className={cn(
            "grid grid-cols-1 gap-x-[clamp(2rem,6vw,5.5rem)] gap-y-7",
            image && "lg:grid-cols-12 lg:items-stretch"
          )}
        >
          {image && (
            <div className="relative lg:col-span-5">
              <div className="relative aspect-[5/4] overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash) sm:aspect-[3/2] lg:aspect-auto lg:h-full lg:min-h-[32rem]">
                <ThemedImage image={image} />
              </div>
            </div>
          )}

          <div
            className={cn(
              "flex min-w-0 flex-col justify-center gap-8",
              image ? "lg:col-span-7 lg:py-6" : "mx-auto max-w-[54rem]"
            )}
          >
            {logo && <LogoItem logo={logo} className="h-8 self-start sm:[zoom:1.2]" />}
            <blockquote className="m-0">
              <p className="m-0 font-medium text-[clamp(1.8rem,1.1rem+2.25vw,2.875rem)] leading-[1.19] tracking-[-0.024em] text-pretty text-(--mkt-ink) [hanging-punctuation:first]">
                “{text}”
              </p>
            </blockquote>
            <PersonAttribution person={person} showPortrait={image !== DEFAULT_IMAGE} />
            {shownRecord && <RecordCard record={shownRecord} lit={on} />}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { SignatureRecord, TestimonialsSignatureQuoteProps }
