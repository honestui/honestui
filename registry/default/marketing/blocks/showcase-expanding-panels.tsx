"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingImage, MarketingLink } from "@/registry/default/marketing/foundation/types"

interface ExpandingProject {
  name: string
  /** Two sentences at most. */
  description: string
  /** Place, discipline, and year in one short line. */
  meta?: string
  link?: MarketingLink
  image?: MarketingImage
  /** Used when there is no image: a wordmark or a sign, built in code. */
  tile?: React.ReactNode
}

interface ShowcaseExpandingPanelsProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to six. */
  projects?: ExpandingProject[]
  /** The panel open at first, counted from zero. */
  defaultOpen?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

function WordmarkTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-start justify-start bg-[oklch(0.5_0.115_40)] p-[clamp(1.25rem,0.8rem+1.5vw,2.25rem)] text-[oklch(0.97_0.02_80)]"
    >
      <span className="text-[clamp(2.5rem,1.5rem+3vw,4.5rem)] leading-[0.88] tracking-[-0.06em] whitespace-nowrap [font-weight:500]">
        Casa
        <br />
        da Vila
      </span>
    </div>
  )
}

function SignTile() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-start justify-start bg-[oklch(0.36_0.05_160)] p-[clamp(1.25rem,0.8rem+1.5vw,2.25rem)] text-[oklch(0.97_0.01_160)]"
    >
      <span className="flex flex-col items-start gap-5">
        <svg viewBox="0 0 48 48" className="size-[clamp(3.5rem,2rem+4vw,6rem)]" fill="none">
          <path d="M24 42V8M10 22 24 8l14 14" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
        </svg>
        <span className="block text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-none tracking-[-0.045em] whitespace-nowrap [font-weight:500]">
          Mercado
          <span className="mt-2 block text-[0.9375rem] tracking-[-0.01em] opacity-80">Market · Piso 0</span>
        </span>
      </span>
    </div>
  )
}

const DEFAULT_PROJECTS: ExpandingProject[] = [
  {
    name: "Museu da Ribeira",
    description:
      "Signs in three languages for a museum that grew one wing at a time. Visitors stopped asking the desk where things are.",
    meta: "Porto · Wayfinding · 2025",
    link: { label: "See the project", href: "#ribeira" },
    image: {
      src: "/marketing/arcade.webp",
      alt: "A long arcade of pale stone arches in low sun.",
    },
  },
  {
    name: "Casa da Vila",
    description:
      "A name, a wordmark and a set of room cards for a twelve-room hotel inside the old town walls.",
    meta: "Óbidos · Identity · 2025",
    link: { label: "See the project", href: "#casa-da-vila" },
    tile: <WordmarkTile />,
  },
  {
    name: "Atelier Vidro",
    description:
      "A website a glassworks updates itself, with every piece photographed on the same bench.",
    meta: "Marinha Grande · Website · 2024",
    link: { label: "See the project", href: "#vidro" },
    image: {
      src: "/marketing/glass.webp",
      alt: "Panes of colored glass, a clear sphere and a beaker on a pale bench.",
    },
  },
  {
    name: "Mercado do Bom Sucesso",
    description:
      "Signs for a market hall with four entrances and one staircase nobody could find.",
    meta: "Porto · Signs · 2024",
    link: { label: "See the project", href: "#mercado" },
    tile: <SignTile />,
  },
  {
    name: "Olaria Nova",
    description:
      "Labels, wall text and a printed guide for a pottery collection shown in a former kiln.",
    meta: "Barcelos · Exhibition · 2023",
    link: { label: "See the project", href: "#olaria" },
    image: {
      src: "/marketing/vessels.webp",
      alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
    },
  },
]

/**
 * A row of narrow panels. Pointing at one, focusing it, or tapping it opens it
 * to show the project. On a phone the panels stack and open downward.
 */
export function ShowcaseExpandingPanels({
  title = "Selected projects.",
  description = "Museums, hotels and markets, mostly in the north of Portugal.",
  projects = DEFAULT_PROJECTS,
  defaultOpen = 0,
  id,
  className,
}: ShowcaseExpandingPanelsProps) {
  const titleId = React.useId()
  const baseId = React.useId()
  const [selected, setOpen] = React.useState(defaultOpen)
  const open = Math.max(0, Math.min(projects.length - 1, selected))
  const scrollTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const hoverTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(() => () => {
    clearTimeout(hoverTimer.current)
    clearTimeout(scrollTimer.current)
  }, [])

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <ul
          className="m-0 mt-(--mkt-head-gap) flex list-none flex-col gap-2 p-0 lg:h-[32rem] lg:flex-row lg:gap-2.5"
          onPointerLeave={() => clearTimeout(hoverTimer.current)}
          onKeyDown={(event) => {
            // Arrow keys move between strips, Home and End go to the ends.
            const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]
            if (!keys.includes(event.key)) return
            const strips = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("h3 > button"))
            const at = strips.indexOf(document.activeElement as HTMLButtonElement)
            if (at < 0) return
            event.preventDefault()
            const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? strips.length - 1
                  : (at + (event.key === forward || event.key === "ArrowDown" ? 1 : -1) + strips.length) % strips.length
            strips[next]?.focus()
          }}
        >
          {projects.map((project, index) => {
            const isOpen = open === index
            const panelId = `${baseId}-panel-${index}`
            return (
              <li
                key={project.name}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "mouse" || !window.matchMedia("(min-width: 64rem)").matches) return
                  // Keep an open panel available while someone tabs through its links.
                  if (event.currentTarget.parentElement?.querySelector(":focus-visible")) return
                  clearTimeout(hoverTimer.current)
                  hoverTimer.current = setTimeout(() => setOpen(index), 90)
                }}
                className={cn(
                  "group/strip relative min-w-0 overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash)",
                  "motion-safe:transition-[flex-grow,height] motion-safe:duration-700 motion-safe:ease-(--mkt-ease)",
                  isOpen ? "h-[31rem] sm:h-[32rem]" : "h-[4.5rem]",
                  "lg:h-auto lg:basis-0",
                  isOpen ? "lg:grow-[6]" : "lg:grow lg:min-w-[4.25rem]"
                )}
              >
                <span
                  className={cn(
                    "absolute inset-0 block motion-safe:transition-[scale] motion-safe:duration-1000 motion-safe:ease-(--mkt-ease)",
                    isOpen ? "scale-100" : "scale-[1.08] group-hover/strip:scale-[1.04]",
                    // A closed tile shows its color only; cropped lettering reads as a mistake.
                    project.tile &&
                      "[&>div>*]:motion-safe:transition-opacity [&>div>*]:motion-safe:duration-500 [&>div>*]:motion-safe:ease-(--mkt-ease)",
                    project.tile && !isOpen && "[&>div>*]:opacity-0"
                  )}
                >
                  {project.image ? <ThemedImage image={project.image} /> : project.tile}
                </span>

                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={(event) => {
                      clearTimeout(hoverTimer.current)
                      clearTimeout(scrollTimer.current)
                      setOpen(index)
                      // Stacked, the strips above may close; keep the opened one in view.
                      const strip = event.currentTarget.closest("li")
                      if (strip && !window.matchMedia("(min-width: 64rem)").matches) {
                        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        scrollTimer.current = setTimeout(
                          () => strip.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }),
                          reduce ? 0 : 720
                        )
                      }
                    }}
                    onFocus={() => {
                      clearTimeout(hoverTimer.current)
                      clearTimeout(scrollTimer.current)
                      setOpen(index)
                    }}
                    className={cn(
                      "absolute inset-0 z-10 flex cursor-pointer items-center justify-start rounded-(--mkt-radius-panel) border-0 bg-transparent p-3 text-left outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 lg:items-end lg:p-3",
                      isOpen && "cursor-default"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block max-w-full truncate rounded-(--mkt-radius-frame) bg-(--mkt-paper) px-3 py-2 text-[0.9375rem] leading-5 tracking-[-0.01em] text-(--mkt-ink) [font-weight:500]",
                        "lg:px-2 lg:py-3 lg:[writing-mode:vertical-rl] lg:rotate-180",
                        "motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        isOpen && "opacity-0"
                      )}
                    >
                      {project.name}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="absolute inset-x-3 bottom-3 z-20 w-auto max-h-[calc(100%-1.5rem)] max-w-[24rem] overflow-y-auto [overflow-wrap:anywhere] rounded-(--mkt-radius-frame) bg-(--mkt-paper) p-5 lg:inset-x-auto lg:start-3 lg:w-[min(24rem,calc(100%-1.5rem))] lg:p-6 [&:not([hidden])]:mkt-swap"
                  style={{ animationDelay: "180ms" }}
                >
                  <p className="m-0 text-(length:--mkt-size-title) leading-[1.25] tracking-[-0.02em] text-(--mkt-ink) [font-weight:500]">
                    {project.name}
                  </p>
                  {project.meta && <p className="mkt-meta mt-1">{project.meta}</p>}
                  <p className="mkt-body mt-3">{project.description}</p>
                  {project.link && <TextLink link={project.link} className="mt-4" />}
                </div>
              </li>
            )
          })}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ExpandingProject, ShowcaseExpandingPanelsProps }
