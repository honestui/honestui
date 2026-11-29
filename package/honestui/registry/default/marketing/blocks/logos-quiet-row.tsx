import { EXAMPLE_LOGOS } from "@/registry/default/marketing/foundation/example-brands"
import { LogoGroup } from "@/registry/default/marketing/foundation/logo-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import type { MarketingLogo } from "@/registry/default/marketing/foundation/types"

interface LogosQuietRowProps {
  label?: string
  /** Five or six. */
  logos?: MarketingLogo[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** A short label and one row of logos at equal visual weight. */
export function LogosQuietRow({
  label = "Where policies get signed off in Recto",
  logos = EXAMPLE_LOGOS,
  id,
  className,
}: LogosQuietRowProps) {
  return (
    <MarketingSection aria-label={label} id={id} className={className}>
      <MarketingContainer>
        <p className="mkt-meta mb-9 lg:text-center">{label}</p>
        <LogoGroup logos={logos} />
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { LogosQuietRowProps }
