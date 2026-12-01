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
  surface = "primary",
}: {
  flipped?: boolean
  hero?: boolean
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

  return (
    <div
      aria-hidden="true"
      className={styles.tide}
      data-flipped={flipped || undefined}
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
      {still ? null : <TideCanvas flipped={flipped} hero={hero} onLive={setLive} surface={surface} />}
    </div>
  )
}
