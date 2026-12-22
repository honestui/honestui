import { HuiElement, define, ensureId, isDisabled, isRtl, setAttr, setFlag } from "./core"

function number(value: string | null, fallback: number) {
  const result = Number(value ?? fallback)
  return Number.isFinite(result) ? result : fallback
}

function constraints(panel: HTMLElement) {
  return {
    min: number(panel.getAttribute("min-size"), 0),
    max: number(panel.getAttribute("max-size"), 100),
    collapsed: number(panel.getAttribute("collapsed-size"), 0),
    collapsible: panel.hasAttribute("collapsible") && panel.getAttribute("collapsible") !== "false",
  }
}

function constrain(size: number, { min, max, collapsed, collapsible }: ReturnType<typeof constraints>) {
  if (collapsible && size < min) return size < (min + collapsed) / 2 ? collapsed : min
  return Math.min(max, Math.max(min, size))
}

function minimumInPair(panel: ReturnType<typeof constraints>, neighbor: ReturnType<typeof constraints>, total: number) {
  const remaining = total - neighbor.max
  if (panel.collapsible && remaining <= panel.collapsed) return panel.collapsed
  return Math.max(panel.min, remaining)
}

/** Resizes adjacent panels by pointer or keyboard. Panel sizes are percentages. */
export class HuiResizablePanelGroup extends HuiElement {
  static observedAttributes = ["orientation", "auto-save-id"]
  #sizes = new Map<HTMLElement, number>()
  #hiddenPanels = new WeakSet<HTMLElement>()
  #expanded = new WeakMap<HTMLElement, number>()
  #savedId: string | null = null
  #drag: { handle: HTMLElement; id: number; start: number; size: number; total: number } | null = null
  #restoreDragStyles: (() => void) | null = null

  get #vertical() { return this.getAttribute("orientation") === "vertical" }
  get #panels() { return this.findAll("resizable-panel") }
  get sizes() { return this.#panels.map(panel => this.#sizes.get(panel) ?? 0) }

  /** Collapse a panel, or restore its last expanded size. */
  togglePanel(panel: HTMLElement) {
    const { collapsible } = constraints(panel)
    if (!collapsible || !this.#sizes.has(panel)) return
    this.resizePanel(panel, this.#toggleSize(panel))
  }

  #toggleSize(panel: HTMLElement) {
    const { min, collapsed } = constraints(panel)
    if (!panel.hasAttribute("data-collapsed")) return collapsed
    const size = this.#expanded.get(panel) ?? number(panel.getAttribute("default-size"), min)
    return Math.max(min, size > collapsed ? size : 100 / this.#sizes.size)
  }

  protected setup() {
    this.listen(this, "keydown", event => {
      if (this.#drag) {
        if (event.key === "Escape") {
          event.preventDefault()
          const { handle, size, id } = this.#drag
          this.#resize(handle, size)
          if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id)
          finish(id)
        }
        return
      }
      const handle = this.closestPart(event.target, "resizable-handle")
      if (!handle || event.defaultPrevented || isDisabled(handle)) return
      const pair = this.#pair(handle)
      if (!pair) return
      const direction = this.#vertical ? 1 : isRtl(this) ? -1 : 1
      const [decrease, increase] = this.#vertical ? ["ArrowUp", "ArrowDown"]
        : direction < 0 ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"]
      const { first: current, min, max, total } = this.#limits(pair.before, pair.after)
      const limits = constraints(pair.before)
      const neighbor = constraints(pair.after)
      const adjacent = total - current
      const step = number(handle.getAttribute("keyboard-step"), 1) * (event.shiftKey ? (handle.hasAttribute("keyboard-step") ? 2 : 10) : 1)
      let size: number
      if (event.key === decrease) {
        if (limits.collapsible && current <= limits.min + 0.01) size = limits.collapsed
        else if (neighbor.collapsible && adjacent < neighbor.min) size = total - neighbor.min
        else size = current - step
      } else if (event.key === increase) {
        if (limits.collapsible && current < limits.min) size = limits.min
        else if (neighbor.collapsible && adjacent <= neighbor.min + 0.01) size = total - neighbor.collapsed
        else size = current + step
      } else if (event.key === "Home") size = min
      else if (event.key === "End") size = max
      else if (event.key === "Enter") {
        if (limits.collapsible) size = this.#toggleSize(pair.before)
        else if (neighbor.collapsible) size = total - this.#toggleSize(pair.after)
        else return
      } else return
      event.preventDefault()
      if (this.#resize(handle, size)) this.#commit()
    })
    this.listen(this, "pointerdown", event => {
      const handle = this.closestPart(event.target, "resizable-handle")
      if (!handle || event.defaultPrevented || isDisabled(handle) || event.button !== 0 || !event.isPrimary || this.#drag) return
      const pair = this.#pair(handle)
      if (!pair) return
      const rect = this.getBoundingClientRect()
      this.#drag = {
        handle, id: event.pointerId, start: this.#vertical ? event.clientY : event.clientX,
        size: this.#sizes.get(pair.before) ?? 0, total: this.#vertical ? rect.height : rect.width,
      }
      event.preventDefault()
      handle.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
      handle.setPointerCapture(event.pointerId)
      const { style } = this.ownerDocument.body
      const { cursor, userSelect } = style
      this.#restoreDragStyles = () => Object.assign(style, { cursor, userSelect })
      style.cursor = this.#vertical ? "row-resize" : "col-resize"
      style.userSelect = "none"
      setFlag(handle, "data-dragging", true)
    })
    this.listen(this, "pointermove", event => {
      const drag = this.#drag
      if (!drag || drag.id !== event.pointerId || !drag.total) return
      const direction = this.#vertical ? 1 : isRtl(this) ? -1 : 1
      const next = this.#vertical ? event.clientY : event.clientX
      if (this.#resize(drag.handle, drag.size + direction * (next - drag.start) * 100 / drag.total)) this.emit("input", { sizes: this.sizes })
    })
    // A double click puts the two panels back in their starting proportion.
    this.listen(this, "dblclick", event => {
      const handle = this.closestPart(event.target, "resizable-handle")
      const pair = handle && !isDisabled(handle) ? this.#pair(handle) : null
      if (!handle || !pair) return
      const total = (this.#sizes.get(pair.before) ?? 0) + (this.#sizes.get(pair.after) ?? 0)
      const before = number(pair.before.getAttribute("default-size"), NaN)
      const after = number(pair.after.getAttribute("default-size"), NaN)
      const start = before + after > 0 ? total * before / (before + after)
        : Number.isFinite(before) ? before : total - (Number.isFinite(after) ? after : total / 2)
      if (this.#resize(handle, start)) this.#commit()
    })
    const finish = (id: number) => {
      if (this.#drag?.id !== id) return
      setFlag(this.#drag.handle, "data-dragging", false)
      this.#drag = null
      this.#restoreDragStyles?.()
      this.#restoreDragStyles = null
      this.#commit()
    }
    this.listen(this, "pointerup", event => finish(event.pointerId))
    this.listen(this, "pointercancel", event => finish(event.pointerId))
    this.listen(this, "lostpointercapture", event => finish(event.pointerId))
  }

  protected teardown() {
    for (const panel of this.#sizes.keys()) {
      if (this.#hiddenPanels.delete(panel)) panel.inert = false
    }
    setFlag(this.#drag?.handle, "data-dragging", false)
    this.#drag = null
    this.#restoreDragStyles?.()
    this.#restoreDragStyles = null
  }

  #commit() {
    if (this.#savedId) {
      try {
        this.ownerDocument.defaultView?.localStorage.setItem("hui-resizable:" + this.#savedId,
          JSON.stringify(this.sizes.map(size => Math.round(size * 1000) / 1000)))
      } catch {
        // Resizing still works when storage is unavailable.
      }
    }
    this.emit("change", { sizes: this.sizes })
  }

  /** Set a panel's share of the group, respecting both neighbors' limits. */
  resizePanel(panel: HTMLElement, size: number) {
    if (!this.#sizes.has(panel) || !Number.isFinite(size)) return
    const next = panel.nextElementSibling
    const previous = panel.previousElementSibling
    if (next instanceof HTMLElement && this.#pair(next)?.before === panel) {
      if (this.#resize(next, size)) this.#commit()
    } else if (previous instanceof HTMLElement) {
      const pair = this.#pair(previous)
      if (pair?.after !== panel) return
      const total = (this.#sizes.get(pair.before) ?? 0) + (this.#sizes.get(panel) ?? 0)
      if (this.#resize(previous, total - size)) this.#commit()
    }
  }

  #pair(handle: HTMLElement) {
    const before = handle.previousElementSibling
    const after = handle.nextElementSibling
    return before instanceof HTMLElement && after instanceof HTMLElement && this.#sizes.has(before) && this.#sizes.has(after) ? { before, after } : null
  }

  #limits(before: HTMLElement, after: HTMLElement) {
    const first = this.#sizes.get(before) ?? 0
    const total = first + (this.#sizes.get(after) ?? 0)
    const previous = constraints(before)
    const next = constraints(after)
    const min = minimumInPair(previous, next, total)
    const max = total - minimumInPair(next, previous, total)
    return { first, total, min: Math.min(first, min), max: Math.max(first, max) }
  }

  #resize(handle: HTMLElement, requested: number) {
    const pair = this.#pair(handle)
    if (!pair) return false
    const { first, total, min, max } = this.#limits(pair.before, pair.after)
    const before = constraints(pair.before)
    const after = constraints(pair.after)
    const size = before.collapsible || after.collapsible
      ? total - constrain(total - constrain(requested, before), after)
      : Math.min(max, Math.max(min, requested))
    if ((before.collapsible || after.collapsible) && Math.abs(constrain(size, before) - size) >= 0.001) return false
    if (Math.abs(size - first) < 0.001) return false
    this.#sizes.set(pair.before, size)
    this.#sizes.set(pair.after, total - size)
    this.sync()
    return true
  }

  protected sync() {
    const orientation = this.#vertical ? "vertical" : "horizontal"
    this.classList.add("hui-resizable-panel-group")
    setAttr(this, "data-orientation", orientation)
    const panels = this.#panels
    const savedId = this.getAttribute("auto-save-id")
    if (savedId !== this.#savedId || panels.length !== this.#sizes.size || panels.some(panel => !this.#sizes.has(panel))) {
      this.#savedId = savedId
      const assigned = panels.reduce((sum, panel) => sum + Math.max(0, number(panel.getAttribute("default-size"), 0)), 0)
      const remaining = panels.filter(panel => !panel.hasAttribute("default-size")).length
      const share = remaining ? Math.max(0, 100 - assigned) / remaining : 0
      let layout = panels.map(panel => Math.max(0, number(panel.getAttribute("default-size"), share)))
      if (savedId) {
        try {
          const stored: unknown = JSON.parse(this.ownerDocument.defaultView?.localStorage.getItem("hui-resizable:" + savedId) ?? "null")
          if (Array.isArray(stored) && stored.length === panels.length &&
            stored.every(size => typeof size === "number" && Number.isFinite(size) && size >= 0)) {
            const sum = stored.reduce((a, b) => a + b, 0)
            if (sum > 0 && stored.every((value, index) => {
              const size = value / sum * 100
              return Math.abs(constrain(size, constraints(panels[index])) - size) < 0.01
            })) layout = stored
          }
        } catch {
          // Invalid or unavailable storage falls back to the authored layout.
        }
      }
      const total = layout.reduce((sum, value) => sum + value, 0)
      this.#sizes = new Map(panels.map((panel, index) => [panel, total ? layout[index] * 100 / total : 100 / panels.length]))
    }
    for (const panel of panels) {
      const size = this.#sizes.get(panel) ?? 0
      const { collapsed, collapsible } = constraints(panel)
      const isCollapsed = collapsible && size <= collapsed + 0.01
      panel.style.flex = `${size} 1 0px`
      setFlag(panel, "data-collapsed", isCollapsed)
      if (size === 0 && !panel.inert) {
        this.#hiddenPanels.add(panel)
        panel.inert = true
      } else if (size > 0 && this.#hiddenPanels.delete(panel)) {
        panel.inert = false
      }
      if (!isCollapsed) this.#expanded.set(panel, size)
    }
    for (const handle of this.findAll("resizable-handle")) {
      const pair = this.#pair(handle)
      handle.tabIndex = pair && !isDisabled(handle) ? 0 : -1
      setAttr(handle, "role", "separator")
      setAttr(handle, "aria-orientation", this.#vertical ? "horizontal" : "vertical")
      setAttr(handle, "data-orientation", orientation)
      if (!handle.hasAttribute("aria-label")) handle.setAttribute("aria-label", "Resize panels")
      if (!pair) continue
      const { first, min, max } = this.#limits(pair.before, pair.after)
      setAttr(handle, "aria-controls", ensureId(pair.before, "resizable-panel"))
      setAttr(handle, "aria-valuemin", Math.round(min))
      setAttr(handle, "aria-valuemax", Math.round(max))
      setAttr(handle, "aria-valuenow", Math.round(first))
    }
  }
}

define("hui-resizable-panel-group", HuiResizablePanelGroup)

declare global {
  interface HTMLElementTagNameMap { "hui-resizable-panel-group": HuiResizablePanelGroup }
}
