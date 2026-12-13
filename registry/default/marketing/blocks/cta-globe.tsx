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
  /** An IANA time zone, such as "Europe/Lisbon". Shows the local time beside the name. */
  timeZone?: string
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
  { name: "Lisbon", detail: "Harrow, Legal", lat: 38.72, lng: -9.14, timeZone: "Europe/Lisbon" },
  { name: "Porto", detail: "Kiln, Finance", lat: 41.15, lng: -8.61, timeZone: "Europe/Lisbon" },
  { name: "Berlin", detail: "Fathom Lab, Ops", lat: 52.52, lng: 13.4, timeZone: "Europe/Berlin" },
  { name: "Lagos", detail: "Tidewater, Support", lat: 6.52, lng: 3.38, timeZone: "Africa/Lagos" },
  {
    name: "Toronto",
    detail: "Osprey Rail, Legal",
    lat: 43.65,
    lng: -79.38,
    timeZone: "America/Toronto",
  },
  { name: "Nairobi", detail: "Nomen, Brand", lat: -1.29, lng: 36.82, timeZone: "Africa/Nairobi" },
]

const DEFAULT_ROUTES: [string, string][] = [
  ["Lisbon", "Toronto"],
  ["Lisbon", "Berlin"],
  ["Porto", "Lagos"],
  ["Berlin", "Nairobi"],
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

/** The minute now, read after the page loads so server and client agree. */
function useMinute() {
  const [now, setNow] = React.useState<Date | null>(null)
  React.useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = window.setInterval(tick, 20_000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}

function localTime(now: Date | null, timeZone?: string) {
  if (!now || !timeZone) return null
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(now)
  } catch {
    return null
  }
}

/** The longitude between the places, so the globe opens facing all of them. */
function middleOf(places: GlobePlace[]) {
  if (places.length === 0) return 0
  const x = places.reduce((sum, place) => sum + Math.cos((place.lng * Math.PI) / 180), 0)
  const y = places.reduce((sum, place) => sum + Math.sin((place.lng * Math.PI) / 180), 0)
  return (Math.atan2(y, x) * 180) / Math.PI
}

/** Turns from one longitude to another the short way round, easing out. */
function useTurn(target: number, reduce: boolean) {
  const [turn, setTurn] = React.useState(target)
  const turnRef = React.useRef(target)

  React.useEffect(() => {
    const from = turnRef.current
    const delta = ((((target - from) % 360) + 540) % 360) - 180
    if (reduce || Math.abs(delta) < 0.1) {
      turnRef.current = from + delta
      setTurn(from + delta)
      return
    }
    const start = performance.now()
    const duration = 900
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      turnRef.current = from + delta * eased
      setTurn(turnRef.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, reduce])

  return turn
}

/**
 * A closing message beside a dotted globe you can drag to turn. Pointing at a
 * place in the list leaves only that place and its routes lit; choosing it
 * also turns the globe to face it.
 */
export function CtaGlobe({
  title = "Teams in 14 countries sign with Recto.",
  description = "Legal in Lisbon, finance in Toronto, support in Lagos. Everyone approves the same version, whatever the hour where they sit.",
  actions = DEFAULT_ACTIONS,
  places = DEFAULT_PLACES,
  routes = DEFAULT_ROUTES,
  footnote,
  id,
  className,
}: CtaGlobeProps) {
  const titleId = React.useId()
  const reduce = React.useSyncExternalStore(reducedMotion.subscribe, reducedMotion.get, () => false)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [chosen, setChosen] = React.useState<string | null>(null)
  const active = hovered ?? chosen
  // At rest the globe faces every place; a chosen place turns it to face that
  // place and the places it is joined to.
  const facing = React.useMemo(() => {
    if (!chosen) return middleOf(places)
    const joined = new Set([chosen])
    for (const [from, to] of routes) {
      if (from === chosen) joined.add(to)
      if (to === chosen) joined.add(from)
    }
    return middleOf(places.filter((place) => joined.has(place.name)))
  }, [chosen, places, routes])
  const turn = useTurn(facing, reduce)
  const now = useMinute()

  const byName = React.useMemo(() => new Map(places.map((place) => [place.name, place])), [places])
  const allArcs = React.useMemo(
    () =>
      routes.flatMap(([from, to]) => {
        const a = byName.get(from)
        const b = byName.get(to)
        return a && b ? [{ from: a, to: b, names: [from, to] }] : []
      }),
    [routes, byName]
  )

  const markers = React.useMemo(() => {
    if (!active) return places
    // The place, and the places its routes reach.
    const lit = new Set([active])
    for (const arc of allArcs)
      if (arc.names.includes(active)) arc.names.forEach((name) => lit.add(name))
    return places.filter((place) => lit.has(place.name))
  }, [active, places, allArcs])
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
        {/* The globe stands beside the line and the places, across both rows. */}
        <div className="grid gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <MarketingHeading
            id={titleId}
            className="relative z-1 -ms-[0.04em] max-w-[14em] [text-wrap:balance] lg:col-span-7 lg:col-start-1 lg:row-start-1"
          >
            {title}
          </MarketingHeading>
          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2">
            {description && <p className="mkt-lead m-0 max-w-[30rem] lg:-mt-4">{description}</p>}
            {actions.length > 0 && <ActionGroup actions={actions} className="mt-8" />}

            {places.length > 0 && (
              <div className="mt-[clamp(2.5rem,1.75rem+2.5vw,4rem)]">
                <ul
                  aria-label="Places on the globe"
                  className="m-0 -mx-3 grid list-none grid-cols-2 gap-x-2 gap-y-1 p-0 sm:gap-x-4"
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
                            "group/place flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-(--mkt-radius-control) border-0 bg-transparent px-3 py-3 active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_5%)] text-start hover:bg-(--mkt-wash) aria-pressed:bg-(--mkt-wash) motion-safe:transition-[opacity,background-color] outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                            dimmed && "opacity-55"
                          )}
                        >
                          <span className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[1rem] leading-6 tracking-[-0.011em] text-(--mkt-ink) [font-weight:500]">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-2 shrink-0 rounded-full bg-(--mkt-ink-faint) motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                                (isChosen || hovered === place.name) && "bg-(--mkt-accent)"
                              )}
                            />
                            {place.name}
                            {place.timeZone && (
                              <span className="ms-auto max-[380px]:ms-[1.125rem] max-[380px]:w-full text-[0.9375rem] tabular-nums text-(--mkt-ink-soft) [font-weight:400]">
                                {localTime(now, place.timeZone) ?? (
                                  <span className="invisible">00:00</span>
                                )}
                              </span>
                            )}
                          </span>
                          {place.detail && (
                            <span className="ps-[1.125rem] text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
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
            {footnote && (
              <p className="mkt-meta mt-4">
                {footnote}
                {places.some((place) => place.timeZone) && " Times are local, now."}
              </p>
            )}
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div aria-hidden="true" className="mx-auto aspect-square w-full max-w-[40rem]">
              <DottedGlobe
                className="size-full"
                color="var(--mkt-ink)"
                accentColor="var(--mkt-accent)"
                opacity={0.6}
                backOpacity={0.06}
                density={84}
                rotation={turn}
                tilt={20}
                speed={0}
                markers={markers}
                arcs={arcs}
                arcHeight={0.2}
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
