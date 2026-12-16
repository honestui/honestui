import * as React from "react"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { cn } from "@/lib/utils"

import { ThemedImage } from "./media-frame"
import type { MarketingPerson } from "./types"

const initials = (name: string) => {
  const words = name.split(/\s+/).filter(Boolean)
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? (words.at(-1)?.[0] ?? "") : ""}`
}

interface PortraitProps extends React.ComponentProps<"span"> {
  person: MarketingPerson
  size?: "sm" | "md" | "lg"
}

/** A portrait, or the person's initials on a quiet tile. */
function Portrait({ person, size = "md", className, ...props }: PortraitProps) {
  return (
    <span
      data-slot="portrait"
      aria-hidden={person.portrait?.alt ? undefined : true}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--mkt-wash) text-(--mkt-ink-soft) shadow-[inset_0_0_0_0.5px_var(--mkt-line)] [font-weight:500]",
        size === "sm" && "size-8 text-[0.6875rem]",
        size === "md" && "size-11 text-[0.8125rem]",
        size === "lg" && "size-14 text-[0.9375rem]",
        className
      )}
      {...props}
    >
      {person.portrait ? (
        <ThemedImage image={person.portrait} />
      ) : (
        <>
          {initials(person.name)}
          <BlockPortrait name={person.name} />
        </>
      )}
    </span>
  )
}

interface PersonAttributionProps extends React.ComponentProps<"div"> {
  person: MarketingPerson
  size?: "sm" | "md"
  showPortrait?: boolean
}

/** Portrait, name, role, and organization in one fixed order. */
function PersonAttribution({
  person,
  size = "md",
  showPortrait = true,
  className,
  ...props
}: PersonAttributionProps) {
  const detail = [person.role, person.company].filter(Boolean).join(", ")

  return (
    <div
      data-slot="person-attribution"
      className={cn("flex items-center gap-3.5 text-start", className)}
      {...props}
    >
      {showPortrait && <Portrait person={person} size={size} />}
      <div className="min-w-0">
        <p className="m-0 text-[0.9375rem] leading-[1.4] tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]">
          {person.name}
        </p>
        {detail && <p className="mkt-meta">{detail}</p>}
      </div>
    </div>
  )
}

export { Portrait, PersonAttribution }
export type { PortraitProps, PersonAttributionProps }
