"use client"

import * as React from "react"
import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingImage } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface GalleryProject {
  name: string
  place: string
  discipline: string
  year: string
  href: string
  image?: MarketingImage
  /** Used when there is no image: an identity or a sign, built in code. */
  tile?: React.ReactNode
}

interface ShowcaseDragGalleryProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to eight. */
  projects?: GalleryProject[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

function IdentityTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col justify-between bg-[oklch(0.5_0.115_40)] p-[9%] text-[oklch(0.97_0.02_80)]"
    >
      <span className="text-[0.875rem] leading-none tracking-[-0.01em] [font-weight:500]">Óbidos</span>
      <span className="text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[0.88] tracking-[-0.06em] [font-weight:500]">
        Casa
        <br />
        da Vila
      </span>
      <span className="flex justify-between text-[0.8125rem] leading-none">
        <span>Hotel</span>
        <span>Est. 1781</span>
      </span>
    </div>
  )
}

function SignTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-[oklch(0.9_0.01_90)] p-[9%]"
    >
      <div className="flex aspect-[3/4] w-full flex-col justify-between rounded-[3px] bg-[oklch(0.3_0.04_250)] p-[10%] text-[oklch(0.97_0_0)]">
        <svg viewBox="0 0 48 48" className="w-[38%]" fill="none">
          <path d="M6 24h34M26 10l14 14-14 14" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
        </svg>
        <span className="block">
          <span className="block text-[clamp(1.5rem,1rem+1.4vw,2.25rem)] leading-[0.95] tracking-[-0.045em] [font-weight:500]">
            Claustro
          </span>
          <span className="mt-2 block text-[0.8125rem] leading-snug opacity-75">
            Cloister · Claustro
            <br />
            Sala 3–7
          </span>
        </span>
      </div>
    </div>
  )
}

const DEFAULT_PROJECTS: GalleryProject[] = [
  {
    name: "Museu da Ribeira",
    place: "Porto",
    discipline: "Wayfinding",
    year: "2025",
    href: "#ribeira",
    image: {
      src: "/marketing/arcade.webp",
      alt: "A long arcade of pale stone arches in low sun.",
    },
  },
  {
    name: "Casa da Vila",
    place: "Óbidos",
    discipline: "Identity",
    year: "2025",
    href: "#casa-da-vila",
    tile: <IdentityTile />,
  },
  {
    name: "Hotel Pátio",
    place: "Lisbon",
    discipline: "Identity and website",
    year: "2024",
    href: "#patio",
    image: {
      src: "/marketing/courtyard.webp",
      alt: "A stone building with a row of arches under a blue sky.",
      position: "70% 60%",
    },
  },
  {
    name: "Mosteiro de Leça",
    place: "Leça do Balio",
    discipline: "Signs",
    year: "2024",
    href: "#leca",
    tile: <SignTile />,
  },
  {
    name: "Atelier Vidro",
    place: "Marinha Grande",
    discipline: "Website",
    year: "2023",
    href: "#vidro",
    image: {
      src: "/marketing/glass.webp",
      alt: "Panes of colored glass, a clear sphere and a beaker on a pale bench.",
    },
  },
  {
    name: "Olaria Nova",
    place: "Barcelos",
    discipline: "Exhibition",
    year: "2023",
    href: "#olaria",
    image: {
      src: "/marketing/vessels.webp",
      alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
    },
  },
]

const pad = (n: number) => String(n).padStart(2, "0")

/**
 * A rail of projects that starts on the content edge and runs off the right
 * of the screen. Scroll it, drag it with a mouse, or step with the buttons.
 */
export function ShowcaseDragGallery({
  title = "Recent work.",
  description = "Six of the forty-one places we have worked on since 2016.",
  projects = DEFAULT_PROJECTS,
  id,
  className,
}: ShowcaseDragGalleryProps) {
  const titleId = React.useId()
  const railRef = React.useRef<HTMLUListElement>(null)
  const barRef = React.useRef<HTMLSpanElement>(null)
  const [index, setIndex] = React.useState(0)
  const [edges, setEdges] = React.useState({ start: true, end: false })
  const [dragging, setDragging] = React.useState(false)
  const drag = React.useRef({ x: 0, left: 0, moved: false, id: -1 })

  const measure = React.useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const max = rail.scrollWidth - rail.clientWidth
    const progress = max > 0 ? rail.scrollLeft / max : 0
    const bar = barRef.current
    if (bar) {
      // The bar is as wide as the share of the rail in view, and travels.
      const share = rail.scrollWidth > 0 ? Math.min(rail.clientWidth / rail.scrollWidth, 1) : 1
      bar.style.width = `${share * 100}%`
      bar.style.transform = `translateX(${progress * (1 / share - 1) * 100}%)`
    }
    // The counter names the last project fully in view.
    const right = rail.getBoundingClientRect().right
    let seen = 0
    rail.querySelectorAll("li").forEach((card, i) => {
      if (card.getBoundingClientRect().right <= right + 2) seen = i
    })
    setIndex(seen)
    setEdges({ start: rail.scrollLeft < 2, end: rail.scrollLeft > max - 2 })
  }, [])

  React.useEffect(() => {
    measure()
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [measure])

  const step = (direction: 1 | -1) => {
    const rail = railRef.current
    const card = rail?.querySelector("li")
    if (!rail || !card) return
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    rail.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" })
  }

  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return
    drag.current = {
      x: event.clientX,
      left: event.currentTarget.scrollLeft,
      moved: false,
      id: event.pointerId,
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const state = drag.current
    if (state.id !== event.pointerId) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) > 5) {
      state.moved = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (state.moved) event.currentTarget.scrollLeft = state.left - dx
  }

  const endDrag = (event: React.PointerEvent<HTMLUListElement>) => {
    if (drag.current.id !== event.pointerId) return
    drag.current.id = -1
    setDragging(false)
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={cn("overflow-x-clip", className)}>
      <MarketingContainer>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-[36rem]">
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            {description && <p className="mkt-lead mt-4">{description}</p>}
          </div>
          <div className="flex items-center gap-5">
            <p className="mkt-meta m-0 tabular-nums" aria-hidden="true">
              <span className="text-(--mkt-ink)">{pad(index + 1)}</span> / {pad(projects.length)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Previous project"
                disabled={edges.start}
                onClick={() => step(-1)}
              >
                <ArrowLeftIcon aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Next project"
                disabled={edges.end}
                onClick={() => step(1)}
              >
                <ArrowRightIcon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </MarketingContainer>

      <ul
        ref={railRef}
        aria-label="Projects"
        style={
          {
            "--rail-start": "max(var(--mkt-gutter), calc((100% - var(--mkt-width)) / 2))",
          } as React.CSSProperties
        }
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          // A drag that ends on a link is not a click on it.
          if (drag.current.moved) {
            event.preventDefault()
            event.stopPropagation()
            drag.current.moved = false
          }
        }}
        className={cn(
          "m-0 mt-(--mkt-head-gap) flex list-none gap-[clamp(0.75rem,0.4rem+1.2vw,1.5rem)] overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "ps-(--rail-start) pe-(--mkt-gutter) [scroll-padding-inline:var(--rail-start)_var(--mkt-gutter)]",
          dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory md:cursor-grab"
        )}
      >
        {projects.map((project, i) => (
          <li
            key={project.name}
            className="w-[clamp(15.5rem,62vw,19rem)] shrink-0 snap-start md:w-[clamp(19rem,26vw,25rem)]"
          >
            <a
              href={project.href}
              draggable={false}
              onFocus={(event) =>
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
              }
              className="group/card block rounded-(--mkt-radius-panel) outline-none"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash) group-focus-visible/card:[outline:var(--hui-focus-ring)] group-focus-visible/card:-outline-offset-2">
                <span
                  className={cn(
                    "absolute inset-0 block motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-(--mkt-ease)",
                    !dragging && "md:group-hover/card:scale-[1.03]"
                  )}
                >
                  {project.image ? <ThemedImage image={project.image} /> : project.tile}
                </span>
              </span>
              <span className="mt-4 flex items-baseline justify-between gap-4">
                <span className="text-[1.0625rem] leading-6 tracking-[-0.015em] text-(--mkt-ink) [font-weight:500]">
                  {project.name}
                </span>
                <span className="mkt-meta tabular-nums">{project.year}</span>
              </span>
              <span className="mkt-meta mt-0.5 block">
                {project.place} · {project.discipline}
              </span>
              <span className="sr-only">
                , project {i + 1} of {projects.length}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <MarketingContainer>
        <div aria-hidden="true" className="relative mt-8 h-px bg-(--mkt-line-strong)">
          <span
            ref={barRef}
            className="absolute inset-y-0 left-0 w-1/4 bg-(--mkt-ink)"
          />
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { GalleryProject, ShowcaseDragGalleryProps }
