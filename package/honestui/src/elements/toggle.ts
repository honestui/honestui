import { HuiElement, defaultAttr, define, isDisabled, isRtl, nextByKey, roveTabindex, setAttr, setFlag } from "./core"

export class HuiToggle extends HuiElement {
  static observedAttributes = ["pressed"]

  get pressed() { return this.flag("pressed") }
  set pressed(value) { setFlag(this, "pressed", value) }

  protected setup() {
    this.listen(this, "click", event => {
      const button = this.closestPart(event.target, "toggle")
      if (!button || isDisabled(button)) return
      this.pressed = !this.pressed
      this.emit("change", { value: this.pressed })
    })
  }

  protected sync() {
    const button = this.find("toggle")
    setAttr(button, "aria-pressed", String(this.pressed))
    setFlag(button, "data-pressed", this.pressed)
    if (button instanceof HTMLButtonElement) defaultAttr(button, "type", "button")
  }
}

export class HuiToggleGroup extends HuiElement {
  static observedAttributes = ["value", "multiple", "orientation", "disabled"]
  #disabledItems = new WeakSet<HTMLButtonElement>()

  get value(): string { return this.getAttribute("value") ?? "" }
  /** An array, as `event.detail.value` holds with `multiple`, is accepted too. */
  set value(value: string | string[]) { setAttr(this, "value", Array.isArray(value) ? JSON.stringify(value) : value) }

  get #values(): string[] {
    if (!this.flag("multiple")) return [this.value]
    try {
      const data: unknown = JSON.parse(this.value)
      if (Array.isArray(data)) return data.filter((item): item is string => typeof item === "string")
    } catch {
      // A single value can initialize a multiple group.
    }
    return this.value ? [this.value] : []
  }

  get #items() { return this.findAll<HTMLButtonElement>("toggle-group-item") }
  get #orientation() { return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal" }

  /** A toolbar moves focus through its own buttons, including this group's. */
  get #inToolbar() {
    return Boolean(this.closest("hui-toolbar")) && this.#items.every(item => item.classList.contains("hui-toolbar-button"))
  }

  protected setup() {
    this.listen(this, "click", event => {
      const item = this.closestPart(event.target, "toggle-group-item")
      if (!item || this.flag("disabled") || isDisabled(item)) return
      const value = item.dataset.value ?? ""
      const selected = this.#values.includes(value)
      const values = this.flag("multiple")
        ? selected ? this.#values.filter(entry => entry !== value) : [...this.#values, value]
        : selected ? [] : [value]
      this.value = this.flag("multiple") ? JSON.stringify(values) : values[0] ?? ""
      this.emit("change", { value: this.flag("multiple") ? values : this.value })
    })
    this.listen(this, "focusin", event => {
      const item = this.closestPart<HTMLButtonElement>(event.target, "toggle-group-item")
      if (item && !this.#inToolbar) roveTabindex(this.#items, item)
    })
    this.listen(this, "keydown", event => {
      const item = this.closestPart<HTMLButtonElement>(event.target, "toggle-group-item")
      if (!item || event.defaultPrevented || this.#inToolbar) return
      const next = nextByKey(event, this.#items, item, { orientation: this.#orientation, rtl: isRtl(this) })
      if (next) {
        event.preventDefault()
        next.focus()
      }
    })
  }

  protected sync() {
    this.classList.add("hui-toggle-group")
    setAttr(this, "role", "group")
    setAttr(this, "data-orientation", this.#orientation)
    const disabled = this.flag("disabled")
    setFlag(this, "data-disabled", disabled)
    for (const item of this.#items) {
      if (disabled && !item.disabled) {
        item.disabled = true
        this.#disabledItems.add(item)
      } else if (!disabled && this.#disabledItems.delete(item)) {
        item.disabled = false
      }
      const selected = item.dataset.value !== undefined && this.#values.includes(item.dataset.value)
      defaultAttr(item, "type", "button")
      setFlag(item, "data-pressed", selected)
      setAttr(item, "aria-pressed", String(selected))
    }
    if (!this.#inToolbar) roveTabindex(this.#items, this.#items.find(item => item === this.ownerDocument.activeElement || item.tabIndex === 0) ?? null)
  }
}

define("hui-toggle", HuiToggle)
define("hui-toggle-group", HuiToggleGroup)

declare global {
  interface HTMLElementTagNameMap {
    "hui-toggle": HuiToggle
    "hui-toggle-group": HuiToggleGroup
  }
}
