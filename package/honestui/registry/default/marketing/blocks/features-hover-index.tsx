"use client"

import * as React from "react"
import { ArrowUpRight as ArrowUpRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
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
    meta: "Since 2016",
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

  const aim = React.useCallback(
    (clientX: number, clientY: number, jump = false) => {
      const list = listRef.current
      const frame = frameRef.current
      if (!list || !frame) return
      const box = list.getBoundingClientRect()
      const w = frame.offsetWidth
      const h = frame.offsetHeight
      const x = Math.min(Math.max(clientX - box.left + 40, 0), box.width - w)
      const y = Math.min(Math.max(clientY - box.top - h / 2, -h / 4), box.height - (h * 3) / 4)
      target.current = { x, y }
      if (jump) current.current = { x, y }
      place()
    },
    [place]
  )

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  // Keyboard focus has no pointer, so the picture sits beside the row's end.
  const aimAtRow = (row: HTMLElement) => {
    const box = row.getBoundingClientRect()
    const list = listRef.current?.getBoundingClientRect()
    if (!list) return
    aim(list.left + list.width * 0.52, box.top + box.height / 2, active === null)
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <div
          ref={listRef}
          className="relative mt-(--mkt-head-gap)"
          onPointerLeave={() => setActive(null)}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse") aim(event.clientX, event.clientY)
          }}
        >
          <ul className="m-0 list-none border-b-[0.5px] border-(--mkt-line-strong) p-0">
            {items.map((item, index) => {
              const dim = active !== null && active !== index
              const on = active === index
              return (
                <li key={item.name} className="border-t-[0.5px] border-(--mkt-line-strong)">
                  <a
                    href={item.href}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return
                      aim(event.clientX, event.clientY, active === null)
                      setActive(index)
                    }}
                    onFocus={(event) => {
                      aimAtRow(event.currentTarget)
                      setActive(index)
                    }}
                    onBlur={() => setActive(null)}
                    className="group/row relative grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1.5 rounded-[2px] py-5 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 md:grid-cols-12 md:gap-x-(--mkt-column-gap) md:py-[clamp(1.25rem,0.5rem+1.4vw,2rem)]"
                  >
                    <span
                      className={cn(
                        "col-start-1 row-start-1 block text-[clamp(2rem,1rem+4vw,4.5rem)] leading-[1] tracking-[-0.05em] [font-weight:500] md:col-span-6",
                        "motion-safe:transition-[translate,color] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                        on && "translate-x-[clamp(0.5rem,0.2rem+1vw,1.25rem)]",
                        dim ? "text-(--mkt-ink-soft)" : "text-(--mkt-ink)"
                      )}
                    >
                      {item.name}
                    </span>
                    <span
                      className={cn(
                        "mkt-body col-start-1 row-start-2 max-w-[30ch] motion-safe:transition-opacity motion-safe:duration-300 md:col-span-4 md:col-start-7 md:row-start-1",
                        dim && "md:opacity-55"
                      )}
                    >
                      {item.description}
                    </span>
                    <span
                      className={cn(
                        "mkt-meta relative col-start-2 row-span-2 row-start-1 hidden justify-self-end tabular-nums md:col-span-2 md:col-start-11 md:row-span-1 md:pointer-fine:block motion-safe:transition-[padding] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        on && "pe-6 text-(--mkt-ink)"
                      )}
                    >
                      {item.meta}
                      <ArrowUpRightIcon
                        aria-hidden="true"
                        className={cn(
                          "absolute top-1/2 right-0 size-4 -translate-y-1/2 motion-safe:transition-opacity motion-safe:duration-300",
                          on ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </span>
                    {/* Touch screens and narrow windows get the picture inline. */}
                    <span
                      aria-hidden="true"
                      className="relative col-start-2 row-span-2 row-start-1 block h-[4.25rem] w-[3.5rem] overflow-hidden rounded-[6px] bg-(--mkt-wash) md:pointer-fine:hidden md:col-span-2 md:col-start-11 md:row-span-1 md:ms-auto"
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
            className="pointer-events-none absolute top-0 left-0 z-10 hidden w-[clamp(14rem,9rem+9vw,19rem)] md:pointer-fine:block"
          >
            <div
              className={cn(
                "relative aspect-[4/5] overflow-hidden rounded-(--mkt-radius-frame) bg-(--mkt-wash)",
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
