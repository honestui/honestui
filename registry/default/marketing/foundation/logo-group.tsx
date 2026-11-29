import * as React from "react"

import { cn } from "@/lib/utils"

import type { MarketingLogo } from "./types"

interface LogoItemProps extends React.ComponentProps<"span"> {
  logo: MarketingLogo
}

/**
 * One logo at its optical size. The mark sets its own height, so a wide
 * wordmark and a compact symbol can be given the same visual weight.
 */
function LogoItem({ logo, className, ...props }: LogoItemProps) {
  const mark = (
    <span
      data-slot="logo-item"
      role="img"
      aria-label={logo.name}
      className={cn("inline-flex items-center whitespace-nowrap text-(--mkt-ink)", className)}
      {...props}
    >
      <span aria-hidden="true" className="inline-flex items-center">
        {logo.mark}
      </span>
    </span>
  )

  if (!logo.href) return mark

  return (
    <a href={logo.href} data-touch="" className="mkt-link inline-flex">
      {mark}
    </a>
  )
}

interface LogoGroupProps extends React.ComponentProps<"ul"> {
  logos: MarketingLogo[]
}

/** A single row that becomes a two or three column grid when it runs out of room. */
function LogoGroup({ logos, className, ...props }: LogoGroupProps) {
  return (
    <ul
      data-slot="logo-group"
      className={cn(
        "m-0 grid list-none grid-cols-2 items-center gap-x-8 gap-y-9 p-0 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-10",
        className
      )}
      {...props}
    >
      {logos.map((logo) => (
        <li key={logo.name} className="flex h-8 items-center">
          <LogoItem logo={logo} />
        </li>
      ))}
    </ul>
  )
}

export { LogoItem, LogoGroup }
export type { LogoItemProps, LogoGroupProps }
