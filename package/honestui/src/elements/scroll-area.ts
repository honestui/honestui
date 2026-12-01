import { HuiElement, createPart, defaultAttr, define, isRtl, setAttr, setFlag } from "./core"

type Axis = "x" | "y"
type Orientation = "horizontal" | "vertical" | "both"

/** A thumb never gets shorter than this, as in Base UI. */
const MIN_THUMB_SIZE = 16
/** How long the scrollbar stays visible after the last scroll. */
const SCROLL_TIMEOUT = 500
/** Within this distance of an edge, the scroll position counts as being on it. */
const EDGE_TOLERANCE = 1

const ORIENTATION: Record<Axis, "horizontal" | "vertical"> = { x: "horizontal", y: "vertical" }

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** The distance from the start edge, snapped to an edge it is within a pixel of. */
function normalizeOffset(value: number, max: number) {
  if (max <= 0) return 0
  const start = clamp(value, 0, max)
  const end = max - start
  if (start <= EDGE_TOLERANCE && end <= EDGE_TOLERANCE) return start <= end ? 0 : max
  if (start <= EDGE_TOLERANCE) return 0
  if (end <= EDGE_TOLERANCE) return max
  return start
}

/** The padding or margin of an element along one axis, both sides together. */
function spacing(element: Element | null, property: "padding" | "margin", axis: Axis) {
  if (!element) return 0
  const style = getComputedStyle(element)
  const read = (name: string) => parseFloat(style.getPropertyValue(name)) || 0
  // Safari misreports the inline end margin in RTL, so the start is doubled.
  if (axis === "x" && property === "margin") return read("margin-inline-start") * 2
  const side = axis === "x" ? "inline" : "block"
  return read(`${property}-${side}-start`) + read(`${property}-${side}-end`)
}

/**
 * `<hui-scroll-area>`: a box that scrolls natively and draws its own
 * scrollbars over the content.
 *
 * ```html
 * <hui-scroll-area style="height: 200px">
 *   <p>Release notes for every version since the first public build.</p>
 * </hui-scroll-area>
 * ```
 *
 * The element wraps its content in a `hui-scroll-area-viewport` and adds the
 * scrollbars, thumbs, and corner. Write those parts yourself to put classes or
 * attributes on them, and the element uses them as they are.
 *
 * Attributes: `orientation` (`vertical`, `horizontal`, or `both`),
 * `overflow-edge-threshold` (pixels the content must be scrolled past an edge
 * before `data-overflow-*` is set). The element fires no events of its own:
 * listen for `scroll` on the viewport.
 */
export class HuiScrollArea extends HuiElement {
  static observedAttributes = ["orientation", "overflow-edge-threshold"]

  #resize: ResizeObserver | null = null
  #built = new WeakSet<Element>()
  #hovering = false
  #scrolling: Record<Axis, boolean> = { x: false, y: false }
  #timers: Record<Axis, number> = { x: 0, y: 0 }
  #position = { x: 0, y: 0 }
  // A scroll counts as the user's only after a wheel, touch, pointer, or key
  // event on the viewport, so a script that scrolls does not flash the bars.
  #userScroll = false
  #userScrollTimer = 0
  #drag: { axis: Axis; pointer: number; start: number; scroll: number } | null = null

  get orientation(): Orientation {
    const value = this.getAttribute("orientation")
    return value === "horizontal" || value === "both" ? value : "vertical"
  }

  set orientation(next: Orientation) {
    setAttr(this, "orientation", next)
  }

  /** The element that scrolls. */
  get viewport(): HTMLElement | null {
    return this.find("scroll-area-viewport")
  }

  protected setup() {
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "touch") this.#setHovering(event.target instanceof Node && this.contains(event.target))
    }
    this.listen(this, "pointerenter", hover)
    this.listen(this, "pointerleave", () => this.#setHovering(false))
    this.listen(this, "pointermove", (event) => {
      hover(event)
      if (this.#drag) this.#dragMove(event)
      else this.#markUser(event)
    })
    this.listen(this, "wheel", (event) => this.#wheel(event), { passive: false })
    this.listen(this, "touchmove", (event) => this.#markUser(event), { passive: true })
    this.listen(this, "keydown", (event) => this.#markUser(event))
    // `scroll` does not bubble, so it is caught on the way down.
    this.listen(this, "scroll", (event) => this.#scrolled(event), { capture: true, passive: true })
    this.listen(this, "pointerdown", (event) => this.#press(event))
    this.listen(this, "pointerup", (event) => this.#release(event))
    this.listen(this, "pointercancel", (event) => this.#release(event))
    if (typeof ResizeObserver === "function") this.#resize = new ResizeObserver(() => this.#measure())
  }

  protected teardown() {
    this.#resize?.disconnect()
    this.#resize = null
    clearTimeout(this.#timers.x)
    clearTimeout(this.#timers.y)
    clearTimeout(this.#userScrollTimer)
    this.#drag = null
  }

  #bar(axis: Axis): HTMLElement | null {
    return (
      this.findAll("scroll-area-scrollbar").find((bar) => (bar.dataset.orientation ?? "vertical") === ORIENTATION[axis]) ?? null
    )
  }

  #thumb(bar: HTMLElement | null): HTMLElement | null {
    return bar?.querySelector<HTMLElement>(":scope > .hui-scroll-area-thumb") ?? null
  }

  #threshold(): number {
    const value = Number(this.getAttribute("overflow-edge-threshold"))
    return Number.isFinite(value) ? Math.max(0, value) : 0
  }

  /** Create the viewport, scrollbars, thumbs, and corner the markup leaves out. */
  #structure(): HTMLElement {
    const isChrome = (node: Node) =>
      node instanceof Element &&
      (node.classList.contains("hui-scroll-area-scrollbar") || node.classList.contains("hui-scroll-area-corner"))
    let viewport = this.viewport
    if (!viewport) {
      viewport = createPart("div", "scroll-area-viewport")
      this.#built.add(viewport)
      this.prepend(viewport)
    }
    // With a viewport the element made, everything else the page puts inside
    // the element is content, now and when more is added later.
    if (this.#built.has(viewport)) {
      const stray = [...this.childNodes].filter((node) => node !== viewport && !isChrome(node))
      if (stray.length) viewport.append(...stray)
    }

    const orientation = this.orientation
    const wanted: Record<Axis, boolean> = { y: orientation !== "horizontal", x: orientation !== "vertical" }
    for (const axis of ["y", "x"] as const) {
      let bar = this.#bar(axis)
      if (bar && this.#built.has(bar) && !wanted[axis]) {
        bar.remove()
        continue
      }
      if (!bar && wanted[axis]) {
        bar = createPart("div", "scroll-area-scrollbar")
        bar.dataset.orientation = ORIENTATION[axis]
        this.#built.add(bar)
        const corner = this.find("scroll-area-corner")
        if (corner) corner.before(bar)
        else this.append(bar)
      }
      if (!bar) continue
      defaultAttr(bar, "data-orientation", ORIENTATION[axis])
      let thumb = this.#thumb(bar)
      if (!thumb) {
        thumb = createPart("div", "scroll-area-thumb")
        bar.append(thumb)
      }
      setAttr(thumb, "data-orientation", ORIENTATION[axis])
      // The same inline styles Base UI writes: the bar hugs its edge and stops
      // short of the corner, and the thumb takes its length from a variable.
      const style = bar.style
      style.position = "absolute"
      style.touchAction = "none"
      style.userSelect = "none"
      style.setProperty("-webkit-user-select", "none")
      if (axis === "y") {
        style.top = "0px"
        style.bottom = "var(--scroll-area-corner-height)"
        style.insetInlineEnd = "0px"
        thumb.style.height = "var(--scroll-area-thumb-height)"
      } else {
        style.insetInlineStart = "0px"
        style.insetInlineEnd = "var(--scroll-area-corner-width)"
        style.bottom = "0px"
        thumb.style.width = "var(--scroll-area-thumb-width)"
      }
    }

    let corner = this.find("scroll-area-corner")
    if (!corner) {
      corner = createPart("div", "scroll-area-corner")
      this.append(corner)
    }
    corner.style.position = "absolute"
    corner.style.bottom = "0px"
    corner.style.insetInlineEnd = "0px"
    return viewport
  }

  protected sync() {
    const viewport = this.#structure()
    defaultAttr(this, "role", "presentation")
    if (!this.style.position) this.style.position = "relative"
    defaultAttr(viewport, "role", "presentation")
    viewport.style.overflow = "scroll"

    if (this.#resize) {
      this.#resize.disconnect()
      this.#resize.observe(viewport)
      // The viewport's own box does not change when its content grows.
      for (const child of viewport.children) this.#resize.observe(child)
    }
    this.#measure()
  }

  /**
   * Read the scroll position and sizes, then write the thumb sizes and
   * positions, the overflow attributes, and the `--scroll-area-*` variables.
   */
  #measure() {
    const viewport = this.viewport
    if (!viewport) return
    const barY = this.#bar("y")
    const barX = this.#bar("x")
    const thumbY = this.#thumb(barY)
    const thumbX = this.#thumb(barX)
    const corner = this.find("scroll-area-corner")

    const { scrollHeight, scrollWidth, clientHeight, clientWidth, scrollTop, scrollLeft } = viewport
    // Not laid out yet, as when the element sits in a closed dialog.
    if (scrollHeight === 0 || scrollWidth === 0) return
    const rtl = isRtl(viewport)
    const hiddenY = clientHeight >= scrollHeight
    const hiddenX = clientWidth >= scrollWidth
    const maxTop = Math.max(0, scrollHeight - clientHeight)
    const maxLeft = Math.max(0, scrollWidth - clientWidth)

    // A scrollbar shows only while its axis overflows. The corner fills the
    // square where the two bars would meet.
    if (barY) barY.hidden = hiddenY
    if (barX) barX.hidden = hiddenX
    const cornerWidth = !hiddenX && !hiddenY ? (barY?.offsetWidth ?? 0) : 0
    const cornerHeight = !hiddenX && !hiddenY ? (barX?.offsetHeight ?? 0) : 0
    this.style.setProperty("--scroll-area-corner-width", `${cornerWidth}px`)
    this.style.setProperty("--scroll-area-corner-height", `${cornerHeight}px`)
    if (corner) {
      corner.hidden = hiddenX || hiddenY
      corner.style.width = `${cornerWidth}px`
      corner.style.height = `${cornerHeight}px`
    }

    const fromStartX = hiddenX ? 0 : normalizeOffset(rtl ? -scrollLeft : scrollLeft, maxLeft)
    const fromEndX = hiddenX ? 0 : maxLeft - fromStartX
    const fromStartY = hiddenY ? 0 : normalizeOffset(scrollTop, maxTop)
    const fromEndY = hiddenY ? 0 : maxTop - fromStartY

    if (barY && thumbY && !hiddenY) {
      const offset = spacing(barY, "padding", "y") + spacing(thumbY, "margin", "y")
      const track = Math.min(barY.offsetHeight, clientHeight - offset)
      const size = Math.max(MIN_THUMB_SIZE, track * (clientHeight / scrollHeight))
      barY.style.setProperty("--scroll-area-thumb-height", `${size}px`)
      const travel = barY.offsetHeight - size - offset
      const ratio = maxTop === 0 ? 0 : scrollTop / maxTop
      // Safari reports the rubber-band overscroll, so the thumb is held in the track.
      thumbY.style.transform = `translate3d(0,${clamp(ratio * travel, 0, Math.max(0, travel))}px,0)`
    }
    if (barX && thumbX && !hiddenX) {
      const offset = spacing(barX, "padding", "x") + spacing(thumbX, "margin", "x")
      const track = Math.min(barX.offsetWidth, clientWidth - offset)
      const size = Math.max(MIN_THUMB_SIZE, track * (clientWidth / scrollWidth))
      barX.style.setProperty("--scroll-area-thumb-width", `${size}px`)
      const travel = Math.max(0, barX.offsetWidth - size - offset)
      const ratio = maxLeft === 0 ? 0 : scrollLeft / maxLeft
      // In RTL the scroll position runs from 0 down to a negative number.
      const shift = rtl ? clamp(ratio * travel, -travel, 0) : clamp(ratio * travel, 0, travel)
      thumbX.style.transform = `translate3d(${shift}px,0,0)`
    }

    viewport.style.setProperty("--scroll-area-overflow-x-start", `${fromStartX}px`)
    viewport.style.setProperty("--scroll-area-overflow-x-end", `${fromEndX}px`)
    viewport.style.setProperty("--scroll-area-overflow-y-start", `${fromStartY}px`)
    viewport.style.setProperty("--scroll-area-overflow-y-end", `${fromEndY}px`)
    // A viewport with nothing to scroll stays out of the Tab order.
    setAttr(viewport, "tabindex", hiddenX && hiddenY ? "-1" : "0")

    const threshold = this.#threshold()
    const state: [string, boolean][] = [
      ["data-has-overflow-x", !hiddenX],
      ["data-has-overflow-y", !hiddenY],
      ["data-overflow-x-start", !hiddenX && fromStartX > threshold],
      ["data-overflow-x-end", !hiddenX && fromEndX > threshold],
      ["data-overflow-y-start", !hiddenY && fromStartY > threshold],
      ["data-overflow-y-end", !hiddenY && fromEndY > threshold],
    ]
    for (const element of [this, viewport, barY, barX]) {
      for (const [name, on] of state) setFlag(element, name, on)
    }
    this.#paint()
  }

  /** Write the hover and scrolling state, which change without a new measure. */
  #paint() {
    const any = this.#scrolling.x || this.#scrolling.y
    setFlag(this, "data-scrolling", any)
    setFlag(this.viewport, "data-scrolling", any)
    for (const axis of ["x", "y"] as const) {
      const bar = this.#bar(axis)
      setFlag(bar, "data-hovering", this.#hovering)
      setFlag(bar, "data-scrolling", this.#scrolling[axis])
      setFlag(this.#thumb(bar), "data-scrolling", this.#scrolling[axis])
    }
  }

  #setHovering(on: boolean) {
    if (on === this.#hovering) return
    this.#hovering = on
    this.#paint()
  }

  /** Show a scrollbar as scrolling, and let it fade a moment after the last move. */
  #setScrolling(axis: Axis, on: boolean) {
    clearTimeout(this.#timers[axis])
    if (on) this.#timers[axis] = window.setTimeout(() => this.#setScrolling(axis, false), SCROLL_TIMEOUT)
    if (this.#scrolling[axis] === on) return
    this.#scrolling[axis] = on
    this.#paint()
  }

  #markUser(event: Event) {
    const viewport = this.viewport
    if (viewport && event.target instanceof Node && viewport.contains(event.target)) this.#userScroll = true
  }

  /** Mark the axes that moved since the last call as scrolling. */
  #moved(viewport: HTMLElement) {
    const next = { x: viewport.scrollLeft, y: viewport.scrollTop }
    if (next.y !== this.#position.y) this.#setScrolling("y", true)
    if (next.x !== this.#position.x) this.#setScrolling("x", true)
    this.#position = next
  }

  #scrolled(event: Event) {
    const viewport = this.viewport
    if (!viewport || event.target !== viewport) return
    this.#measure()
    if (this.#userScroll) this.#moved(viewport)
    else this.#position = { x: viewport.scrollLeft, y: viewport.scrollTop }
    // Momentum scrolling sends no more input events, so the scroll stays the
    // user's until it has been still for a moment.
    clearTimeout(this.#userScrollTimer)
    this.#userScrollTimer = window.setTimeout(() => {
      this.#userScroll = false
    }, 100)
  }

  /** A wheel over a scrollbar scrolls the viewport along that bar. */
  #wheel(event: WheelEvent) {
    this.#markUser(event)
    const bar = this.closestPart(event.target, "scroll-area-scrollbar")
    const viewport = this.viewport
    if (!bar || !viewport || event.ctrlKey) return
    const horizontal = bar.dataset.orientation === "horizontal"
    const delta = horizontal ? event.deltaX : event.deltaY
    if (delta === 0) return
    const max = horizontal ? viewport.scrollWidth - viewport.clientWidth : viewport.scrollHeight - viewport.clientHeight
    const rtl = horizontal && isRtl(viewport)
    const low = rtl ? -max : 0
    const high = rtl ? 0 : max
    const current = horizontal ? viewport.scrollLeft : viewport.scrollTop
    // At an edge the wheel goes on to scroll the page.
    if ((current <= low && delta < 0) || (current >= high && delta > 0)) return
    event.preventDefault()
    const next = clamp(current + delta, low, high)
    if (horizontal) viewport.scrollLeft = next
    else viewport.scrollTop = next
    this.#moved(viewport)
  }

  /** A press on the track jumps there; a press on the thumb starts a drag. */
  #press(event: PointerEvent) {
    const bar = this.closestPart(event.target, "scroll-area-scrollbar")
    const viewport = this.viewport
    if (!bar || !viewport || event.button !== 0) return
    const axis: Axis = bar.dataset.orientation === "horizontal" ? "x" : "y"
    const thumb = this.#thumb(bar)
    if (!thumb) return
    if (!(event.target instanceof Node && thumb.contains(event.target))) {
      const rect = bar.getBoundingClientRect()
      const offset = spacing(bar, "padding", axis)
      const margin = spacing(thumb, "margin", axis)
      if (axis === "y") {
        const travel = bar.offsetHeight - thumb.offsetHeight - offset - margin
        const ratio = (event.clientY - rect.top - thumb.offsetHeight / 2 - offset + margin / 2) / travel
        viewport.scrollTop = ratio * (viewport.scrollHeight - viewport.clientHeight)
      } else {
        const travel = bar.offsetWidth - thumb.offsetWidth - offset - margin
        const ratio = (event.clientX - rect.left - thumb.offsetWidth / 2 - offset + margin / 2) / travel
        const range = viewport.scrollWidth - viewport.clientWidth
        viewport.scrollLeft = isRtl(viewport) ? -(1 - ratio) * range : ratio * range
      }
      this.#moved(viewport)
    }
    this.#drag = {
      axis,
      pointer: event.pointerId,
      start: axis === "y" ? event.clientY : event.clientX,
      scroll: axis === "y" ? viewport.scrollTop : viewport.scrollLeft,
    }
    thumb.setPointerCapture(event.pointerId)
  }

  #dragMove(event: PointerEvent) {
    const drag = this.#drag
    const viewport = this.viewport
    if (!drag || !viewport || event.pointerId !== drag.pointer) return
    const bar = this.#bar(drag.axis)
    const thumb = this.#thumb(bar)
    if (!bar || !thumb) return
    const offset = spacing(bar, "padding", drag.axis) + spacing(thumb, "margin", drag.axis)
    if (drag.axis === "y") {
      const travel = bar.offsetHeight - thumb.offsetHeight - offset
      const ratio = (event.clientY - drag.start) / travel
      viewport.scrollTop = drag.scroll + ratio * (viewport.scrollHeight - viewport.clientHeight)
    } else {
      const travel = bar.offsetWidth - thumb.offsetWidth - offset
      const ratio = (event.clientX - drag.start) / travel
      viewport.scrollLeft = drag.scroll + ratio * (viewport.scrollWidth - viewport.clientWidth)
    }
    event.preventDefault()
    this.#setScrolling(drag.axis, true)
  }

  #release(event: PointerEvent) {
    const drag = this.#drag
    if (!drag || event.pointerId !== drag.pointer) return
    this.#drag = null
    const thumb = this.#thumb(this.#bar(drag.axis))
    // A cancelled pointer has already given up its capture.
    if (thumb?.hasPointerCapture(event.pointerId)) thumb.releasePointerCapture(event.pointerId)
    this.#setScrolling(drag.axis, false)
  }
}

define("hui-scroll-area", HuiScrollArea)

declare global {
  interface HTMLElementTagNameMap {
    "hui-scroll-area": HuiScrollArea
  }
}
