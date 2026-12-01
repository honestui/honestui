"use client"

import { useCallback, useEffect, useRef, useState, type RefObject } from "react"

const DRAG_AT = 6
/** Seconds of momentum a flick carries into the next slide. */
const FLICK = 0.18
/** Share of a slide a drag must cover to move on. */
const COMMIT = 0.16
const STIFFNESS = 120
const DAMPING = 2 * Math.sqrt(STIFFNESS)

export const wrap = (value: number, count: number) => ((value % count) + count) % count

/** Signed distance from the current position, the short way around the loop. */
export const distance = (index: number, position: number, count: number) =>
  wrap(index - position + count / 2, count) - count / 2

/**
 * One endless position drives everything. Dragging moves it, buttons and tabs
 * give it a target, and a critically damped spring carries it there. `draw`
 * writes styles directly, so moving never re-renders React.
 */
export function useCarousel({
  count,
  stageRef,
  reelRef,
  draw,
}: {
  count: number
  stageRef: RefObject<HTMLElement | null>
  /** A second surface that drags the same position. Its pieces say how wide they are. */
  reelRef: RefObject<HTMLElement | null>
  draw: (position: number) => void
}) {
  const [active, setActive] = useState(0)
  const motion = useRef({ position: 0, velocity: 0, target: 0, frame: 0, last: 0 })
  const drawRef = useRef(draw)

  useEffect(() => {
    drawRef.current = draw
  }, [draw])

  const moveTo = useCallback(
    (target: number) => {
      const state = motion.current
      state.target = target
      setActive(wrap(target, count))

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        state.position = target
        state.velocity = 0
        drawRef.current(target)
        return
      }

      const step = (now: number) => {
        const dt = Math.min((now - state.last) / 1000, 1 / 30)
        state.last = now
        const pull = STIFFNESS * (state.target - state.position) - DAMPING * state.velocity
        state.velocity += pull * dt
        state.position += state.velocity * dt
        const done = Math.abs(state.target - state.position) < 0.0005 && Math.abs(state.velocity) < 0.005
        if (done) {
          state.position = state.target
          state.velocity = 0
        }
        state.frame = done ? 0 : requestAnimationFrame(step)
        drawRef.current(state.position)
      }

      if (!state.frame) {
        state.last = performance.now()
        state.frame = requestAnimationFrame(step)
      }
    },
    [count],
  )

  const by = useCallback((delta: number) => moveTo(motion.current.target + delta), [moveTo])

  const select = useCallback(
    (index: number) => by(Math.round(distance(index, motion.current.target, count))),
    [by, count],
  )

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const state = motion.current

    /** Drag, flick, and swipe on one surface. `unit` is how many pixels one step is. */
    const attach = (surface: HTMLElement, unit: () => number) => {
      let drag: { id: number; x: number; from: number; moved: boolean; lastX: number; lastT: number } | null = null
      let suppressClick = false
      let wheel = 0
      let wheelIdle = 0
      let wheelSpent = false

      const onPointerDown = (event: PointerEvent) => {
        suppressClick = false
        if (event.button !== 0) return
        if (event.target instanceof Element && event.target.closest("[data-no-drag]")) return
        drag = { id: event.pointerId, x: event.clientX, from: state.position, moved: false, lastX: event.clientX, lastT: event.timeStamp }
      }

      const onPointerMove = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return
        if (!drag.moved) {
          if (Math.abs(event.clientX - drag.x) < DRAG_AT) return
          drag.moved = true
          drag.x = event.clientX
          drag.from = state.position
          cancelAnimationFrame(state.frame)
          state.frame = 0
          surface.setPointerCapture(event.pointerId)
          stage.dataset.dragging = ""
        }
        const width = unit()
        const dt = Math.max((event.timeStamp - drag.lastT) / 1000, 0.004)
        state.velocity = 0.7 * (-(event.clientX - drag.lastX) / width / dt) + 0.3 * state.velocity
        state.position = drag.from - (event.clientX - drag.x) / width
        drag.lastX = event.clientX
        drag.lastT = event.timeStamp
        drawRef.current(state.position)
      }

      const onPointerEnd = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return
        const { moved, from, lastT } = drag
        drag = null
        delete stage.dataset.dragging
        if (!moved) return
        suppressClick = true
        // A pause before letting go means the flick is over.
        if (event.timeStamp - lastT > 80) state.velocity = 0
        const start = Math.round(from)
        const pull = state.position + state.velocity * FLICK - start
        moveTo(start + (Math.abs(pull) > COMMIT ? Math.sign(pull) : 0))
      }

      // Beside the window, a click brings that neighbor in.
      const onClick = (event: MouseEvent) => {
        if (suppressClick) {
          suppressClick = false
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (surface !== stage) return
        const box = stage.getBoundingClientRect()
        const offset = event.clientX - (box.left + box.width / 2)
        if (Math.abs(offset) > unit() / 2) {
          event.preventDefault()
          by(Math.sign(offset))
        }
      }

      // One step per sideways swipe, however long its momentum runs.
      const onWheel = (event: WheelEvent) => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
        event.preventDefault()
        window.clearTimeout(wheelIdle)
        wheelIdle = window.setTimeout(() => {
          wheel = 0
          wheelSpent = false
        }, 140)
        if (wheelSpent) return
        wheel += event.deltaX
        if (Math.abs(wheel) > 40) {
          wheelSpent = true
          by(Math.sign(wheel))
        }
      }

      surface.addEventListener("pointerdown", onPointerDown)
      surface.addEventListener("pointermove", onPointerMove)
      surface.addEventListener("pointerup", onPointerEnd)
      surface.addEventListener("pointercancel", onPointerEnd)
      surface.addEventListener("click", onClick, true)
      surface.addEventListener("wheel", onWheel, { passive: false })
      return () => {
        window.clearTimeout(wheelIdle)
        surface.removeEventListener("pointerdown", onPointerDown)
        surface.removeEventListener("pointermove", onPointerMove)
        surface.removeEventListener("pointerup", onPointerEnd)
        surface.removeEventListener("pointercancel", onPointerEnd)
        surface.removeEventListener("click", onClick, true)
        surface.removeEventListener("wheel", onWheel)
      }
    }

    const reel = reelRef.current
    const detach = [
      attach(stage, () => stage.querySelector<HTMLElement>("[data-slide]")?.offsetWidth || stage.clientWidth),
      ...(reel ? [attach(reel, () => Number(reel.dataset.unit) || reel.clientWidth)] : []),
    ]
    return () => {
      cancelAnimationFrame(state.frame)
      state.frame = 0
      detach.forEach((off) => off())
    }
  }, [by, moveTo, reelRef, stageRef])

  const redraw = useCallback(() => drawRef.current(motion.current.position), [])

  return { active, by, redraw, select }
}
