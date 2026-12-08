"use client"

import * as React from "react"
import { DottedGlobe, type DottedGlobeArc } from "honestui/shaders"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

interface GlobePlace {
  name: string
  /** A short line under the name, such as a team or a customer. */
  detail?: string
  lat: number
  lng: number
}

interface CtaGlobeProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** Up to 16 places, marked on the globe and listed beside it. */
  places?: GlobePlace[]
  /** Pairs of place names joined by an arc. Up to 8. */
  routes?: [string, string][]
  /** Shown under the list. Say when the places are examples. */
  footnote?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_PLACES: GlobePlace[] = [
  { name: "Lisbon", detail: "Harrow, Legal", lat: 38.72, lng: -9.14 },
  { name: "Porto", detail: "Kiln, Finance", lat: 41.15, lng: -8.61 },
  { name: "Berlin", detail: "Fathom Lab, Operations", lat: 52.52, lng: 13.4 },
  { name: "Lagos", detail: "Tidewater, Support", lat: 6.52, lng: 3.38 },
  { name: "Toronto", detail: "Osprey Rail, Legal", lat: 43.65, lng: -79.38 },
  { name: "Singapore", detail: "Nomen, Brand", lat: 1.35, lng: 103.82 },
]

const DEFAULT_ROUTES: [string, string][] = [
  ["Lisbon", "Toronto"],
  ["Lisbon", "Berlin"],
  ["Porto", "Lagos"],
  ["Berlin", "Singapore"],
  ["Lagos", "Toronto"],
]

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Talk to sales", href: "#sales" },
]

const reducedMotion = {
  subscribe(onChange: () => void) {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  },
  get: () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
}

/**
 * A closing message beside a dotted globe you can drag to turn. Pointing at a
 * place in the list, or choosing it, leaves only that place and its routes lit.
 */
export function CtaGlobe({
  title = "Teams in 14 countries sign with Recto.",
  description = "Legal in Lisbon, finance in Toronto, support in Lagos. Everyone approves the same version, whatever the hour where they sit.",
  actions = DEFAULT_ACTIONS,
  places = DEFAULT_PLACES,
  routes = DEFAULT_ROUTES,
  footnote = "Example locations.",
  id,
  className,
}: CtaGlobeProps) {
  const titleId = React.useId()
  const reduce = React.useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [chosen, setChosen] = React.useState<string | null>(null)
  const active = hovered ?? chosen

  const byName = React.useMemo(
    () => new Map(places.map((place) => [place.name, place])),
    [places]
  )
  const allArcs = React.useMemo(
    () =>
      routes.flatMap(([from, to]) => {
        const a = byName.get(from)
        const b = byName.get(to)
        return a && b ? [{ from: a, to: b, names: [from, to] }] : []
      }),
    [routes, byName]
  )

  const markers = React.useMemo(
    () => (active ? places.filter((place) => place.name === active) : places),
    [active, places]
  )
  const arcs = React.useMemo<DottedGlobeArc[]>(
    () =>
      allArcs
        .filter((arc) => !active || arc.names.includes(active))
        .map(({ from, to }) => ({ from, to })),
    [active, allArcs]
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid items-center gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <MarketingHeading id={titleId} className="max-w-[12em]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}
            {actions.length > 0 && <ActionGroup actions={actions} className="mt-8" />}

            {places.length > 0 && (
              <div className="mt-[clamp(2.5rem,1.75rem+2.5vw,4rem)]">
                <ul
                  aria-label="Places on the globe"
                  className="m-0 -ms-3 grid list-none grid-cols-2 gap-1 p-0 sm:grid-cols-3"
                  onPointerLeave={() => setHovered(null)}
                >
                  {places.map((place) => {
                    const isChosen = chosen === place.name
                    const dimmed = active !== null && active !== place.name
                    return (
                      <li key={place.name}>
                        <button
                          type="button"
                          aria-pressed={isChosen}
                          onPointerEnter={(event) =>
                            event.pointerType === "mouse" && setHovered(place.name)
                          }
                          onClick={() => setChosen(isChosen ? null : place.name)}
                          className={cn(
                            "group/place flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-(--mkt-radius-control) border-0 bg-transparent px-3 py-2.5 text-start hover:bg-(--mkt-wash) aria-pressed:bg-(--mkt-wash) motion-safe:transition-[opacity,background-color] outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:duration-200",
                            dimmed && "opacity-55"
                          )}
                        >
                          <span className="flex items-center gap-2 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-1.5 rounded-full bg-(--mkt-ink-faint)",
                                (isChosen || hovered === place.name) && "bg-(--mkt-accent)"
                              )}
                            />
                            {place.name}
                          </span>
                          {place.detail && (
                            <span className="ps-3.5 text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
                              {place.detail}
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {footnote && <p className="mkt-meta mt-4">{footnote}</p>}
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div aria-hidden="true" className="mx-auto aspect-square w-full max-w-[36rem]">
              <DottedGlobe
                className="size-full"
                color="var(--mkt-ink)"
                accentColor="var(--mkt-accent)"
                opacity={0.6}
                backOpacity={0.06}
                density={64}
                rotation={10}
                tilt={20}
                speed={0.5}
                markers={markers}
                arcs={arcs}
                paused={reduce}
              />
            </div>
            <p className="mkt-meta mt-2 text-center">Drag to turn the globe.</p>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaGlobeProps, GlobePlace }
