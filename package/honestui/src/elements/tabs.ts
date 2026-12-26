import {
  HuiElement,
  createPart,
  prefersReducedMotion,
  defaultAttr,
  define,
  ensureId,
  isDisabled,
  isRtl,
  nextByKey,
  roveTabindex,
  setAttr,
  setFlag,
} from "./core"

function layoutSize(element: HTMLElement) {
  const style = getComputedStyle(element)
  const width = parseFloat(style.width)
  const height = parseFloat(style.height)
  return {
    width: Math.round(width) === element.offsetWidth ? width : element.offsetWidth,
    height: Math.round(height) === element.offsetHeight ? height : element.offsetHeight,
  }
}

/**
 * `<hui-tabs>`: one panel of several, chosen by a row of tabs.
 *
 * ```html
 * <hui-tabs value="account">
 *   <div class="hui-tabs-list">
 *     <button class="hui-tabs-trigger" data-value="account">Account</button>
 *     <button class="hui-tabs-trigger" data-value="password">Password</button>
 *   </div>
 *   <div class="hui-tabs-content" data-value="account">...</div>
 *   <div class="hui-tabs-content" data-value="password">...</div>
 * </hui-tabs>
 * ```
 *
 * Attributes: `value`, `orientation` (`horizontal` or `vertical`),
 * `activate-on-focus`. A tab without `data-value` takes its position as its
 * value. Fires `change` when the selected tab changes, with the value in
 * `event.detail.value`.
 */
export class HuiTabs extends HuiElement {
  static observedAttributes = ["value", "orientation"]

  #resize: ResizeObserver | null = null
  #direction: MutationObserver | null = null
  #observed = new Set<HTMLElement>()
  #revealed = false

  get value(): string | null {
    return this.getAttribute("value")
  }

  set value(next: string | null) {
    setAttr(this, "value", next)
  }

  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal"
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      const tab = this.closestPart(event.target, "tabs-trigger")
      if (tab && !isDisabled(tab)) this.#select(tab)
    })
    this.listen(this, "keydown", (event) => {
      const tab = this.closestPart(event.target, "tabs-trigger")
      if (!tab) return
      // A manual arrow focus does not select. Let Tab leave the whole list
      // from either side without visiting the selected tab a second time.
      if (event.key === "Tab" && !event.defaultPrevented && !tab.hasAttribute("data-active")) {
        roveTabindex(this.findAll("tabs-trigger"), tab)
        return
      }
      const next = nextByKey(event, this.findAll("tabs-trigger"), tab, {
        orientation: this.orientation,
        rtl: isRtl(this.closestPart(tab, "tabs-list") ?? this),
      })
      if (!next) return
      event.preventDefault()
      next.focus()
      if (this.flag("activate-on-focus")) this.#select(next)
    })
    this.listen(this, "focusin", (event) => {
      const tab = this.closestPart(event.target, "tabs-trigger")
      if (!tab) return
      if (tab.matches(":focus-visible")) this.#revealActive("instant")
    })
    this.listen(this, "focusout", (event) => {
      if (!this.closestPart(event.target, "tabs-trigger") || this.closestPart(event.relatedTarget, "tabs-trigger")) return
      const tabs = this.findAll("tabs-trigger")
      roveTabindex(tabs, tabs.find(tab => tab.hasAttribute("data-active")) ?? null)
    })
    // `scroll` does not bubble, so it is caught on the way down.
    this.listen(this, "scroll", (event) => {
      if (event.target instanceof Element && event.target.matches(".hui-tabs-list")) this.#markEdges()
    }, { capture: true, passive: true })
    const relayout = (mirrored: boolean) => {
      this.#moveIndicator(mirrored)
      this.#revealActive("instant")
    }
    if (typeof ResizeObserver === "function") {
      this.#resize = new ResizeObserver(() => relayout(false))
    }
    // A mirrored tab list often has exactly the same dimensions.
    this.#direction = new MutationObserver((changes) => {
      const lists = this.findAll("tabs-list")
      if (changes.some(change => lists.some(list => change.target.contains(list)))) relayout(true)
    })
    this.#direction.observe(this, { attributeFilter: ["dir"], subtree: true })
    for (let ancestor = this.parentElement; ancestor; ancestor = ancestor.parentElement) {
      this.#direction.observe(ancestor, { attributeFilter: ["dir"] })
    }
  }

  /** Fade the edge of a scrolling row that hides more tabs. */
  #markEdges() {
    for (const list of this.findAll("tabs-list")) {
      const hidden = list.scrollWidth - list.clientWidth
      const scrolled = Math.abs(list.scrollLeft)
      const start = Math.min(scrolled, 24)
      const end = Math.min(Math.max(hidden - scrolled, 0), 24)
      const rtl = isRtl(list)
      setFlag(list, "data-overflowing", hidden > 1)
      list.style.setProperty("--tabs-fade-left", `${rtl ? end : start}px`)
      list.style.setProperty("--tabs-fade-right", `${rtl ? start : end}px`)
    }
  }

  /** A manually focused tab takes priority over the selected tab. */
  #revealActive(behavior: ScrollBehavior) {
    for (const list of this.findAll("tabs-list")) {
      const active = list.querySelector<HTMLElement>(":scope > .hui-tabs-trigger:focus-visible")
        ?? list.querySelector<HTMLElement>(":scope > .hui-tabs-trigger[data-active]")
      if (!active || list.scrollWidth - list.clientWidth <= 1) continue
      const row = list.getBoundingClientRect()
      const tab = active.getBoundingClientRect()
      const clearance = Math.min(32, Math.max(0, (row.width - tab.width) / 2))
      const left = tab.left - clearance - row.left
      const right = tab.right + clearance - row.right
      if (left < 0) list.scrollBy({ left, behavior })
      else if (right > 0) list.scrollBy({ left: right, behavior })
    }
    this.#markEdges()
  }

  protected teardown() {
    this.#direction?.disconnect()
    this.#direction = null
    this.#resize?.disconnect()
    this.#observed.clear()
    this.#resize = null
  }

  #valueOf(element: Element, index: number): string {
    return element.getAttribute("data-value") ?? element.getAttribute("value") ?? String(index)
  }

  #select(tab: HTMLElement) {
    const tabs = this.findAll("tabs-trigger")
    const value = this.#valueOf(tab, tabs.indexOf(tab))
    if (value === this.value) return
    const before = tabs.findIndex((item, index) => this.#valueOf(item, index) === this.value)
    const after = tabs.indexOf(tab)
    if (before === -1) {
      this.dataset.activationDirection = "none"
    } else if (this.orientation === "vertical") {
      this.dataset.activationDirection = after > before ? "down" : "up"
    } else {
      const rtl = isRtl(this.closestPart(tab, "tabs-list") ?? this)
      this.dataset.activationDirection = (after > before) !== rtl ? "right" : "left"
    }
    this.value = value
    this.emit("change", { value })
  }

  protected sync() {
    const orientation = this.orientation
    const tabs = this.findAll("tabs-trigger")
    const panels = this.findAll("tabs-content")
    const lists = this.findAll("tabs-list")
    const observed = new Set([...lists, ...tabs])
    for (const part of this.#observed) if (!observed.has(part)) this.#resize?.unobserve(part)
    for (const part of observed) {
      if (!this.#observed.has(part)) this.#resize?.observe(part, { box: "border-box" })
    }
    this.#observed = observed

    // With no value, the first tab that is not disabled is selected.
    if (this.value === null && tabs.length) {
      const first = tabs.find((tab) => !isDisabled(tab)) ?? tabs[0]
      this.setAttribute("value", this.#valueOf(first, tabs.indexOf(first)))
      return
    }

    const direction = this.dataset.activationDirection ?? "none"
    setAttr(this, "data-orientation", orientation)
    setAttr(this, "data-activation-direction", direction)

    let active: HTMLElement | null = null
    for (const [index, tab] of tabs.entries()) {
      const value = this.#valueOf(tab, index)
      const selected = value === this.value
      if (selected) active = tab
      if (tab instanceof HTMLButtonElement) defaultAttr(tab, "type", "button")
      setAttr(tab, "role", "tab")
      setAttr(tab, "aria-selected", String(selected))
      setAttr(tab, "data-orientation", orientation)
      setFlag(tab, "data-active", selected)
      const panel = panels.find((item, panelIndex) => this.#valueOf(item, panelIndex) === value)
      if (panel) setAttr(tab, "aria-controls", ensureId(panel, "tabs-content"))
    }
    roveTabindex(tabs, active)

    for (const list of lists) {
      setAttr(list, "role", "tablist")
      setAttr(list, "data-orientation", orientation)
      setAttr(list, "aria-orientation", orientation === "vertical" ? "vertical" : null)
      let indicator = list.querySelector<HTMLElement>(":scope > .hui-tab-indicator")
      if (!indicator) {
        indicator = createPart("span", "tab-indicator")
        indicator.setAttribute("role", "presentation")
        list.append(indicator)
      }
      setAttr(indicator, "data-orientation", orientation)
      setAttr(indicator, "data-activation-direction", direction)
    }

    for (const [index, panel] of panels.entries()) {
      const value = this.#valueOf(panel, index)
      const selected = value === this.value
      const tab = tabs.find((item, tabIndex) => this.#valueOf(item, tabIndex) === value)
      setAttr(panel, "role", "tabpanel")
      setAttr(panel, "data-orientation", orientation)
      setAttr(panel, "data-activation-direction", direction)
      setAttr(panel, "data-index", index)
      if (tab) setAttr(panel, "aria-labelledby", ensureId(tab, "tabs-trigger"))
      defaultAttr(panel, "tabindex", "0")
      panel.hidden = !selected
      setFlag(panel, "data-hidden", !selected)
    }

    this.#moveIndicator()
    this.#revealActive(this.#revealed && !prefersReducedMotion() ? "smooth" : "instant")
    this.#revealed = true
  }

  /** Write the selected tab's box to the indicator, which the styles animate. */
  #moveIndicator(mirrored = false) {
    for (const list of this.findAll("tabs-list")) {
      const indicator = list.querySelector<HTMLElement>(":scope > .hui-tab-indicator")
      const active = list.querySelector<HTMLElement>(":scope > .hui-tabs-trigger[data-active]")
      if (!indicator) continue
      if (!active) {
        indicator.hidden = true
        continue
      }
      setAttr(indicator, "data-orientation", list.getAttribute("data-orientation"))
      const style = indicator.style
      const tab = active.getBoundingClientRect()
      const container = list.getBoundingClientRect()
      const layout = layoutSize(list)
      const { width, height } = layoutSize(active)
      const scaleX = layout.width > 0 ? container.width / layout.width : 1
      const scaleY = layout.height > 0 ? container.height / layout.height : 1
      const measurable = scaleX > Number.EPSILON && scaleY > Number.EPSILON
      const left = measurable ? (tab.left - container.left) / scaleX + list.scrollLeft - list.clientLeft : active.offsetLeft
      const top = measurable ? (tab.top - container.top) / scaleY + list.scrollTop - list.clientTop : active.offsetTop
      // Only the selection should travel across the row.
      const instant = mirrored || indicator.hidden || !style.getPropertyValue("--active-tab-width")
      const previousTransition = style.transition
      if (instant) style.transition = "none"
      indicator.hidden = false
      style.setProperty("--active-tab-left", `${left}px`)
      style.setProperty("--active-tab-top", `${top}px`)
      style.setProperty("--active-tab-width", `${width}px`)
      style.setProperty("--active-tab-height", `${height}px`)
      style.setProperty("--active-tab-right", `${list.scrollWidth - left - width}px`)
      style.setProperty("--active-tab-bottom", `${list.scrollHeight - top - height}px`)
      if (instant) {
        void indicator.offsetWidth
        style.transition = previousTransition
      }
    }
  }
}

define("hui-tabs", HuiTabs)

declare global {
  interface HTMLElementTagNameMap {
    "hui-tabs": HuiTabs
  }
}
