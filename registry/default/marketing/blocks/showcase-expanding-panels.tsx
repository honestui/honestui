"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { STUDIO_PROJECTS, useProjectViewer } from "@/registry/default/marketing/foundation/studio-projects"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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

const DEFAULT_PROJECTS: ExpandingProject[] = STUDIO_PROJECTS.slice(0, 5).map((project) => ({
  ...project,
  meta: [project.place, project.discipline, project.year].join(" · "),
  link: { label: "View photograph", href: project.image.src },
}))

/**
 * A row of narrow panels. Pointing at one, focusing it, or tapping it opens it
 * to show the project. On a phone the panels stack and open downward.
 */
export function ShowcaseExpandingPanels({
  title = "Selected projects.",
  description = "Places to stay, work and wander. Selected commissions from 2023 to 2025.",
  projects = DEFAULT_PROJECTS,
  defaultOpen = 0,
  id,
  className,
}: ShowcaseExpandingPanelsProps) {
  const titleId = React.useId()
  const viewer = useProjectViewer(projects)
  const baseId = React.useId()
  const [selected, setOpen] = React.useState(defaultOpen)
  const open = Math.max(0, Math.min(projects.length - 1, selected))
  const scrollTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const hoverTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  React.useEffect(
    () => () => {
      clearTimeout(hoverTimer.current)
      clearTimeout(scrollTimer.current)
    },
    []
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <ul
          className="m-0 mt-(--mkt-head-gap) flex list-none flex-col gap-1.5 p-0 lg:h-[clamp(34rem,45vw,41rem)] lg:flex-row lg:gap-2"
          onPointerLeave={() => clearTimeout(hoverTimer.current)}
          onKeyDown={(event) => {
            // Arrow keys move between strips, Home and End go to the ends.
            const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]
            if (!keys.includes(event.key)) return
            const strips = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("h3 > button"))
            const at = strips.indexOf(document.activeElement as HTMLButtonElement)
            if (at < 0) return
            event.preventDefault()
            const forward =
              getComputedStyle(event.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
            const next =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? strips.length - 1
                  : (at + (event.key === forward || event.key === "ArrowDown" ? 1 : -1) + strips.length) %
                    strips.length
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
                  "group/strip relative min-w-0 overflow-hidden rounded-md bg-(--mkt-wash)",
                  "motion-safe:transition-[flex-grow,height] motion-safe:duration-700 motion-safe:ease-(--mkt-ease)",
                  isOpen ? "h-[31rem] sm:h-[32rem]" : "h-[4.5rem]",
                  "lg:h-auto lg:basis-0",
                  isOpen ? "lg:grow-[6.5]" : "lg:grow lg:min-w-[4.25rem]"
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

                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 motion-safe:transition-opacity motion-safe:duration-500",
                    isOpen
                      ? "bg-[linear-gradient(0deg,#080706f2,#080706aa_33%,transparent_65%,#0807064d)]"
                      : "bg-black/60 group-hover/strip:bg-black/45"
                  )}
                />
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
                          () =>
                            strip.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }),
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
                      "absolute inset-0 z-10 flex cursor-pointer items-center justify-start rounded-md border-0 bg-transparent px-5 py-4 text-start text-white outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white lg:items-end lg:justify-center lg:pb-7",
                      isOpen && "cursor-default"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block max-w-full truncate text-lg leading-6 tracking-[-0.008em] text-white [font-weight:480]",
                        "lg:[writing-mode:vertical-rl] lg:rotate-180",
                        "motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        isOpen && "opacity-0"
                      )}
                    >
                      {project.name}
                    </span>
                  </button>
                </h3>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute end-6 top-7 text-xs text-white tabular-nums lg:inset-x-0 lg:text-center"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="absolute inset-x-0 bottom-0 z-20 max-h-[calc(100%-1rem)] overflow-y-auto p-5 text-white [overflow-wrap:anywhere] sm:p-8 lg:p-9 [&:not([hidden])]:mkt-swap"
                  style={{ animationDelay: "180ms" }}
                >
                  <p className="m-0 font-medium text-[clamp(2rem,3.1vw,3.375rem)] leading-[1.05] tracking-[-0.035em]">
                    {project.name}
                  </p>
                  {project.meta && <p className="mkt-meta mt-2 text-white/90">{project.meta}</p>}
                  <p className="mkt-body mt-4 max-w-[27rem] text-[0.9375rem] text-white">
                    {project.description}
                  </p>
                  {project.link && (
                    <TextLink
                      link={project.link}
                      onClick={(event) => viewer.open(event, index, project.link!.href)}
                      className="mt-4 text-white! [&_svg]:text-white"
                    />
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </MarketingContainer>
      {viewer.viewer}
    </MarketingSection>
  )
}

export type { ExpandingProject, ShowcaseExpandingPanelsProps }
