"use client"

import * as React from "react"
import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { STUDIO_PROJECTS, useProjectViewer } from "@/registry/default/marketing/foundation/studio-projects"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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

const DEFAULT_PROJECTS: GalleryProject[] = STUDIO_PROJECTS.map((project) => ({
  ...project,
  href: project.image.src,
}))

/**
 * A rail of projects that starts on the content edge and runs off the right
 * of the screen. Scroll it, drag it with a mouse, or step with the buttons.
 */
export function ShowcaseDragGallery({
  title = "Work in focus.",
  description = "Identity, wayfinding and digital work from across Portugal.",
  projects = DEFAULT_PROJECTS,
  id,
  className,
}: ShowcaseDragGalleryProps) {
  const titleId = React.useId()
  const viewer = useProjectViewer(projects)
  const railRef = React.useRef<HTMLUListElement>(null)
  const barRef = React.useRef<HTMLSpanElement>(null)
  // A small label that follows the pointer over the rail, on a mouse.
  const cursorRef = React.useRef<HTMLSpanElement>(null)
  const [cursor, setCursor] = React.useState(false)
  const [edges, setEdges] = React.useState({ start: true, end: false, first: 1, last: 1 })
  const [dragging, setDragging] = React.useState(false)
  const drag = React.useRef({ x: 0, left: 0, moved: false, id: -1 })

  const measure = React.useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    const max = rail.scrollWidth - rail.clientWidth
    const offset = Math.min(max, Math.abs(rail.scrollLeft))
    const progress = max > 0 ? offset / max : 0
    const rtl = getComputedStyle(rail).direction === "rtl"
    const bar = barRef.current
    if (bar) {
      // The bar is as wide as the share of the rail in view, and travels.
      const share = rail.clientWidth > 0 ? Math.min(rail.clientWidth / rail.scrollWidth, 1) : 1
      bar.style.width = `${share * 100}%`
      bar.style.transform = `translateX(${(rtl ? -1 : 1) * progress * (1 / share - 1) * 100}%)`
    }
    const box = rail.getBoundingClientRect()
    let first = 0
    let last = 0
    Array.from(rail.children).forEach((card, index) => {
      const bounds = card.getBoundingClientRect()
      const center = (bounds.left + bounds.right) / 2
      if (center >= box.left && center <= box.right) {
        first ||= index + 1
        last = index + 1
      }
    })
    const start = offset < 2
    const end = offset > max - 2
    setEdges((old) =>
      old.start === start && old.end === end && old.first === first && old.last === last
        ? old
        : { start, end, first, last }
    )
  }, [])

  React.useEffect(() => {
    measure()
    const rail = railRef.current
    if (!rail) return
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    if (rail.firstElementChild) observer.observe(rail.firstElementChild)
    return () => observer.disconnect()
  }, [measure, projects.length])

  const step = (direction: 1 | -1) => {
    const rail = railRef.current
    const card = rail?.querySelector("li")
    if (!rail || !card) return
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const sign = getComputedStyle(rail).direction === "rtl" ? -1 : 1
    rail.scrollBy({ left: sign * direction * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" })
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
    const label = cursorRef.current
    if (label && event.pointerType === "mouse") {
      label.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
    }
    const state = drag.current
    if (state.id !== event.pointerId) return
    if (!(event.buttons & 1)) {
      state.id = -1
      setDragging(false)
      return
    }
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
          <div className="max-w-[40rem]">
            <MarketingHeading
              className="text-[clamp(3.25rem,6vw,6.25rem)] leading-[1.035] tracking-[-0.033em]"
              id={titleId}
            >
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-4">{description}</p>}
          </div>
          <div className="flex items-center gap-4">
            <span role="status" aria-atomic="true" className="mkt-meta tabular-nums">
              <span className="sr-only">Projects </span>
              {edges.first === edges.last ? edges.first : `${edges.first}–${edges.last}`} of {projects.length}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full [&_svg]:[stroke-width:1.7]"
                aria-label="Previous project"
                disabled={edges.start}
                onClick={() => step(-1)}
              >
                <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full [&_svg]:[stroke-width:1.7]"
                aria-label="Next project"
                disabled={edges.end}
                onClick={() => step(1)}
              >
                <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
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
        onLostPointerCapture={endDrag}
        onPointerEnter={(event) => {
          if (
            event.pointerType !== "mouse" ||
            !window.matchMedia("(hover: hover) and (min-width: 48rem)").matches
          )
            return
          const label = cursorRef.current
          if (label) label.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
          setCursor(true)
        }}
        onPointerLeave={() => setCursor(false)}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return
          const rail = event.currentTarget
          const links = Array.from(rail.querySelectorAll<HTMLAnchorElement>("li > a"))
          const at = links.indexOf(rail.ownerDocument.activeElement as HTMLAnchorElement)
          if (at < 0) return
          const forward = getComputedStyle(rail).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
          event.preventDefault()
          const index =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? links.length - 1
                : at + (event.key === forward ? 1 : -1)
          links[index]?.focus({ preventScroll: true })
        }}
        onClickCapture={(event) => {
          // A drag that ends on a link is not a click on it.
          if (event.detail > 0 && drag.current.moved) {
            event.preventDefault()
            event.stopPropagation()
            drag.current.moved = false
          }
        }}
        className={cn(
          "m-0 mt-(--mkt-head-gap) flex list-none gap-[clamp(0.75rem,0.4rem+1.2vw,1.5rem)] overflow-x-auto overscroll-x-contain py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "ps-(--rail-start) pe-(--mkt-gutter) [scroll-padding-inline:var(--rail-start)_var(--mkt-gutter)]",
          dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory md:cursor-grab",
          cursor && "md:cursor-none md:[&_a]:cursor-none"
        )}
      >
        {projects.map((project, i) => (
          <li
            key={project.name}
            className="w-[min(78vw,21rem)] shrink-0 snap-start md:w-[clamp(20rem,29vw,28rem)]"
          >
            <a
              href={project.href}
              onClick={(event) => viewer.open(event, i, project.href)}
              draggable={false}
              onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
              className="group/card block rounded-[0.375rem] outline-none"
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-[0.375rem] bg-(--mkt-wash) group-focus-visible/card:[outline:var(--hui-focus-ring)] group-focus-visible/card:outline-offset-2">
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
                <span className="text-lg leading-6 tracking-[-0.01em] text-(--mkt-ink) underline decoration-transparent underline-offset-4 [font-weight:500] motion-safe:transition-[text-decoration-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) group-hover/card:decoration-(--mkt-ink-faint)">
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
        {/* The bar is a scrubber too: press or drag along it to move the rail. */}
        <div
          aria-hidden="true"
          onPointerDown={(event) => {
            const rail = railRef.current
            if (!rail || event.button !== 0 || !event.isPrimary) return
            const track = event.currentTarget
            track.setPointerCapture(event.pointerId)
            const to = (clientX: number) => {
              const box = track.getBoundingClientRect()
              const share = Math.min(rail.clientWidth / rail.scrollWidth, 1)
              if (!box.width) return
              const rtl = getComputedStyle(rail).direction === "rtl"
              const position = (clientX - box.left) / box.width
              const x = (rtl ? -1 : 1) * ((rtl ? 1 - position : position) - share / 2)
              rail.scrollLeft = (x / Math.max(1 - share, 0.0001)) * (rail.scrollWidth - rail.clientWidth)
            }
            setDragging(true)
            to(event.clientX)
            const move = (e: PointerEvent) => {
              if (e.pointerId === event.pointerId) to(e.clientX)
            }
            const up = (e: PointerEvent) => {
              if (e.pointerId !== event.pointerId) return
              setDragging(false)
              track.removeEventListener("pointermove", move)
              track.removeEventListener("pointerup", up)
              track.removeEventListener("pointercancel", up)
              track.removeEventListener("lostpointercapture", up)
            }
            track.addEventListener("pointermove", move)
            track.addEventListener("pointerup", up)
            track.addEventListener("pointercancel", up)
            track.addEventListener("lostpointercapture", up)
          }}
          className="group/bar relative mt-6 flex h-6 cursor-ew-resize touch-none items-center"
        >
          <span className="relative block h-px w-full bg-(--mkt-line-strong)">
            <span
              ref={barRef}
              className="absolute -top-px start-0 block h-[3px] w-1/4 rounded-full bg-[#dc522e] motion-safe:transition-[height,top] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) group-hover/bar:-top-0.5 group-hover/bar:h-[5px]"
            />
          </span>
        </div>
      </MarketingContainer>

      {/* Follows the pointer over the rail. Decorative: the rail works without it. */}
      <span
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 hidden md:block"
      >
        <span
          className={cn(
            "flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-(--mkt-ink) px-3.5 text-[0.8125rem] leading-none text-(--mkt-paper) [font-weight:500]",
            "motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
            cursor ? "scale-100 opacity-100" : "scale-50 opacity-0",
            dragging && "scale-90"
          )}
        >
          <ArrowLeftIcon className="size-3.5" strokeWidth={2} />
          Drag
          <ArrowRightIcon className="size-3.5" strokeWidth={2} />
        </span>
      </span>
      {viewer.viewer}
    </MarketingSection>
  )
}

export type { GalleryProject, ShowcaseDragGalleryProps }
