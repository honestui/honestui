import * as React from "react"

import { cn } from "@/lib/utils"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { MediaFrame } from "@/registry/default/marketing/foundation/media-frame"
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

interface TestimonialsSignatureQuoteProps {
  quote?: React.ReactNode
  person?: MarketingPerson
  logo?: MarketingLogo
  /** The customer's place or product. Leave it out for a type-only section. */
  image?: MarketingImage | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/vessels.webp",
  alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
  position: "0% 50%",
}

/** One quote, large enough to read slowly, and the person who said it. */
export function TestimonialsSignatureQuote({
  quote = "We used to find out a policy had changed when a customer told us. Now the people who answer the phone approve it before it goes out.",
  person = PEOPLE.hanne,
  logo = LOGOS.kiln,
  image = DEFAULT_IMAGE,
  id,
  className,
}: TestimonialsSignatureQuoteProps) {
  return (
    <MarketingSection aria-label="Customer quote" id={id} className={className}>
      <MarketingContainer>
        <figure
          className={cn(
            "m-0 grid gap-x-[clamp(2.5rem,1rem+5vw,6rem)] gap-y-9",
            image && "lg:grid-cols-12"
          )}
        >
          {image && (
            <MediaFrame image={image} ratio="20 / 21" ratioMobile="4 / 3" className="lg:col-span-5" />
          )}
          <div
            className={cn(
              "flex flex-col gap-8 lg:gap-12",
              image ? "lg:col-span-7 lg:justify-between lg:py-2" : "max-w-[60rem]"
            )}
          >
            {logo && <LogoItem logo={logo} className="h-8" />}
            <blockquote className="m-0 lg:my-auto">
              <p className="mkt-quote -indent-[0.42em] text-(--mkt-ink) max-sm:indent-0">
                “{quote}”
              </p>
            </blockquote>
            <figcaption>
              <PersonAttribution person={person} />
            </figcaption>
          </div>
        </figure>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { TestimonialsSignatureQuoteProps }
