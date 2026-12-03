"use client"

import { DitherWave } from "honestui/shaders"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import styles from "@/components/landing/landing.module.css"
import { TideCanvas } from "@/components/landing/tide-canvas"

function subscribe(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)")
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * The page's signature: a Dither Wave colored by the page accent. It renders
 * on the server, so it is there with the first paint. A canvas then takes over
 * and lets it answer the pointer and the scroll.
 */
export function Tide({
  flipped = false,
  hero = false,
  rim = 0,
  surface = "primary",
}: {
  flipped?: boolean
  hero?: boolean
  /** How far up from its bottom the wave thins to nothing, where nothing covers its end. */
  rim?: number
  /** The background the wave dissolves into. */
  surface?: "primary" | "secondary"
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [live, setLive] = useState(false)
  const still = useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  )

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The hero's sea comes out of the headline's switch, from where its knob rests when on.
  useEffect(() => {
    const el = ref.current
    const from = hero ? el?.parentElement?.querySelector<HTMLElement>('[data-slot="switch"]') : null
    if (!el || !from) return
    const measure = () => {
      const box = el.getBoundingClientRect()
      const knob = from.getBoundingClientRect()
      el.style.setProperty("--from-x", `${knob.right - knob.height / 2 - box.left}px`)
      el.style.setProperty("--from-y", `${knob.top + knob.height / 2 - box.top}px`)
    }
    measure()
    const sized = new ResizeObserver(measure)
    sized.observe(el)
    sized.observe(from)
    document.fonts?.ready.then(measure)
    return () => sized.disconnect()
  }, [hero])

  return (
    <div
      aria-hidden="true"
      className={styles.tide}
      data-flipped={flipped || undefined}
      data-rim={rim || undefined}
      data-live={live || undefined}
      data-tide=""
      ref={ref}
    >
      <DitherWave
        backgroundColor={`var(--hui-color-background-base-${surface})`}
        className="absolute inset-0"
        color="var(--sea)"
        paused={live || !visible}
      />
      {still ? null : <TideCanvas flipped={flipped} hero={hero} onLive={setLive} rim={rim} surface={surface} />}
    </div>
  )
}
