import {
  HuiElement,
  createPart,
  defaultAttr,
  define,
  ensureId,
  isRtl,
  nextByKey,
  setAttr,
  setFlag,
} from "./core"
import { collapsePanel, expandPanel } from "./collapse"
import { icon } from "./icons"

const HEIGHT = "--accordion-panel-height"

/**
 * `<hui-accordion>`: a stack of headings that each show or hide a panel.
 *
 * ```html
 * <hui-accordion value="shipping">
 *   <div class="hui-accordion-item" data-value="shipping">
 *     <button class="hui-accordion-trigger">How long does shipping take?</button>
 *     <div class="hui-accordion-panel">Three to five business days.</div>
 *   </div>
 *   <div class="hui-accordion-item" data-value="returns">
 *     <button class="hui-accordion-trigger">Can I return an item?</button>
 *     <div class="hui-accordion-panel">Returns are free within 30 days.</div>
 *   </div>
 * </hui-accordion>
 * ```
 *
 * The element wraps each trigger in a heading (`<h3 class="hui-accordion-header">`),
 * adds the chevron, and wraps the panel's content, unless the markup has them.
 *
 * Attributes: `value` (the open item, or several separated by commas),
 * `multiple`, `collapsible="false"` to keep one item open, `disabled`,
 * `orientation` (which arrow keys move between triggers), and
 * `loop-focus="false"`. An item without `data-value` takes its position as its
 * value; `data-disabled` on an item disables it. Fires `change` when the user
 * opens or closes an item, with the open items in `event.detail.value` (as the
 * attribute holds them) and `event.detail.values` (as an array).
 */
export class HuiAccordion extends HuiElement {
  static observedAttributes = ["value", "multiple", "disabled", "orientation"]

  // The open state last applied to each panel, so a change can be animated
  // and the first sync is not.
  #applied = new WeakMap<HTMLElement, boolean>()

  get value(): string | null {
    return this.getAttribute("value")
  }

  set value(next: string | null) {
    setAttr(this, "value", next)
  }

  /** The open items. */
  get values(): string[] {
    return (this.value ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  }

  set values(next: string[]) {
    this.value = next.join(",")
  }

  get multiple(): boolean {
    return this.flag("multiple")
  }

  set multiple(next: boolean) {
    setFlag(this, "multiple", next)
  }

  get disabled(): boolean {
    return this.flag("disabled")
  }

  set disabled(next: boolean) {
    setFlag(this, "disabled", next)
  }

  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "horizontal" ? "horizontal" : "vertical"
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      const trigger = this.closestPart(event.target, "accordion-trigger")
      if (!trigger) return
      const item = this.#itemOf(trigger)
      if (item && !this.#isDisabled(item)) this.#toggle(item)
    })
    this.listen(this, "keydown", (event) => {
      const trigger = this.closestPart(event.target, "accordion-trigger")
      if (!trigger) return
      const triggers = this.findAll("accordion-trigger")
      const next = nextByKey(event, triggers, trigger, {
        orientation: this.orientation,
        loop: this.getAttribute("loop-focus") !== "false",
        rtl: isRtl(this),
      })
      if (!next) return
      event.preventDefault()
      next.focus()
    })
  }

  #itemOf(element: Element): HTMLElement | null {
    const item = element.closest<HTMLElement>(".hui-accordion-item")
    return item && item.parentElement?.closest(this.localName) === this ? item : null
  }

  #valueOf(item: HTMLElement, index: number): string {
    return item.getAttribute("data-value") ?? item.getAttribute("value") ?? String(index)
  }

  #isDisabled(item: HTMLElement): boolean {
    return this.disabled || (item.hasAttribute("data-disabled") && item.getAttribute("data-disabled") !== "false")
  }

  #toggle(item: HTMLElement) {
    const items = this.findAll("accordion-item")
    const value = this.#valueOf(item, items.indexOf(item))
    const open = this.values
    let next: string[]
    if (open.includes(value)) {
      if (!this.multiple && this.getAttribute("collapsible") === "false") return
      next = open.filter((entry) => entry !== value)
    } else {
      next = this.multiple ? [...open, value] : [value]
    }
    this.values = next
    this.emit("change", { value: next.join(","), values: next })
  }

  protected sync() {
    const orientation = this.orientation
    const open = this.values
    const items = this.findAll("accordion-item")
    const triggers = this.findAll("accordion-trigger")
    const panels = this.findAll("accordion-panel")
    setAttr(this, "data-orientation", orientation)
    setFlag(this, "data-disabled", this.disabled)

    for (const [index, item] of items.entries()) {
      const trigger = triggers.find((element) => this.#itemOf(element) === item) ?? null
      const panel = panels.find((element) => this.#itemOf(element) === item) ?? null
      const isOpen = open.includes(this.#valueOf(item, index))
      const disabled = this.#isDisabled(item)

      let header = trigger?.parentElement ?? null
      if (trigger && !header?.classList.contains("hui-accordion-header")) {
        header = createPart("h3", "accordion-header")
        trigger.before(header)
        header.append(trigger)
      }
      if (trigger && !trigger.querySelector(":scope > svg")) {
        trigger.append(icon("chevron-down", "accordion-trigger-icon"))
      }
      if (panel && !panel.querySelector(":scope > .hui-accordion-panel-content")) {
        const content = createPart("div", "accordion-panel-content")
        content.append(...panel.childNodes)
        panel.append(content)
      }

      for (const element of [item, header, trigger, panel]) {
        setAttr(element, "data-orientation", orientation)
        setAttr(element, "data-index", index)
        setFlag(element, "data-disabled", disabled)
      }
      for (const element of [item, header]) {
        setFlag(element, "data-open", isOpen)
        setFlag(element, "data-closed", !isOpen)
      }
      if (trigger) {
        if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
        setAttr(trigger, "aria-expanded", String(isOpen))
        setAttr(trigger, "aria-disabled", String(disabled))
        setFlag(trigger, "data-panel-open", isOpen)
        if (panel) setAttr(trigger, "aria-controls", ensureId(panel, "accordion-panel"))
      }
      if (panel) {
        setAttr(panel, "role", "region")
        if (trigger) setAttr(panel, "aria-labelledby", ensureId(trigger, "accordion-trigger"))
        const before = this.#applied.get(panel)
        if (before === isOpen) continue
        this.#applied.set(panel, isOpen)
        // The first sync shows the panels as they are; later changes animate.
        const animate = before !== undefined
        if (isOpen) void expandPanel(panel, HEIGHT, animate)
        else void collapsePanel(panel, HEIGHT, animate)
      }
    }
  }
}

define("hui-accordion", HuiAccordion)

declare global {
  interface HTMLElementTagNameMap {
    "hui-accordion": HuiAccordion
  }
}
