"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"

import styles from "@/components/landing/landing.module.css"

/** True once the element is close to the screen, so heavy pieces load late. */
function useNear(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ near: false, visible: false })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const near = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setState((current) => ({ ...current, near: true })),
      { rootMargin: "600px" },
    )
    const visible = new IntersectionObserver(([entry]) =>
      setState((current) => ({ ...current, visible: entry.isIntersecting })),
    )
    near.observe(el)
    visible.observe(el)
    return () => {
      near.disconnect()
      visible.disconnect()
    }
  }, [ref])

  return state
}

/** Mounts its children once they are near, and says whether they are on screen. */
export function Late({ children }: { children: (visible: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { near, visible } = useNear(ref)
  return (
    <div className={styles.late} ref={ref}>
      {near ? children(visible) : null}
    </div>
  )
}
