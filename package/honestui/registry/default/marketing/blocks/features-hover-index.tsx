"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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

function NamingTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col justify-between bg-[oklch(0.93_0.03_85)] p-[8%] text-[oklch(0.25_0.02_60)]"
    >
      <span className="text-[0.8125rem] leading-none tracking-[-0.01em] [font-weight:500]">
        Name study, 14 of 60
      </span>
      <span className="text-[clamp(2rem,1rem+3vw,3.25rem)] leading-[0.9] tracking-[-0.055em] [font-weight:500]">
        Lume
        <br />
        Ribeira
      </span>
    </div>
  )
}

function WayfindingTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col justify-between bg-[oklch(0.36_0.05_160)] p-[8%] text-[oklch(0.97_0.01_160)]"
    >
      <svg viewBox="0 0 48 48" className="size-[34%]" fill="none">
        <path
          d="M10 38 38 10M16 10h22v22"
          stroke="currentColor"
          strokeWidth="5.5"
          strokeLinecap="square"
        />
      </svg>
      <span className="block">
        <span className="block text-[clamp(1.5rem,1rem+2vw,2.25rem)] leading-none tracking-[-0.04em] [font-weight:500]">
          Claustro
        </span>
        <span className="mt-2 block text-[0.875rem] leading-none opacity-80">Cloister · Sala 3</span>
      </span>
    </div>
  )
}

const DEFAULT_ITEMS: HoverIndexItem[] = [
  {
    name: "Identity",
    description: "Names, marks, type and colour, and the rules for using them.",
    meta: "24 projects",
    href: "#identity",
    image: {
      src: "/marketing/vessels.webp",
      alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
    },
  },
  {
    name: "Wayfinding",
    description: "Signs, maps and the plan for where every one of them goes.",
    meta: "17 projects",
    href: "#wayfinding",
    tile: <WayfindingTile />,
  },
  {
    name: "Websites",
    description: "Sites that museums and hotels can keep up to date themselves.",
    meta: "31 projects",
    href: "#websites",
    image: {
      src: "/marketing/glass.webp",
      alt: "Panes of colored glass, a clear sphere and a beaker on a pale bench.",
    },
  },
  {
    name: "Exhibition",
    description: "Wall text, labels and graphics for rooms people walk through.",
    meta: "9 projects",
    href: "#exhibition",
    image: {
      src: "/marketing/arcade.webp",
      alt: "A long arcade of pale stone arches in low sun.",
    },
  },
  {
    name: "Naming",
    description: "Names for buildings, places and the things sold in them.",
    meta: "12 projects",
    href: "#naming",
    tile: <NamingTile />,
  },
  {
    name: "Places",
    description: "Courtyards, entrances and the first thing a visitor reads.",
    meta: "15 projects",
    href: "#places",
    image: {
      src: "/marketing/courtyard.webp",
      alt: "A stone building with a row of arches under a blue sky.",
      position: "70% 60%",
    },
  },
]

function Visual({ item, priority }: { item: HoverIndexItem; priority?: boolean }) {
  if (item.image) return <ThemedImage image={{ ...item.image, alt: "" }} priority={priority} />
  return <>{item.tile}</>
}

/**
 * A list of what the studio makes, set large. On a mouse, the row under the
 * pointer brings a picture with it; on touch, each row carries a thumbnail.
 */
export function FeaturesHoverIndex({
  title = "What we make.",
  description = "Nine people, working mostly for places people visit: museums, hotels, markets and small towns.",
  items = DEFAULT_ITEMS,
  id,
  className,
}: FeaturesHoverIndexProps) {
  const titleId = React.useId()
  const [active, setActive] = React.useState<number | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const frameRef = React.useRef<HTMLDivElement>(null)
  const target = React.useRef({ x: 0, y: 0 })
  const current = React.useRef({ x: 0, y: 0 })
  const raf = React.useRef(0)

  // Eases the frame toward the pointer, one step a frame, until it arrives.
  const place = React.useCallback(() => {
    const step = () => {
      const frame = frameRef.current
      if (!frame) {
        raf.current = 0
        return
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const ease = reduce ? 1 : 0.2
      current.current.x += (target.current.x - current.current.x) * ease
      current.current.y += (target.current.y - current.current.y) * ease
      frame.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`
      const done =
        Math.abs(target.current.x - current.current.x) < 0.5 &&
        Math.abs(target.current.y - current.current.y) < 0.5
      raf.current = done ? 0 : requestAnimationFrame(step)
    }
    if (!raf.current) raf.current = requestAnimationFrame(step)
  }, [])

  // The picture lives in the last three columns, which stay empty,
  // and glides from row to row centred on the one in use. It never covers a
  // name or a description, the row's own or a neighbour's.
  const aim = React.useCallback(
    (row: HTMLElement, jump = false) => {
      const list = listRef.current
      const frame = frameRef.current
      if (!list || !frame) return
      const box = list.getBoundingClientRect()
      const rowBox = row.getBoundingClientRect()
      const x = box.width - frame.offsetWidth
      const y = rowBox.top - box.top + rowBox.height / 2 - frame.offsetHeight / 2
      target.current = { x, y }
      if (jump) current.current = { x, y }
      place()
    },
    [place]
  )

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        {/* The index is the display type, so the heading runs in with its
            description as one paragraph: the title in ink, the rest softer. */}
        <div className="max-w-[40ch] text-[clamp(1.375rem,1.05rem+1.1vw,2.125rem)] leading-[1.18] tracking-[-0.03em] [font-weight:500] md:max-w-[min(42ch,58%)]">
          <MarketingHeading id={titleId} as="h2" size="title" className="inline text-[length:inherit] leading-[inherit] tracking-[inherit]">
            {title}
          </MarketingHeading>
          {description && <p className="m-0 inline text-(--mkt-ink-soft)"> {description}</p>}
        </div>

        <div
          ref={listRef}
          className="relative mt-(--mkt-head-gap)"
          onPointerLeave={() => setActive(null)}
        >
          <ul className="m-0 list-none border-b border-(--mkt-line) p-0">
            {items.map((item, index) => {
              const dim = active !== null && active !== index
              const on = active === index
              return (
                <li key={item.name} className="border-t border-(--mkt-line)">
                  <a
                    href={item.href}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return
                      aim(event.currentTarget, active === null)
                      setActive(index)
                    }}
                    onFocus={(event) => {
                      aim(event.currentTarget, active === null)
                      setActive(index)
                    }}
                    onBlur={() => setActive(null)}
                    className="group/row relative grid grid-cols-[minmax(0,1fr)_4rem] items-center gap-x-5 gap-y-2.5 rounded-(--hui-radius-1) py-6 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 md:grid-cols-12 md:gap-x-(--mkt-column-gap) md:py-[clamp(1.25rem,0.4rem+1.5vw,2.125rem)]"
                  >
                    <span
                      data-name=""
                      className={cn(
                        "col-span-2 col-start-1 row-start-1 flex w-fit max-w-full flex-wrap items-start gap-y-1 text-[clamp(min(2.75rem,11vw),0.9rem+5.6vw,6.5rem)] [overflow-wrap:anywhere] leading-[0.92] tracking-[-0.055em] [font-weight:500] ms-[-0.045em] md:col-span-6",
                        "motion-safe:transition-[translate,color] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                        on && "md:translate-x-[clamp(0.5rem,0.2rem+1vw,1.25rem)]",
                        dim ? "text-(--mkt-ink-faint)" : "text-(--mkt-ink)"
                      )}
                    >
                      {item.name}
                      {item.meta && (
                        <span
                          className={cn(
                            "ms-[0.35em] mt-[0.32em] text-[clamp(0.875rem,0.8rem+0.25vw,1rem)] leading-none tracking-[-0.01em] whitespace-nowrap tabular-nums [font-weight:400]",
                            on ? "text-(--mkt-accent-ink)" : dim ? "text-(--mkt-ink-faint)" : "text-(--mkt-ink-soft)"
                          )}
                        >
                          {item.meta}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        "mkt-body col-start-1 row-start-2 max-w-[30ch] self-center text-pretty md:col-span-3 md:col-start-7 md:row-start-1",
                        "motion-safe:transition-[opacity,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        on && "text-(--mkt-ink)",
                        dim && "md:opacity-45"
                      )}
                    >
                      {item.description}
                    </span>
                    {/* Touch screens and narrow windows get the picture inline. */}
                    <span
                      aria-hidden="true"
                      className="relative col-start-2 row-start-2 block h-[5rem] w-[4rem] self-start overflow-hidden rounded-(--mkt-radius-control) bg-(--mkt-wash) md:pointer-fine:hidden md:col-span-2 md:col-start-11 md:row-start-1 md:ms-auto md:self-center"
                    >
                      <span className="relative block h-[286%] w-[286%] origin-top-left scale-[0.35]">
                        <Visual item={item} />
                      </span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>

          {/* The picture that follows the pointer. Mouse only. */}
          <div
            ref={frameRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-10 hidden w-[calc((100%-11*var(--mkt-column-gap))/4+2*var(--mkt-column-gap))] md:pointer-fine:block"
          >
            <div
              className={cn(
                "relative aspect-[4/3] overflow-hidden rounded-(--mkt-radius-frame) bg-(--mkt-wash)",
                "motion-safe:transition-[opacity,scale] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                active === null ? "scale-[0.94] opacity-0" : "scale-100 opacity-100"
              )}
            >
              {items.map((item, index) => (
                <div
                  key={item.name}
                  className={cn(
                    "absolute inset-0 motion-safe:transition-[opacity,scale] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                    active === index ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"
                  )}
                >
                  <Visual item={item} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesHoverIndexProps, HoverIndexItem }
