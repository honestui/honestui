import "./landing.css";

import type { Metadata } from "next"

import { LandingPage } from "@/components/landing/landing-page"
import { ThemeScope } from "@/components/landing/theme-scope"
import { SITE_TITLE } from "@/globals/constants/site"

// The root layout's title, description, and social cards describe this page.
export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  alternates: {
    canonical: "/",
    types: {
      "text/markdown": "/index.md",
    },
  },
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-4)] text-sm font-medium shadow-[var(--hui-shadow-lifted)] outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:[outline:var(--hui-focus-ring)]"
      >
        Skip to main content
      </a>

      <ThemeScope className="min-h-screen bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)]">
        <LandingPage />
      </ThemeScope>
    </div>
  )
}
