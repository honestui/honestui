import * as React from "react"

import { cn } from "@/lib/utils"

const SIZE = {
  hero: "mkt-hero",
  product: "mkt-product-hero",
  section: "mkt-heading",
  title: "mkt-title",
} as const

interface MarketingHeadingProps extends React.ComponentProps<"h2"> {
  as?: "h1" | "h2" | "h3" | "h4" | "p"
  size?: keyof typeof SIZE
}

/** A heading whose level and size are chosen separately. */
function MarketingHeading({
  as: Tag = "h2",
  size = "section",
  className,
  ...props
}: MarketingHeadingProps) {
  return (
    <Tag
      data-slot="marketing-heading"
      className={cn(SIZE[size], "text-(--mkt-ink)", className)}
      {...props}
    />
  )
}

interface SectionHeadingProps extends Omit<React.ComponentProps<"div">, "title"> {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Usually an ActionGroup or a TextLink. */
  action?: React.ReactNode
  /**
   * `start` stacks on the left edge. `center` suits a short title. `split`
   * sets the description in the last four columns, on the title's last line.
   */
  align?: "start" | "center" | "split"
  as?: MarketingHeadingProps["as"]
  titleId?: string
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "start",
  as = "h2",
  titleId,
  className,
  ...props
}: SectionHeadingProps) {
  const heading = (
    <>
      {eyebrow && <p className="mkt-meta mb-4 [font-weight:500]">{eyebrow}</p>}
      <MarketingHeading as={as} id={titleId}>
        {title}
      </MarketingHeading>
    </>
  )

  if (align === "split") {
    return (
      <div
        data-slot="section-heading"
        className={cn(
          "grid gap-x-(--mkt-column-gap) gap-y-5 lg:grid-cols-12 lg:[align-items:last_baseline]",
          className
        )}
        {...props}
      >
        <div className="max-w-[22ch] text-(length:--mkt-size-section) lg:col-span-8">
          {heading}
        </div>
        {(description || action) && (
          <div className="max-w-[34rem] lg:col-span-4">
            {description && <p className="mkt-lead text-pretty">{description}</p>}
            {action && <div className={cn(description && "mt-6")}>{action}</div>}
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      data-slot="section-heading"
      className={cn(
        "flex flex-col",
        align === "center" && "items-center text-center",
        className
      )}
      {...props}
    >
      <div className="max-w-[24ch] text-(length:--mkt-size-section)">{heading}</div>
      {description && <p className="mkt-lead mt-5 max-w-[35rem] text-pretty">{description}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  )
}

export { MarketingHeading, SectionHeading }
export type { MarketingHeadingProps, SectionHeadingProps }
