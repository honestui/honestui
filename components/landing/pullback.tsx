"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, type ReactNode } from "react"

import styles from "@/components/landing/landing.module.css"
import { Late } from "@/components/landing/late"

const ProductScene = dynamic(() => import("@/components/landing/product-scene").then((module) => module.ProductScene), {
  ssr: false,
})
const SceneDots = dynamic(() => import("@/components/landing/scene-dots").then((module) => module.SceneDots), {
  ssr: false,
})

/** The product takes input once every piece of it has landed. */
const BUILT_AT = 0.84

/**
 * The headline, and the scene that proves it. Scrolling through it writes one
 * number, --p, and every piece works out its own place from that. Without
 * motion the number stays at one: the product is simply there.
 */
export function Pullback({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [built, setBuilt] = useState(true)

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    let frame = 0

    const measure = () => {
      frame = 0
      const room = track.offsetHeight - stage.offsetHeight
      const top = Number.parseFloat(getComputedStyle(stage).top) || 0
      const p = still.matches || room < 1 ? 1 : (top - track.getBoundingClientRect().top) / room
      const at = Math.min(Math.max(p, 0), 1)
      stage.style.setProperty("--p", at.toFixed(4))
      setBuilt(at >= BUILT_AT)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    still.addEventListener("change", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
      still.removeEventListener("change", queue)
    }
  }, [])

  return (
    <div className={styles.pullback} ref={trackRef}>
      <div className={styles.pullbackStage} data-built={built || undefined} ref={stageRef}>
        <div className={styles.pullbackIntro}>{children}</div>
        <div className={styles.pullbackView}>
          <Late>
            {() => (
              <>
                <SceneDots stage={stageRef} />
                <ProductScene
                  built={built}
                  onAnswer={() => stageRef.current?.dispatchEvent(new Event("scene-pulse"))}
                />
              </>
            )}
          </Late>
        </div>
      </div>
    </div>
  )
}
