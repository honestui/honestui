"use client"

import { DitherWave } from "honestui/shaders"
import { useEffect, useRef, useState } from "react"

import styles from "@/components/landing/landing.module.css"

/**
 * The page's signature: a Dither Wave colored by the page accent. It renders
 * on the server and holds still while it is off screen.
 */
export function Tide({ flipped = false }: { flipped?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div aria-hidden="true" className={styles.tide} data-tide="" data-flipped={flipped || undefined} ref={ref}>
      <DitherWave
        backgroundColor="var(--hui-color-background-base-primary)"
        className="absolute inset-0"
        color="var(--sea)"
        paused={!visible}
      />
    </div>
  )
}
