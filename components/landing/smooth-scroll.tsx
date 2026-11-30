"use client"

import Lenis from "lenis"
import { useEffect, useRef } from "react"

import { PageScrollbar } from "@/components/landing/page-scrollbar"

/** True while a dialog or sheet holds the page still. */
function isLocked() {
  return [document.documentElement, document.body].some(
    (element) => getComputedStyle(element).overflowY === "hidden",
  )
}

/**
 * Eases wheel scrolling on the landing page and the pages that share its style. Touch, keyboard, and find in
 * page stay native, and it does nothing when reduced motion is on.
 */
export function SmoothScroll() {
  const ref = useRef<Lenis | null>(null)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")

    const sync = () => {
      ref.current?.destroy()
      ref.current = reduce.matches
        ? null
        : new Lenis({
            allowNestedScroll: true,
            anchors: true,
            autoRaf: true,
            lerp: 0.11,
            stopInertiaOnNavigate: true,
            virtualScroll: () => !isLocked(),
          })
    }

    sync()
    reduce.addEventListener("change", sync)
    return () => {
      reduce.removeEventListener("change", sync)
      ref.current?.destroy()
      ref.current = null
    }
  }, [])

  return <PageScrollbar lenis={ref} />
}
