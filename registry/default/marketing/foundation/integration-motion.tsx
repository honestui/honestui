"use client"

import * as React from "react"

/** Pause the examples when hidden. A visitor can always take over or restart. */
export function useIntegrationMotion(enabled: boolean, delay: number) {
  const root = React.useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = React.useState<boolean>()
  const [tick, setTick] = React.useState(0)
  const reduced = React.useSyncExternalStore(subscribe, readMotion, serverMotion)
  const running = enabled && (playing ?? !reduced)

  React.useEffect(() => {
    const element = root.current
    if (!element || !running) return
    let visible = true
    let timer: number | undefined
    const update = () => {
      window.clearInterval(timer)
      if (!visible || document.hidden) return
      timer = window.setInterval(() => setTick((value) => value + 1), delay)
    }
    const observer =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            update()
          })
    if (observer) observer.observe(element)
    else update()
    document.addEventListener("visibilitychange", update)
    return () => {
      observer?.disconnect()
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", update)
    }
  }, [delay, running])

  return { root, running, setPlaying, tick, setTick, reduced }
}

const query = "(prefers-reduced-motion: reduce)"
function subscribe(update: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", update)
  return () => media.removeEventListener("change", update)
}
const readMotion = () => window.matchMedia(query).matches
const serverMotion = () => true
