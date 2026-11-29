import * as React from "react"

import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { MediaFrame } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingImage,
  MarketingLink,
} from "@/registry/default/marketing/foundation/types"

interface HeroEditorialStatementProps {
  title?: React.ReactNode
  description?: React.ReactNode
  links?: MarketingLink[]
  image?: MarketingImage
  /** Two short facts under the image, such as a project and a year. */
  caption?: [React.ReactNode, React.ReactNode?]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "See the work", href: "#work" },
  { label: "Start a project", href: "#contact" },
]

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/courtyard.webp",
  srcMobile: "/marketing/arcade.webp",
  alt: "A pale stone courtyard with a tower, a stair and a row of arches under a blue sky.",
  position: "62% 60%",
}

/**
 * The headline carries the page. The paragraph sits in the last four columns,
 * on the headline's last line, and one wide image follows.
 */
export function HeroEditorialStatement({
  title = "A design studio for places people come back to.",
  description = "Ferrow makes identities, signs and websites for museums, hotels and towns. Nine people in Porto, a few clients at a time.",
  links = DEFAULT_LINKS,
  image = DEFAULT_IMAGE,
  caption = ["Casa da Vila, Évora. Identity and wayfinding", "2025"],
  id,
  className,
}: HeroEditorialStatementProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3.5rem, 2rem + 6.4vw, 8.5rem)" }}
    >
      <MarketingContainer size="wide">
        <div className="grid gap-x-(--mkt-column-gap) gap-y-7 lg:grid-cols-12 lg:[align-items:last_baseline]">
          <MarketingHeading
            as="h1"
            size="hero"
            id={titleId}
            className="mkt-enter -ms-[0.04em] max-w-[14em] lg:col-span-8"
          >
            {title}
          </MarketingHeading>
          <div
            className="mkt-enter max-w-[30rem] lg:col-span-4 lg:ps-4"
            style={{ "--mkt-step": 1 } as React.CSSProperties}
          >
            <p className="mkt-lead">{description}</p>
            {links.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                {links.map((link) => (
                  <TextLink key={link.label} link={link} />
                ))}
              </div>
            )}
          </div>
        </div>

        {image && (
          <div
            className="mkt-enter mt-[clamp(2.5rem,1.5rem+4.5vw,5.5rem)]"
            style={{ "--mkt-step": 2 } as React.CSSProperties}
          >
            <MediaFrame
              image={image}
              ratio="2 / 1"
              ratioMobile="4 / 5"
              priority
              caption={
                caption && (
                  <span className="flex justify-between gap-6">
                    <span>{caption[0]}</span>
                    <span className="tabular-nums">{caption[1]}</span>
                  </span>
                )
              }
            />
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroEditorialStatementProps }
