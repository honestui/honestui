import type { ReactNode } from "react"

/** A link the visitor can follow. */
export interface MarketingLink {
  label: string
  href: string
  /** Announced as a new tab and marked with an arrow. */
  external?: boolean
}

/** A button-style link. The first action in a group is the primary one. */
export interface MarketingAction extends MarketingLink {
  variant?: "default" | "accent" | "outline" | "secondary" | "ghost"
}

export interface MarketingImage {
  src: string
  /** Shown instead of `src` in the dark theme. */
  srcDark?: string
  /** A different crop for small screens. */
  srcMobile?: string
  /** Leave empty only when the image adds nothing to the text beside it. */
  alt: string
  /** CSS object-position, so the focal point survives the crop. */
  position?: string
}

export interface MarketingPerson {
  name: string
  role?: string
  company?: string
  portrait?: MarketingImage
}

export interface MarketingLogo {
  name: string
  /** An SVG or image. Its accessible name comes from `name`. */
  mark: ReactNode
  href?: string
}

export interface MarketingLinkGroup {
  label: string
  links: MarketingLink[]
}

export interface MarketingQuestion {
  question: string
  answer: ReactNode
}
