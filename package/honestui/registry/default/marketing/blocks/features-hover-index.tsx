"use client"

import * as React from "react"

import { ArrowUpRight } from "honestui/icons"

import { cn } from "@/lib/utils"
import { STUDIO_PROJECTS, useProjectViewer } from "@/registry/default/marketing/foundation/studio-projects"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingImage } from "@/registry/default/marketing/foundation/types"

interface HoverIndexItem {
  name: string
  /** One line on what the work includes. */
  description: string
  /** A count or a year, set at the right of the row. */
  meta?: string
  href: string
  /** The picture shown beside the pointer, and inline on touch screens. */
  image?: MarketingImage
  /** Used when there is no image: a typographic tile built in code. */
  tile?: React.ReactNode
}

interface FeaturesHoverIndexProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to seven rows. */
  items?: HoverIndexItem[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const SERVICES = [
  {
    name: "Identity",
    description: "Wordmarks, brand systems and printed matter.",
    meta: "24 projects",
    work: 1,
  },
  {
    name: "Wayfinding",
    description: "Signs, street maps and multilingual routes.",
    meta: "17 projects",
    work: 0,
  },
  { name: "Websites", description: "Booking experiences and digital guides.", meta: "31 projects", work: 2 },
  {
    name: "Exhibition",
    description: "Wall texts, labels and exhibition graphics.",
    meta: "9 projects",
    work: 5,
  },
  { name: "Naming", description: "Names and language for new brands.", meta: "12 projects", work: 4 },
  {
    name: "Places",
    description: "Entrances, courtyards and visitor information.",
    meta: "15 projects",
    work: 3,
  },
]

const DEFAULT_ITEMS: HoverIndexItem[] = SERVICES.map(({ work, ...service }) => {
  const { image } = STUDIO_PROJECTS[work]
  return { ...service, image, href: image.src }
})

function Visual({ item }: { item: HoverIndexItem }) {
  if (item.image) return <ThemedImage image={{ ...item.image, alt: "" }} />
  return <>{item.tile}</>
}

/** Images follow focus as well as the pointer. Touch layouts show a thumbnail per row. */
export function FeaturesHoverIndex({
  title = "What we do.",
  description = "From a museum’s first map to a hotel’s last room key, we design how a place meets its visitors.",
  items = DEFAULT_ITEMS,
  id,
  className,
}: FeaturesHoverIndexProps) {
  const titleId = React.useId()
  const [active, setActive] = React.useState(0)
  const current = items[active] ? active : 0
  const viewer = useProjectViewer(items)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid items-end gap-x-(--mkt-column-gap) gap-y-4 lg:grid-cols-[1.45fr_1fr]">
          <MarketingHeading
            id={titleId}
            className="text-[clamp(3rem,6vw,5.5rem)] leading-[1.035] tracking-[-0.033em]"
          >
            {title}
          </MarketingHeading>
          {description && <p className="mkt-lead max-w-[29rem] text-pretty">{description}</p>}
        </div>
        <div className="mt-(--mkt-head-gap) grid gap-x-(--mkt-column-gap) lg:pointer-fine:grid-cols-[1.45fr_1fr]">
          <ul className="m-0 min-w-0 list-none border-b border-(--mkt-line) p-0">
            {items.map((item, index) => {
              const on = index === current
              return (
                <li key={item.name} className="border-t border-(--mkt-line)">
                  <a
                    href={item.href}
                    onClick={(event) => viewer.open(event, index, item.href)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setActive(index)
                    }}
                    onFocus={() => setActive(index)}
                    className="group/row relative grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-x-4 gap-y-2 py-5 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:grid-cols-[minmax(0,1fr)_6rem] lg:pointer-fine:grid-cols-[minmax(0,1fr)_auto]"
                  >
                    <span
                      data-name=""
                      className={cn(
                        "flex flex-wrap items-start gap-x-2 gap-y-1 text-[clamp(1.875rem,4vw,3.625rem)] leading-none tracking-[-0.03em] [overflow-wrap:anywhere] [font-weight:465]",
                        "motion-safe:transition-colors motion-safe:duration-300",
                        on ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {item.name}
                      {item.meta && (
                        <span className="mt-1 text-xs leading-4 tracking-normal text-(--mkt-ink-soft) tabular-nums">
                          {item.meta}
                        </span>
                      )}
                    </span>
                    <span className="mkt-body col-start-1 text-[0.9375rem] text-pretty">
                      {item.description}
                    </span>
                    <ArrowUpRight
                      strokeWidth={1.4}
                      aria-hidden="true"
                      className={cn(
                        "col-start-2 row-span-2 row-start-1 hidden size-7 motion-safe:transition-transform lg:pointer-fine:block",
                        on ? "text-[#da512a]" : "scale-[0.7] text-(--mkt-ink-faint)"
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className="relative col-start-2 row-span-2 row-start-1 block aspect-[4/5] w-full overflow-hidden rounded-md bg-(--mkt-wash) lg:pointer-fine:hidden"
                    >
                      <span className="relative block size-[250%] origin-top-left scale-[0.4]">
                        <Visual item={item} />
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>

          {items.length > 0 && (
            <div aria-hidden="true" className="relative hidden lg:pointer-fine:block">
              <div
                className="absolute inset-x-0 h-[78%] overflow-hidden rounded-md bg-(--mkt-wash) motion-safe:transition-[top] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"
                style={{ top: `${(current / Math.max(items.length - 1, 1)) * 22}%` }}
              >
                {items.map((item, index) => (
                  <div
                    key={item.name}
                    className={cn(
                      "absolute inset-0 motion-safe:transition-[opacity,scale] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                      current === index ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"
                    )}
                  >
                    <Visual item={item} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </MarketingContainer>
      {viewer.viewer}
    </MarketingSection>
  )
}

export type { FeaturesHoverIndexProps, HoverIndexItem }
