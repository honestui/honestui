"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Dialog, DialogPopup, DialogTitle } from "@/registry/default/ui/dialog"

import { ThemedImage } from "./media-frame"
import type { MarketingImage } from "./types"

/** Fictional commissions shared by the studio's two portfolios. */
export const STUDIO_PROJECTS = [
  {
    name: "Museu da Ribeira",
    place: "Porto",
    discipline: "Wayfinding",
    year: "2025",
    description: "A trilingual sign system for a waterfront museum. Each route starts at the red door.",
    image: {
      src: "/marketing/museum.webp",
      alt: "A tall red doorway in the concrete façade of a seaside museum.",
      position: "51% 54%",
    },
  },
  {
    name: "Casa da Vila",
    place: "Óbidos",
    discipline: "Identity",
    year: "2025",
    description: "A wordmark, guest guide and walking map for a twelve-room hotel inside the old town walls.",
    image: {
      src: "/marketing/casa.webp",
      alt: "A red linen guest guide, a map and a brass room key.",
    },
  },
  {
    name: "Hotel Pátio",
    place: "Douro Valley",
    discipline: "Identity and website",
    year: "2024",
    description: "An identity and booking site in the colors of the valley at dusk.",
    image: {
      src: "/marketing/hotel.webp",
      alt: "A warmly lit hotel pavilion and its reflection in a pool at dusk.",
      position: "64% 50%",
    },
  },
  {
    name: "Mosteiro de Leça",
    place: "Leça do Balio",
    discipline: "Signage",
    year: "2024",
    description:
      "A family of freestanding markers leads visitors through the cloister without touching the stone.",
    image: {
      src: "/marketing/arcade.webp",
      alt: "Limestone arches and a staircase in low sunlight.",
    },
  },
  {
    name: "Atelier Vidro",
    place: "Marinha Grande",
    discipline: "Website",
    year: "2023",
    description: "An online catalogue for a glassworks. Each piece is photographed on the same workbench.",
    image: {
      src: "/marketing/glass.webp",
      alt: "Tinted glass panels and a clear sphere on a pale bench.",
    },
  },
  {
    name: "Olaria Nova",
    place: "Barcelos",
    discipline: "Exhibition",
    year: "2023",
    description: "Wall labels and a printed guide for a pottery collection shown in a former kiln.",
    image: {
      src: "/marketing/vessels.webp",
      alt: "Stoneware vases and bowls on pale plinths.",
    },
  },
]

interface Project {
  name: string
  image?: MarketingImage
}

/**
 * Only intercept links directly to the artwork. Case-study links and modified
 * clicks retain normal browser behavior, even when mixed with photographs.
 */
export function useProjectViewer(projects: Project[]) {
  const [index, setIndex] = React.useState<number | null>(null)
  const opener = React.useRef<HTMLAnchorElement | null>(null)
  const project = index === null ? undefined : projects[index]
  const photos = projects.flatMap((item, i) => (item.image ? [i] : []))
  const position = photos.indexOf(index ?? -1)
  const step = (by: number) => {
    if (photos.length > 0) setIndex(photos[(position + by + photos.length) % photos.length])
  }

  function open(event: React.MouseEvent<HTMLAnchorElement>, at: number, href: string) {
    if (
      event.defaultPrevented ||
      !href ||
      href !== projects[at]?.image?.src ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    )
      return
    event.preventDefault()
    opener.current = event.currentTarget
    setIndex(at)
  }

  const viewer = (
    <Dialog
      open={Boolean(project?.image)}
      onOpenChange={(value) => {
        if (!value) setIndex(null)
      }}
    >
      <DialogPopup
        finalFocus={opener}
        className="w-[min(92vw,76rem)] max-w-[95vw] overflow-hidden rounded-xl bg-(--mkt-frame)"
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
          event.preventDefault()
          const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
          step((event.key === "ArrowLeft") === rtl ? 1 : -1)
        }}
      >
        {project?.image && (
          <>
            <div className="flex min-h-14 flex-wrap items-center gap-3 ps-5 pe-16">
              <DialogTitle aria-live="polite" className="flex-1">
                {project.name}
              </DialogTitle>
              {photos.length > 1 && (
                <div className="flex items-center gap-1">
                  <span className="mkt-meta me-1 tabular-nums">
                    {position + 1} / {photos.length}
                  </span>
                  <Button size="icon-sm" variant="ghost" aria-label="Previous image" onClick={() => step(-1)}>
                    <ArrowLeft aria-hidden="true" className="rtl:rotate-180" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" aria-label="Next image" onClick={() => step(1)}>
                    <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
                  </Button>
                </div>
              )}
            </div>
            <div className="relative h-[min(72dvh,54rem)] bg-(--mkt-frame-inset)">
              <ThemedImage
                key={project.name}
                image={{ ...project.image, position: "center" }}
                priority
                className="mkt-swap object-contain"
              />
            </div>
          </>
        )}
      </DialogPopup>
    </Dialog>
  )
  return { open, viewer }
}
