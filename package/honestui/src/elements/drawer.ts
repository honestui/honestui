import { createPart, define, setAttr, setFlag } from "./core"
import { HuiModalElement } from "./dialog"
import { readSide } from "./sheet"

type SnapPoint = number | string
type MeasuredSnapPoint = { value: SnapPoint; offset: number }

function snapHeight(point: SnapPoint, height: number, fontSize: number) {
  if (typeof point === "number") return point <= 1 ? height * Math.max(0, point) : point
  const value = point.trim().match(/^(-?(?:\d+(?:\.\d*)?|\.\d+))(px|rem)$/)
  return value ? Number(value[1]) * (value[2] === "rem" ? fontSize : 1) : NaN
}

/** Edge panel with a swipe handle for top and bottom drawers. */
export class HuiDrawer extends HuiModalElement {
  static observedAttributes = [...HuiModalElement.observedAttributes, "side", "snap-points", "snap-point"]
  protected readonly family = "drawer"
  protected readonly hasScrollViewport = false
  #drag: { id: number; start: number; position: number; last: number; time: number; velocity: number } | null = null
  #observedPopup: HTMLElement | null = null
  #observer: ResizeObserver | null = null
  #snapFrame = 0
  #measuredPoints: MeasuredSnapPoint[] = []
  #activeOffset = 0

  get side() { return readSide(this.getAttribute("side"), "bottom") }
  set side(value) { setAttr(this, "side", value) }
  get #vertical() { return this.side === "top" || this.side === "bottom" }
  protected get defaultDismissButton() { return !this.#vertical }

  #snapPoints(): SnapPoint[] {
    const raw = this.getAttribute("snap-points")
    if (!this.#vertical || !raw) return []
    try {
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter((point): point is SnapPoint =>
        typeof point === "string" || typeof point === "number" && Number.isFinite(point)) : []
    } catch {
      return []
    }
  }

  protected setup() {
    super.setup()
    if (typeof ResizeObserver === "function") this.#observer = new ResizeObserver(() => {
      if (!this.#snapFrame) this.#snapFrame = requestAnimationFrame(() => {
        this.#snapFrame = 0
        if (this.#observedPopup && this.open) this.#measureSnap(this.#observedPopup, this.#snapPoints())
      })
    })
    this.listen(this, "pointerdown", (event) => {
      const handle = this.closestPart(event.target, "drawer-handle")
      if (!handle || !event.isPrimary || event.button !== 0 || this.#drag) return
      const start = this.#vertical ? event.clientY : event.clientX
      handle.setPointerCapture(event.pointerId)
      this.#drag = { id: event.pointerId, start, position: 0, last: start, time: event.timeStamp, velocity: 0 }
      setFlag(this.find("drawer-popup"), "data-swiping", true)
    })
    this.listen(this, "pointermove", (event) => {
      if (this.#drag?.id !== event.pointerId) return
      const current = this.#vertical ? event.clientY : event.clientX
      const position = current - this.#drag.start
      const direction = this.side === "top" || this.side === "left" ? -1 : 1
      this.#drag.velocity = direction * (current - this.#drag.last) / Math.max(1, event.timeStamp - this.#drag.time)
      this.#drag.last = current
      this.#drag.time = event.timeStamp
      this.#drag.position = this.#measuredPoints.length ? position : direction * Math.max(0, direction * position)
      const effectiveOffset = this.#activeOffset + direction * this.#drag.position
      const movement = this.#measuredPoints.length && effectiveOffset < 0
        ? direction * (-Math.sqrt(-effectiveOffset) - this.#activeOffset) : this.#drag.position
      this.find("drawer-popup")?.style.setProperty(
        this.#vertical ? "--drawer-swipe-movement-y" : "--drawer-swipe-movement-x",
        `${movement}px`
      )
    })
    const finish = (event: PointerEvent) => {
      if (this.#drag?.id !== event.pointerId) return
      const popup = this.find("drawer-popup")
      if (event.type === "pointerup") {
        if (popup && this.#measuredPoints.length) this.#releaseSnap(popup, this.#drag, event.timeStamp)
        else if (Math.abs(this.#drag.position) > 60) this.request(false, "swipe")
      }
      this.#drag = null
      setFlag(popup, "data-swiping", false)
      popup?.style.removeProperty("--drawer-swipe-movement-x")
      popup?.style.removeProperty("--drawer-swipe-movement-y")
    }
    this.listen(this, "pointerup", finish)
    this.listen(this, "pointercancel", finish)
    this.listen(this, "lostpointercapture", finish)
  }

  protected teardown() {
    const popup = this.find("drawer-popup")
    setFlag(popup, "data-swiping", false)
    popup?.style.removeProperty("--drawer-swipe-movement-x")
    popup?.style.removeProperty("--drawer-swipe-movement-y")
    this.#observer?.disconnect()
    this.#observer = null
    this.#observedPopup = null
    cancelAnimationFrame(this.#snapFrame)
    this.#snapFrame = 0
    this.#measuredPoints = []
    this.#activeOffset = 0
    this.#drag = null
    super.teardown()
  }

  #releaseSnap(popup: HTMLElement, drag: { position: number; velocity: number; time: number }, time: number) {
    const direction = this.side === "top" ? -1 : 1
    const delta = direction * drag.position
    const velocity = time - drag.time <= 100 ? drag.velocity : 0
    const absVelocity = Math.abs(velocity)
    const projected = this.#activeOffset + delta + (absVelocity >= 0.5 ? Math.max(-4, Math.min(4, velocity)) * 300 : 0)
    const height = popup.offsetHeight
    const offset = Math.max(0, Math.min(height, projected))
    const point = this.#measuredPoints.reduce((closest, candidate) =>
      Math.abs(candidate.offset - offset) < Math.abs(closest.offset - offset) ? candidate : closest)
    if ((delta > 0 && velocity >= 0.5) || height - offset < Math.abs(point.offset - offset)) {
      this.request(false, "swipe")
      return
    }
    if (point.offset === this.#activeOffset) return
    setAttr(this, "snap-point", point.value)
    this.emit("snap-point-change", { value: point.value })
  }

  #measureSnap(popup: HTMLElement, points: SnapPoint[]) {
    const height = popup.offsetHeight
    if (!height || !points.length) return
    const viewportHeight = popup.parentElement?.offsetHeight ?? this.ownerDocument.documentElement.clientHeight
    const fontSize = Number.parseFloat(getComputedStyle(this.ownerDocument.documentElement).fontSize) || 16
    this.#measuredPoints = points.flatMap(value => {
      const visible = snapHeight(value, viewportHeight, fontSize)
      return Number.isFinite(visible) ? [{ value, offset: height - Math.max(0, Math.min(height, viewportHeight, visible)) }] : []
    })
    const requested = this.getAttribute("snap-point")
    const active = this.#measuredPoints.find(point => String(point.value) === requested) ?? this.#measuredPoints[0]
    this.#activeOffset = active?.offset ?? 0
    const offset = `${this.side === "top" ? -this.#activeOffset : this.#activeOffset}px`
    if (popup.style.getPropertyValue("--drawer-snap-point-offset") !== offset) {
      popup.style.setProperty("--drawer-snap-point-offset", offset)
    }
    setFlag(popup, "data-expanded", active?.value === 1)
  }

  protected sync() {
    super.sync()
    const points = this.#snapPoints()
    const popup = this.find("drawer-popup")
    const observed = this.open && points.length ? popup : null
    if (observed !== this.#observedPopup) {
      this.#observer?.disconnect()
      this.#observedPopup = observed
      if (observed) {
        this.#observer?.observe(observed)
        if (observed.parentElement) this.#observer?.observe(observed.parentElement)
      }
    }
    if (observed) this.#measureSnap(observed, points)
    else if (!points.length) {
      this.#measuredPoints = []
      this.#activeOffset = 0
      popup?.style.removeProperty("--drawer-snap-point-offset")
      setFlag(popup, "data-expanded", false)
    }
  }

  protected structure() {
    // The stylesheet lays out the side from the root.
    setAttr(this, "data-side", this.side)
    const popup = this.find("drawer-popup")
    if (popup) {
      setAttr(popup, "data-side", this.side)
      let content = this.find("drawer-content")
      if (!content) {
        content = createPart("div", "drawer-content")
        content.append(...[...popup.childNodes].filter(node => !(node instanceof Element && node.matches(".hui-drawer-handle,.hui-drawer-dismiss"))))
        popup.append(content)
      }
      if (this.#vertical && !this.find("drawer-handle") && this.getAttribute("handle") !== "false") {
        const handle = createPart("div", "drawer-handle")
        handle.dataset.slot = "drawer-handle"
        handle.setAttribute("aria-hidden", "true")
        if (this.side === "bottom") content.before(handle)
        else content.after(handle)
      }
    }
    const parts = super.structure()
    setAttr(this.find("drawer-viewport"), "data-side", this.side)
    setAttr(this.find("drawer-backdrop"), "data-side", this.side)
    return parts
  }
}

define("hui-drawer", HuiDrawer)

declare global {
  interface HTMLElementTagNameMap {
    "hui-drawer": HuiDrawer
  }
}
