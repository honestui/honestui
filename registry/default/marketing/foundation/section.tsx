import * as React from "react"

import { cn } from "@/lib/utils"

import "./marketing.css"

type Surface = "plain" | "wash" | "inverse"

interface MarketingSectionProps extends React.HTMLAttributes<HTMLElement> {
  as?: "section" | "header" | "footer" | "div"
  /**
   * `plain` sits on the page. `wash` is a quiet tint. `inverse` is dark in the
   * light theme and raised in the dark theme.
   */
  surface?: Surface
}

/**
 * Owns the space above and below a section. Blocks never add outer margins of
 * their own, so any two can sit next to each other.
 */
function MarketingSection({
  as: Tag = "section",
  surface = "plain",
  className,
  ...props
}: MarketingSectionProps) {
  return (
    <Tag
      data-slot="marketing-section"
      data-mkt-surface={surface}
      data-theme={surface === "inverse" ? "dark" : undefined}
      className={cn("mkt-section", className)}
      {...props}
    />
  )
}

interface MarketingContainerProps extends React.ComponentProps<"div"> {
  size?: "content" | "wide" | "prose"
}

/** Owns the shared content edge and the gutter. */
function MarketingContainer({
  size = "content",
  className,
  ...props
}: MarketingContainerProps) {
  return (
    <div
      data-slot="marketing-container"
      data-size={size}
      className={cn("mkt-container", className)}
      {...props}
    />
  )
}

export { MarketingSection, MarketingContainer }
export type { MarketingSectionProps, MarketingContainerProps, Surface }
