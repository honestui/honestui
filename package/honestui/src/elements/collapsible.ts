import { HuiElement, defaultAttr, define, ensureId, setAttr, setFlag } from "./core"
import { collapsePanel, expandPanel } from "./collapse"

const HEIGHT = "--collapsible-panel-height"

/**
 * `<hui-collapsible>`: a button that shows or hides a panel.
 *
 * ```html
 * <hui-collapsible>
 *   <button class="hui-collapsible-trigger">Show advanced settings</button>
 *   <div class="hui-collapsible-panel">Requests time out after 30 seconds.</div>
 * </hui-collapsible>
 * ```
 *
 * Attributes: `open`, `disabled`. Fires `before-toggle` (cancelable, with
 * `event.detail.open` and `event.detail.reason`) and then `toggle` (with
 * `event.detail.open`) when the user opens or closes the panel.
 */
export class HuiCollapsible extends HuiElement {
  static observedAttributes = ["open", "disabled"]

  #applied: boolean | null = null

  get open(): boolean {
    return this.flag("open")
  }

  set open(next: boolean) {
    setFlag(this, "open", next)
  }

  get disabled(): boolean {
    return this.flag("disabled")
  }

  set disabled(next: boolean) {
    setFlag(this, "disabled", next)
  }

  show() {
    this.open = true
  }

  close() {
    this.open = false
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      if (!this.closestPart(event.target, "collapsible-trigger") || this.disabled) return
      const open = !this.open
      if (!this.emit("before-toggle", { open, reason: "trigger" }, true)) return
      this.open = open
      this.emit("toggle", { open })
    })
  }

  protected teardown() {
    this.#applied = null
  }

  protected sync() {
    const { open, disabled } = this
    const panel = this.find("collapsible-panel")
    setFlag(this, "data-open", open)
    setFlag(this, "data-closed", !open)
    setFlag(this, "data-disabled", disabled)
    for (const trigger of this.findAll("collapsible-trigger")) {
      if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
      setAttr(trigger, "aria-expanded", String(open))
      setAttr(trigger, "aria-disabled", String(disabled))
      setFlag(trigger, "data-panel-open", open)
      setFlag(trigger, "data-disabled", disabled)
      if (panel) setAttr(trigger, "aria-controls", ensureId(panel, "collapsible-panel"))
    }
    if (!panel) return
    setFlag(panel, "data-disabled", disabled)
    if (this.#applied === open) return
    // The first sync shows the panel as it is; later changes animate.
    const animate = this.#applied !== null
    this.#applied = open
    if (open) void expandPanel(panel, HEIGHT, animate)
    else void collapsePanel(panel, HEIGHT, animate)
  }
}

define("hui-collapsible", HuiCollapsible)

declare global {
  interface HTMLElementTagNameMap {
    "hui-collapsible": HuiCollapsible
  }
}
