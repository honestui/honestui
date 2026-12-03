import type { ReactNode } from "react"

import { LandingHeader } from "@/components/landing/landing-header"
import landing from "@/components/landing/landing.module.css"
import { SmoothScroll } from "@/components/landing/smooth-scroll"
import { SiteFooter } from "@/components/site/site-footer"

/** Header, scrolling, and footer for the pages that share the landing page's style. */
export function SiteShell({
  children,
  closing = false,
  mainId = "main-content",
  skipLabel = "Skip to main content",
  wide = false,
}: {
  children: ReactNode
  /** The page ends in a closing section that the footer's wave sits behind, as the landing page does. */
  closing?: boolean
  mainId?: string
  skipLabel?: string
  /** Grow with large screens, as the landing page does. */
  wide?: boolean
}) {
  return (
    <div className="min-h-screen bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]">
      <a
        className="sr-only z-50 rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-4)] text-sm font-medium shadow-[var(--hui-shadow-lifted)] outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:[outline:var(--hui-focus-ring)]"
        href={`#${mainId}`}
      >
        {skipLabel}
      </a>
      <div className={wide ? `${landing.page} ${landing.wide}` : landing.page}>
        <SmoothScroll />
        <LandingHeader ctaOnScroll />
        {children}
        <SiteFooter short={!closing} />
      </div>
    </div>
  )
}
