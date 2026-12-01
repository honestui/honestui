/**
 * Places a popup next to its anchor, as Base UI's Positioner does in the React
 * components, and writes the same attributes and variables the stylesheet
 * reads: `data-side`, `data-align`, `--anchor-width`, `--available-height`,
 * `--transform-origin`, and so on.
 */
import { hideFromTopLayer, setAttr, setFlag, showInTopLayer } from "./core"

export type Side = "top" | "bottom" | "left" | "right"
export type Align = "start" | "center" | "end"

export interface PositionOptions {
  side?: Side
  align?: Align
  /** Gap between the anchor and the popup, in pixels. */
  sideOffset?: number
  /** Shift along the anchor's edge, in pixels. */
  alignOffset?: number
  /** Natural height before the popup viewport is clipped to fit. */
  contentHeight?: number
  /** Space kept between the popup and the viewport edge. */
  padding?: number
  /** Elements that also get `data-side` and `data-align`, such as the popup and its arrow. */
  reflect?: (Element | null | undefined)[]
  /** An arrow to center on the anchor. */
  arrow?: HTMLElement | null
  /** A point to anchor to instead of an element, for a context menu. */
  point?: { x: number; y: number } | null
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" }

export function readPlacement(
  element: Element,
  defaults: { side: Side; align: Align; sideOffset: number; alignOffset?: number }
) {
  const side = element.getAttribute("side") as Side | null
  const align = element.getAttribute("align") as Align | null
  const number = (name: string, fallback: number) => {
    const value = Number(element.getAttribute(name))
    return element.hasAttribute(name) && Number.isFinite(value) ? value : fallback
  }
  return {
    side: side && side in OPPOSITE ? side : defaults.side,
    align: align === "start" || align === "center" || align === "end" ? align : defaults.align,
    sideOffset: number("side-offset", defaults.sideOffset),
    alignOffset: number("align-offset", defaults.alignOffset ?? 0),
  }
}

/** Compute and apply the position once. */
export function place(anchor: Element | null, positioner: HTMLElement, options: PositionOptions = {}) {
  const { sideOffset = 0, alignOffset = 0, padding = 5, reflect = [], arrow, point } = options
  let side = options.side ?? "bottom"
  let align = options.align ?? "center"
  const rtl = getComputedStyle(positioner).direction === "rtl"
  const rect = point
    ? new DOMRect(point.x, point.y, 0, 0)
    : (anchor?.getBoundingClientRect() ?? new DOMRect(0, 0, 0, 0))
  const viewport = { width: document.documentElement.clientWidth, height: window.innerHeight }

  // Size variables first: the popup may size itself from them.
  positioner.style.setProperty("--anchor-width", `${rect.width}px`)
  positioner.style.setProperty("--anchor-height", `${rect.height}px`)

  const space: Record<Side, number> = {
    top: rect.top - padding - sideOffset,
    bottom: viewport.height - rect.bottom - padding - sideOffset,
    left: rect.left - padding - sideOffset,
    right: viewport.width - rect.right - padding - sideOffset,
  }
  const size = { width: positioner.offsetWidth, height: positioner.offsetHeight }
  const needed = side === "top" || side === "bottom" ? Math.max(size.height, options.contentHeight ?? 0) : size.width
  // Flip when the popup does not fit and the other side has more room.
  if (needed > space[side] && space[OPPOSITE[side]] > space[side]) side = OPPOSITE[side]

  const vertical = side === "top" || side === "bottom"
  positioner.style.setProperty("--available-height", `${Math.max(0, vertical ? space[side] : viewport.height - padding * 2)}px`)
  positioner.style.setProperty("--available-width", `${Math.max(0, vertical ? viewport.width - padding * 2 : space[side])}px`)

  // Measure again: the available size may have just limited the popup.
  const width = positioner.offsetWidth
  const height = positioner.offsetHeight
  const crossStart = vertical ? rect.left : rect.top
  const crossEnd = vertical ? rect.right : rect.bottom
  const crossSize = vertical ? width : height
  const crossLimit = vertical ? viewport.width : viewport.height
  const crossPosition = (alignment: Align) => {
    if (alignment === "center") return (crossStart + crossEnd - crossSize) / 2 + alignOffset
    const fromStart = (alignment === "start") !== (vertical && rtl)
    return fromStart ? crossStart + alignOffset : crossEnd - crossSize - alignOffset
  }
  let cross = crossPosition(align)
  if (!point && align !== "center") {
    // Try the other edge before shifting an anchored popup away from its trigger.
    const overflow = (value: number) => Math.max(0, padding - value) + Math.max(0, value + crossSize + padding - crossLimit)
    const alternate = align === "start" ? "end" : "start"
    const flipped = crossPosition(alternate)
    if (overflow(flipped) < overflow(cross)) {
      align = alternate
      cross = flipped
    }
  }

  let x: number
  let y: number
  if (vertical) {
    y = side === "bottom" ? rect.bottom + sideOffset : rect.top - sideOffset - height
    x = cross
  } else {
    x = side === "right" ? rect.right + sideOffset : rect.left - sideOffset - width
    y = cross
  }

  // Slide along the edge to stay on screen.
  const unshiftedX = x
  const unshiftedY = y
  if (vertical) x = Math.min(Math.max(x, padding), Math.max(padding, viewport.width - width - padding))
  else y = Math.min(Math.max(y, padding), Math.max(padding, viewport.height - height - padding))

  positioner.style.position = "fixed"
  positioner.style.left = "0"
  positioner.style.top = "0"
  positioner.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`

  // The point on the popup that faces the anchor: scale transitions grow from it.
  const originX = vertical ? rect.left + rect.width / 2 - x : side === "right" ? -sideOffset : width + sideOffset
  const originY = vertical ? (side === "bottom" ? -sideOffset : height + sideOffset) : rect.top + rect.height / 2 - y
  positioner.style.setProperty("--transform-origin", `${Math.round(originX)}px ${Math.round(originY)}px`)

  const hidden = !point && (rect.bottom < 0 || rect.top > viewport.height || rect.right < 0 || rect.left > viewport.width)
  for (const element of [positioner, ...reflect]) {
    if (!element) continue
    setAttr(element, "data-side", side)
    setAttr(element, "data-align", align)
  }
  setFlag(positioner, "data-anchor-hidden", hidden)

  if (arrow) {
    const arrowSize = vertical ? arrow.offsetWidth : arrow.offsetHeight
    const center = vertical ? rect.left + rect.width / 2 - x : rect.top + rect.height / 2 - y
    const limit = (vertical ? width : height) - arrowSize - 4
    const offset = Math.min(Math.max(center - arrowSize / 2, 4), Math.max(4, limit))
    arrow.style.position = "absolute"
    arrow.style.left = vertical ? `${offset}px` : ""
    arrow.style.top = vertical ? "" : `${offset}px`
    setFlag(arrow, "data-uncentered", x !== unshiftedX || y !== unshiftedY)
  }
  return { side, align }
}

/**
 * Show the positioner in the top layer and keep it placed while the page
 * scrolls or resizes. Returns a function that stops and hides it.
 */
export function track(
  anchor: Element | null,
  positioner: HTMLElement,
  getOptions: () => PositionOptions
): { update: () => void; setAnchor: (anchor: Element | null) => void; stop: () => void } {
  showInTopLayer(positioner)
  let frame = 0
  const update = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => place(anchor, positioner, getOptions()))
  }
  place(anchor, positioner, getOptions())
  const controller = new AbortController()
  const { signal } = controller
  window.addEventListener("scroll", update, { capture: true, passive: true, signal })
  window.addEventListener("resize", update, { passive: true, signal })
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(update) : null
  if (anchor) observer?.observe(anchor)
  observer?.observe(positioner)
  return {
    update,
    setAnchor(next) {
      if (next !== anchor) {
        if (anchor) observer?.unobserve(anchor)
        anchor = next
        if (anchor) observer?.observe(anchor)
      }
      update()
    },
    stop() {
      cancelAnimationFrame(frame)
      controller.abort()
      observer?.disconnect()
      hideFromTopLayer(positioner)
    },
  }
}
