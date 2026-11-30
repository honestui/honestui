"use client"

import type Lenis from "lenis"
import { useEffect, useRef, type RefObject } from "react"

import styles from "@/components/landing/landing.module.css"

const MIN_THUMB = 48
const IDLE_AFTER = 900
/** Where the color breaks up at the right edge, as a share of the wave's height. */
const BREAK = 0.5

type Metrics = { max: number; view: number; rail: number; thumb: number; heroEdge: number; footerEdge: number }

/**
 * The page's own scrollbar for mouse and trackpad. It appears while scrolling or
 * near the edge, and turns white where it crosses the wave. The page itself
 * still scrolls natively, so keyboard and assistive technology are unchanged.
 */
export function PageScrollbar({ lenis }: { lenis: RefObject<Lenis | null> }) {
  const railRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const rail = railRef.current
    const thumb = thumbRef.current
    if (!rail || !thumb) return

    const metrics: Metrics = { max: 0, view: 0, rail: 0, thumb: 0, heroEdge: 0, footerEdge: 0 }
    let idle = 0
    let frame = 0
    let grab: number | null = null

    const scrollTo = (top: number, immediate: boolean) => {
      const y = Math.min(Math.max(top, 0), metrics.max)
      if (lenis.current) lenis.current.scrollTo(y, { immediate })
      else window.scrollTo({ top: y, behavior: "instant" })
    }

    const draw = () => {
      frame = 0
      const y = window.scrollY
      const progress = metrics.max ? Math.min(Math.max(y / metrics.max, 0), 1) : 0
      const offset = progress * (metrics.rail - metrics.thumb)
      const top = y + (metrics.view - metrics.rail) / 2 + offset
      const onHero = top < metrics.heroEdge
      thumb.style.transform = `translate3d(0, ${offset}px, 0)`
      thumb.dataset.sea = onHero ? "above" : "below"
      thumb.style.setProperty("--cut", `${(onHero ? metrics.heroEdge : metrics.footerEdge) - top}px`)
    }

    const measure = () => {
      const root = document.documentElement
      // Parent tops and layout heights hold still while the waves animate in.
      const waves = [...document.querySelectorAll<HTMLElement>("[data-tide]")]
      const [hero, footer] = [waves.at(0), waves.at(-1)].map((wave) => ({
        top: (wave?.parentElement?.getBoundingClientRect().top ?? 0) + window.scrollY,
        height: wave?.offsetHeight ?? 0,
      }))
      metrics.view = root.clientHeight
      metrics.max = Math.max(root.scrollHeight - metrics.view, 0)
      metrics.rail = rail.clientHeight
      metrics.thumb = Math.max((metrics.rail * metrics.view) / root.scrollHeight, MIN_THUMB)
      metrics.heroEdge = hero.top + hero.height * BREAK
      metrics.footerEdge = footer.top + footer.height * (1 - BREAK)
      thumb.style.height = `${metrics.thumb}px`
      rail.hidden = metrics.max === 0
      draw()
    }

    const wake = () => {
      rail.dataset.active = ""
      window.clearTimeout(idle)
      idle = window.setTimeout(() => {
        delete rail.dataset.active
      }, IDLE_AFTER)
    }

    const onScroll = () => {
      wake()
      frame ||= requestAnimationFrame(draw)
    }

    const toScroll = (clientY: number, hold: number) => {
      const travel = metrics.rail - metrics.thumb
      const offset = clientY - rail.getBoundingClientRect().top - hold
      return travel > 0 ? (offset / travel) * metrics.max : 0
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      event.preventDefault()
      wake()
      if (event.target !== thumb) {
        scrollTo(toScroll(event.clientY, metrics.thumb / 2), false)
        return
      }
      grab = event.clientY - thumb.getBoundingClientRect().top
      rail.dataset.dragging = ""
      rail.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (grab !== null) scrollTo(toScroll(event.clientY, grab), true)
    }

    const onRelease = () => {
      grab = null
      delete rail.dataset.dragging
    }

    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    observer.observe(rail)
    measure()
    window.addEventListener("scroll", onScroll, { passive: true })
    rail.addEventListener("pointerdown", onPointerDown)
    rail.addEventListener("pointermove", onPointerMove)
    rail.addEventListener("lostpointercapture", onRelease)

    return () => {
      observer.disconnect()
      window.clearTimeout(idle)
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      rail.removeEventListener("pointerdown", onPointerDown)
      rail.removeEventListener("pointermove", onPointerMove)
      rail.removeEventListener("lostpointercapture", onRelease)
    }
  }, [lenis])

  return (
    <div aria-hidden="true" className={styles.rail} data-slot="page-scrollbar" ref={railRef}>
      <div className={styles.thumb} ref={thumbRef} />
    </div>
  )
}
