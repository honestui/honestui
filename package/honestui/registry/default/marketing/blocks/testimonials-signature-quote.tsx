"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import type {
  MarketingImage,
  MarketingLogo,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

/** The sign-off the quote talks about, shown beside the person who said it. */
interface SignatureRecord {
  /** The document, e.g. "Returns and warranty terms". */
  title: string
  /** Version and outcome, e.g. "Version 7 · Approved before it went out". */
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
  /** The sign-off the quote is about, pinned to the image. Pass `null` for the photo alone. */
  record?: SignatureRecord | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/vessels.webp",
  alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
  position: "28% 50%",
}

const DEFAULT_RECORD: SignatureRecord = {
  title: "Returns and warranty terms",
  meta: "Version 7 · Approved before it went out",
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
    <div className={cn("w-full rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-1.5 sm:w-[23rem]", className)}>
      <div className="px-4 pt-3.5 pb-3">
        <p className="m-0 text-[0.9375rem] leading-6 tracking-[-0.01em] text-(--mkt-ink) [font-weight:500]">
          {record.title}
        </p>
        <p className="m-0 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">{record.meta}</p>
      </div>
      <ol aria-label="Signed by" className="m-0 flex list-none flex-col gap-0.5 p-0">
        {record.signers.map((signer) => {
          const on = lit && signer.named
          return (
            <li
              key={signer.name}
              className={cn(
                "flex items-center gap-3 rounded-[calc(var(--mkt-radius-frame)-0.25rem)] px-4 py-2 text-[0.875rem] leading-5",
                "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                on ? "bg-(--mkt-accent-wash)" : "bg-transparent"
              )}
            >
              <Check
                className={cn(
                  "motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                  on ? "text-(--mkt-accent)" : "text-(--mkt-ink-faint)"
                )}
              />
              <span className="min-w-0 flex-1 truncate">
                <span className={on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink)"}>{signer.name}</span>
                <span className="text-(--mkt-ink-soft)"> · {signer.role}</span>
              </span>
              <span className="shrink-0 text-[0.8125rem] text-(--mkt-ink-soft) tabular-nums">{signer.at}</span>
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
 * One quote set large, with the customer's photo running off the page edge
 * beside it. The sign-off the quote talks about sits under it, by the person:
 * point at the claim in the quote and the people it names light up.
 */
export function TestimonialsSignatureQuote({
  quote = "We used to find out a policy had changed when a customer told us. Now the people who answer the phone approve it before it goes out.",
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
              setPinned((value) => !value)
            }
          }}
          onPointerEnter={() => setLit(true)}
          onPointerLeave={() => setLit(false)}
          onFocus={() => setLit(true)}
          onBlur={() => setLit(false)}
          onClick={() => setPinned((value) => !value)}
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
        <figure
          className={cn(
            "m-0 grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-10",
            image && "lg:grid-cols-12 lg:items-stretch"
          )}
        >
          {image && (
            // The photo runs off the page edge and is left whole: the record sits with the quote.
            <div className="relative -mx-(--mkt-gutter) lg:col-span-5 lg:me-0 lg:-ms-[max(var(--mkt-gutter),calc((100vw-var(--mkt-width))/2))]">
              <div className="relative aspect-[4/3] overflow-hidden bg-(--mkt-wash) sm:aspect-[3/2] lg:aspect-auto lg:h-full lg:min-h-[40rem] lg:rounded-e-(--mkt-radius-panel)">
                <ThemedImage image={image} />
              </div>
            </div>
          )}

          <div
            className={cn(
              "flex flex-col gap-10",
              image ? "lg:col-span-7 lg:justify-between lg:pt-1 lg:pb-2 lg:ps-[clamp(0rem,-3rem+5vw,3rem)]" : "max-w-[60rem]"
            )}
          >
            {logo && <LogoItem logo={logo} className="h-8 self-start sm:[zoom:1.2]" />}
            <blockquote className="m-0">
              <p className="m-0 -indent-[0.42em] text-[clamp(1.875rem,1.2rem+2.3vw,3.25rem)] leading-[1.1] tracking-[-0.038em] text-(--mkt-ink) [font-family:var(--mkt-font-display)] [font-weight:var(--mkt-weight-display)] [hanging-punctuation:first] [text-wrap:pretty] supports-[hanging-punctuation:first]:indent-0">
                “{text}”
              </p>
            </blockquote>
            {/* The person, and beside them the sign-off their words describe. */}
            <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
              <figcaption>
                <PersonAttribution person={person} />
              </figcaption>
              {shownRecord && <RecordCard record={shownRecord} lit={on} className="sm:w-[23rem] xl:shrink-0" />}
            </div>
          </div>
        </figure>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { SignatureRecord, TestimonialsSignatureQuoteProps }
