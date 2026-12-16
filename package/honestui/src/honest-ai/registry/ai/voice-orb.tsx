"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "../../lib/utils.js"

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking"

/** A level from 0 to 1, or a function the orb calls once per frame for one. */
export type VoiceOrbLevel = number | (() => number)

export type VoiceOrbLabels = Record<VoiceOrbState, string>

export const defaultVoiceOrbLabels: VoiceOrbLabels = {
  idle: "Voice assistant ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
}

export type VoiceOrbProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the assistant is doing. The orb only shows it. */
  state?: VoiceOrbState
  /** The person's loudness, from 0 to 1. Moves the orb while `listening`. */
  inputLevel?: VoiceOrbLevel
  /** The assistant's loudness, from 0 to 1. Moves the orb while `speaking`. */
  outputLevel?: VoiceOrbLevel
  /** Diameter in CSS pixels. */
  size?: number
  /** A CSS color for the orb. Defaults to the text color, so it is monochrome. */
  accent?: string
  /** Set false to keep the state out of the accessibility tree, when your own text already says it. */
  announce?: boolean
  labels?: Partial<VoiceOrbLabels>
}

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(Math.max(value, 0), 1) : 0)
const readLevel = (level: VoiceOrbLevel | undefined) =>
  clamp01(typeof level === "function" ? level() : (level ?? 0))

// One set of contour lines forms each folded band of light. The animation
// moves whole bands, so the curves are drawn only once, even during speech.
const folds = Array.from({ length: 24 }, (_, index) => {
  const t = index / 24
  return `M-80 ${-9 + 16 * t} C-11 ${-84 + t * 96} -27 ${79 - t * 95} 80 ${-33 + 58 * t}`
})

/**
 * A round mark for a voice conversation that shows whose turn it is: it
 * breathes at rest, swells with the person's voice while listening, turns
 * while thinking, and ripples with the reply while speaking.
 */
function VoiceOrb({
  state = "idle",
  inputLevel,
  outputLevel,
  size = 96,
  accent,
  announce = true,
  labels: labelsProp,
  className,
  style,
  ...props
}: VoiceOrbProps) {
  const labels = { ...defaultVoiceOrbLabels, ...labelsProp }
  const shouldReduceMotion = useReducedMotion() ?? false
  const id = React.useId()
  const globe = React.useRef<SVGGElement>(null)
  const front = React.useRef<SVGUseElement>(null)
  const rear = React.useRef<SVGUseElement>(null)
  const middle = React.useRef<SVGUseElement>(null)
  const live = React.useRef({ state, inputLevel, outputLevel })
  React.useLayoutEffect(() => {
    live.current = { state, inputLevel, outputLevel }
  })

  React.useEffect(() => {
    const body = globe.current
    const first = front.current
    const second = middle.current
    const third = rear.current
    if (shouldReduceMotion || !body || !first || !second || !third) return

    let frame = 0
    let visible = true
    let last = performance.now()
    let time = 0
    let energy = 0
    let spin = 0
    let drift = 0
    let thinking = 0
    let speaking = 0
    const draw = (now: number) => {
      if (!visible) return
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      time += dt
      const { state: current, inputLevel: input, outputLevel: output } = live.current
      const target = current === "listening" ? readLevel(input) : current === "speaking" ? readLevel(output) : 0
      energy += (target - energy) * Math.min(1, dt * (target > energy ? 14 : 6))
      thinking += ((current === "thinking" ? 1 : 0) - thinking) * Math.min(1, dt * 4)
      speaking += ((current === "speaking" ? 1 : 0) - speaking) * Math.min(1, dt * 5)
      spin = (spin + dt * thinking * 95) % 360

      const breath = Math.sin(time * 1.55)
      drift += dt * (0.8 + 0.6 * thinking)
      const amplitude = 1 + energy * 0.65
      const scale = 1 + 0.016 * breath + 0.07 * energy
      body.setAttribute("transform", `scale(${scale})`)
      first.setAttribute("transform", `rotate(${spin - 32 + 14 * Math.sin(time)}) translate(0 ${8 - 14 * energy}) scale(1 ${amplitude})`)
      second.setAttribute("transform", `rotate(${spin + 9 + 30 * Math.cos(drift)}) translate(0 ${7 * breath + 10 * speaking}) scale(-1 ${amplitude})`)
      third.setAttribute("transform", `rotate(${spin + 127 + 25 * Math.sin(time * 0.7)}) translate(0 ${6 * Math.sin(time * 2) - 20 * energy})`)
      frame = requestAnimationFrame(draw)
    }

    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      if (!entry || entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible) {
        last = performance.now()
        frame = requestAnimationFrame(draw)
      }
    })
    observer?.observe(body)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [shouldReduceMotion])

  return (
    <div
      data-hui-ai=""
      data-slot="voice-orb"
      data-state={state}
      className={cn("relative inline-flex shrink-0 align-middle text-[var(--hui-color-foreground-base-primary)]", className)}
      style={{ width: size, height: size, ...(accent ? { color: accent } : null), ...style }}
      {...props}
    >
      <svg
        data-slot="voice-orb-glyph"
        aria-hidden="true"
        viewBox="-50 -50 100 100"
        className="block size-full overflow-visible"
      >
        <defs>
          <clipPath id={`${id}-clip`}>
            <circle r="44" />
          </clipPath>
          <radialGradient id={`${id}-core`} cx="32%" cy="22%" r="85%">
            <stop stopColor="white" />
            <stop offset=".34" stopColor="color-mix(in oklch, currentColor 28%, white)" />
            <stop offset=".74" stopColor="color-mix(in oklch, currentColor 74%, black)" />
            <stop offset="1" stopColor="color-mix(in oklch, currentColor 46%, black)" />
          </radialGradient>
          <linearGradient id={`${id}-veil`} x1=".23" x2=".43" y2=".82">
            <stop stopColor="currentColor" stopOpacity=".2" />
            <stop offset=".34" stopColor="color-mix(in oklch, currentColor 73%, black)" />
            <stop offset=".62" stopColor="currentColor" stopOpacity=".82" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`${id}-shade`}>
            <stop offset=".2" stopColor="color-mix(in oklch, currentColor 53%, black)" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-light`}>
            <stop offset=".62" stopColor="white" stopOpacity="0" />
            <stop offset=".87" stopColor="white" stopOpacity=".13" />
            <stop offset=".95" stopColor="white" stopOpacity=".58" />
            <stop offset=".98" stopColor="white" stopOpacity=".74" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".5" />
          </radialGradient>
          <g id={`${id}-fold`}>
            <path d={`${folds[0]} V90 H-80 Z`} fill={`url(#${id}-veil)`} />
            <g fill="none" stroke="white" strokeWidth=".3">
              {folds.map((d, index) => (
                <path key={index} d={d} opacity={0.55 * (1 - index / folds.length)} />
              ))}
            </g>
          </g>
        </defs>
        <g ref={globe}>
          <circle r="44" fill={`url(#${id}-core)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <use ref={rear} href={`#${id}-fold`} transform="rotate(133) translate(0 18)" />
            <use ref={middle} href={`#${id}-fold`} transform="rotate(19) translate(0 22) scale(-1 1)" />
            <use ref={front} href={`#${id}-fold`} transform="rotate(-32) translate(0 26)" />
          </g>
          <circle r="44" fill={`url(#${id}-light)`} />
          {shouldReduceMotion ? (
            <>
              <circle r="38" fill={`url(#${id}-shade)`} />
              <StateGlyph state={state} />
            </>
          ) : null}
        </g>
      </svg>
      {announce ? (
        <span role="status" className="sr-only">
          {labels[state]}
        </span>
      ) : null}
    </div>
  )
}

/** Each still state has a different silhouette, including at small sizes. */
function StateGlyph({ state }: { state: VoiceOrbState }) {
  return (
    <g fill="white" stroke="white" strokeWidth="2.8" strokeLinecap="round">
      {state === "idle" ? <circle r="3.5" /> : null}
      {state === "listening" ? (
        <>
          <rect x="-4" y="-11" width="8" height="14" rx="4" stroke="none" />
          <path d="M-8 0a8 8 0 0 0 16 0M0 8v4" fill="none" />
        </>
      ) : null}
      {state === "thinking" ? <path d="M-9 0h.1M0 0h.1M9 0h.1" strokeWidth="5" /> : null}
      {state === "speaking" ? <path d="M-10 -3v6M-5 -7v14M0 -10v20M5 -6v12M10 -3v6" /> : null}
    </g>
  )
}

export { VoiceOrb }
