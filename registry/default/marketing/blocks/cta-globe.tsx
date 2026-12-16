"use client"

import * as React from "react"
import { DottedGlobe, type DottedGlobeArc } from "honestui/shaders"

import { MoveHorizontal, PauseFilled, PlayFilled, RotateCcw } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Slider } from "@/registry/default/ui/slider"
import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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

const normalized = (degrees: number) => (((degrees % 360) + 540) % 360) - 180

function ClockFace({ time }: { time: string }) {
  const [h, m] = time.split(":").map(Number)
  const night = h < 7 || h >= 19
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={cn("size-8 shrink-0", night ? "text-white" : "text-[#14294c]")}
    >
      <circle cx="16" cy="16" r="15" fill={night ? "#24345b" : "#fff"} stroke={night ? "#526799" : "#bac4d3"} />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 30} 16 16)`} d="M16 3v2" opacity=".5" stroke="currentColor" />
      ))}
      <path
        transform={`rotate(${h * 30 + m / 2} 16 16)`}
        d="M16 16V9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        transform={`rotate(${m * 6} 16 16)`}
        d="M16 16V6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="1.8" fill="#ff6538" />
    </svg>
  )
}

// Keep pointer and keyboard turns in the same coordinate system as city
// selection. Returning to a city should work even after a manual drag.
function GlobeView({
  target,
  reduce,
  markers,
  arcs,
  paused,
  reset,
}: {
  target: number
  reduce: boolean
  markers: GlobePlace[]
  arcs: DottedGlobeArc[]
  paused: boolean
  reset: number
}) {
  const [turn, setTurn] = React.useState(target)
  const turnRef = React.useRef(target)
  const frame = React.useRef(0)
  const drag = React.useRef<{ x: number; id: number } | null>(null)

  const rotate = (degrees: number) => {
    turnRef.current = normalized(degrees)
    setTurn(turnRef.current)
  }
  React.useEffect(() => {
    const start = performance.now()
    const from = turnRef.current
    const change = normalized(target - from)
    if (Math.abs(change) < 0.01) return
    const step = (now: number) => {
      const t = reduce ? 1 : Math.min(1, Math.max(0, (now - start) / 750))
      rotate(from + change * (1 - Math.pow(1 - t, 3)))
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame.current)
  }, [target, reduce, reset])

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Globe longitude"
      aria-valuemin={-180}
      aria-valuemax={180}
      aria-valuenow={Math.round(turn)}
      aria-valuetext={`${Math.abs(Math.round(turn))}° ${turn < 0 ? "west" : "east"}`}
      className="relative mx-auto aspect-square w-full max-w-[34rem] cursor-grab touch-pan-y rounded-full outline-offset-[-8px] select-none focus-visible:outline-2 focus-visible:outline-white active:cursor-grabbing"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        cancelAnimationFrame(frame.current)
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, id: event.pointerId }
      }}
      onPointerMove={(event) => {
        if (!drag.current || drag.current.id !== event.pointerId) return
        const delta = (event.clientX - drag.current.x) / Math.max(1, event.currentTarget.clientWidth)
        drag.current.x = event.clientX
        rotate(turnRef.current - delta * 207)
      }}
      onLostPointerCapture={() => {
        drag.current = null
      }}
      onKeyDown={(event) => {
        const value =
          event.key === "Home"
            ? -180
            : event.key === "End"
              ? 180
              : ["ArrowRight", "ArrowUp"].includes(event.key)
                ? Math.min(180, turn + 10)
                : ["ArrowLeft", "ArrowDown"].includes(event.key)
                  ? Math.max(-180, turn - 10)
                  : null
        if (value === null) return
        event.preventDefault()
        cancelAnimationFrame(frame.current)
        turnRef.current = value
        setTurn(value)
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-[7%] rounded-full bg-[radial-gradient(circle_at_36%_28%,#578aff_0%,#2454e7_49%,#1132bd_80%)] shadow-[inset_-17px_-10px_50px_#0b1b8833,inset_0_1px_8px_#ffffff85,0_20px_60px_-12px_#0c26b878]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <DottedGlobe
          className="size-full"
          color="#eef6ff"
          accentColor="#ffef78"
          opacity={0.98}
          backOpacity={0.025}
          oceanOpacity={0.1}
          dotSize={0.51}
          density={79}
          rotation={turn}
          tilt={24}
          speed={0}
          markers={markers}
          arcs={arcs}
          arcHeight={0.65}
          paused={reduce || paused}
          interactive={false}
        />
      </div>
    </div>
  )
}

/**
 * A closing message beside a dotted globe you can drag to turn. Pointing at a
 * place in the list leaves only that place and its routes lit; choosing it
 * also turns the globe to face it.
 */
export function CtaGlobe({
  title = "One version in every time zone.",
  description = "Hand a review from Lisbon to Lagos to Toronto. Each team signs the same document on its own schedule.",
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
  const [offset, setOffset] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [reset, setReset] = React.useState(0)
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
  const now = useMinute()
  const shownTime = now ? new Date(now.getTime() + offset * 3600000) : null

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
    for (const arc of allArcs) if (arc.names.includes(active)) arc.names.forEach((name) => lit.add(name))
    return places.filter((place) => lit.has(place.name))
  }, [active, places, allArcs])
  const arcs = React.useMemo<DottedGlobeArc[]>(
    () => allArcs.filter((arc) => !active || arc.names.includes(active)).map(({ from, to }) => ({ from, to })),
    [active, allArcs]
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="mx-auto grid max-w-[40rem] gap-y-7 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-[clamp(3rem,5vw,5.5rem)] lg:gap-y-0">
          <div className="lg:col-start-1 lg:row-start-2 lg:mb-10">
            <MarketingHeading id={titleId} className="-ms-[0.03em] max-w-[17ch] text-balance">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-5 max-w-[30rem] text-pretty">{description}</p>}
            {actions.length > 0 && <ActionGroup actions={actions} className="mt-7 [&_a]:rounded-full" />}
          </div>
          <div className="relative isolate self-center overflow-hidden rounded-[28px] border border-(--mkt-line) bg-[#edf4ff] p-2 sm:p-3 lg:col-start-2 lg:row-span-full dark:bg-[#111c37]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#6c8aba24_1px,transparent_1px),linear-gradient(to_bottom,#6c8aba24_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black_37%,transparent_78%)]"
            />
            <div className="flex items-center justify-between gap-1 px-1 pt-1 sm:px-2 sm:pt-2">
              <p
                aria-live="polite"
                className="m-0 flex flex-wrap items-center gap-2 ps-1.5 text-[0.9375rem] font-medium"
              >
                {active ?? "Teams"}
                <span aria-hidden="true" className="size-1 rounded-full bg-(--mkt-ink-soft)" />
                <span className="text-sm font-normal text-(--mkt-ink-soft) tabular-nums">
                  {arcs.length} {arcs.length === 1 ? "route" : "routes"}
                </span>
              </p>
              <div className="flex shrink-0 gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Reset globe"
                  className="rounded-full"
                  onClick={() => {
                    setChosen(null)
                    setHovered(null)
                    setReset((value) => value + 1)
                    setOffset(0)
                  }}
                >
                  <RotateCcw aria-hidden="true" strokeWidth={1.75} />
                </Button>
                {!reduce && (
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={paused ? "Play routes" : "Pause routes"}
                    className="rounded-full"
                    onClick={() => setPaused(!paused)}
                  >
                    {paused ? <PlayFilled aria-hidden="true" /> : <PauseFilled aria-hidden="true" />}
                  </Button>
                )}
              </div>
            </div>
            <GlobeView
              target={facing}
              reduce={reduce}
              markers={markers}
              arcs={arcs}
              paused={paused}
              reset={reset}
            />
            <p className="mkt-meta flex items-center justify-center gap-2 pb-4">
              <MoveHorizontal className="size-4" aria-hidden="true" strokeWidth={1.75} />
              Drag to turn
            </p>
          </div>
          <div className="lg:col-start-1 lg:row-start-3">
            {places.length > 0 && (
              <>
                {places.some((place) => place.timeZone) && (
                  <div className="flex items-center gap-4 border-t border-(--mkt-line) pt-5">
                    <p className="m-0 shrink-0 text-sm font-medium tabular-nums">Local time</p>
                    <Slider
                      min={0}
                      max={24}
                      step={1}
                      size="small"
                      value={offset}
                      className="flex-1 [&_[data-slot=slider-control]]:h-11!"
                      onValueChange={(value) => setOffset(Array.isArray(value) ? value[0] : value)}
                      getAriaLabel={() => "Hours from now"}
                      getAriaValueText={() =>
                        offset ? `${offset} ${offset === 1 ? "hour" : "hours"} from now` : "Now"
                      }
                    />
                    <Button
                      size="sm"
                      variant={offset ? "outline" : "ghost"}
                      disabled={!offset}
                      className="min-w-15 tabular-nums disabled:opacity-100!"
                      aria-label={offset ? "Return to current time" : "Current time"}
                      onClick={() => setOffset(0)}
                    >
                      {offset ? `+${offset}h` : "Now"}
                      {offset > 0 && <RotateCcw aria-hidden="true" strokeWidth={1.75} />}
                    </Button>
                  </div>
                )}
                <ul
                  aria-label="Places on the globe"
                  className="m-0 mt-2 grid list-none gap-x-3 gap-y-1.5 p-0 min-[30rem]:grid-cols-2"
                >
                  {places.map((place) => {
                    const isChosen = place.name === chosen
                    const local = localTime(shownTime, place.timeZone)
                    const day =
                      offset > 0 && local && shownTime
                        ? shownTime.toLocaleString("en-GB", { weekday: "short", timeZone: place.timeZone })
                        : null
                    return (
                      <li key={place.name}>
                        <button
                          type="button"
                          aria-pressed={isChosen}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "mouse") setHovered(place.name)
                          }}
                          onPointerLeave={() => setHovered(null)}
                          onClick={() => {
                            setChosen(isChosen ? null : place.name)
                            setHovered(null)
                            setReset((n) => n + 1)
                          }}
                          className={cn(
                            "group/place flex min-h-17 w-full cursor-pointer items-center gap-2.5 rounded-[14px] border px-2.5 py-3 text-start outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors",
                            isChosen
                              ? "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                              : "border-transparent hover:bg-(--mkt-wash)"
                          )}
                        >
                          {local ? (
                            <ClockFace time={local} />
                          ) : (
                            <span aria-hidden="true" className="size-2 rounded-full bg-(--mkt-accent)" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                              <span className="text-base leading-snug font-medium tracking-[-0.01em]">
                                {place.name}
                              </span>
                              {local && (
                                <span className="text-sm leading-snug tabular-nums">
                                  {day && `${day} `}
                                  {local}
                                </span>
                              )}
                            </span>
                            {place.detail && (
                              <span className="mt-0.5 block text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                                {place.detail}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}
            {footnote && <p className="mkt-meta mt-4">{footnote}</p>}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaGlobeProps, GlobePlace }
