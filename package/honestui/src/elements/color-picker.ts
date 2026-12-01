import { HuiElement, createPart, defaultAttr, define, setAttr } from "./core"

/** Native color chooser with an Honest UI wrapper and standard form submission. */
export class HuiColorPicker extends HuiElement {
  static observedAttributes = ["value", "name", "disabled"]
  #initial: string | undefined

  get value() { return this.getAttribute("value") ?? "#000000" }
  set value(value) { setAttr(this, "value", value) }
  get #input() { return this.find<HTMLInputElement>("color-picker-input-control") }

  protected setup() {
    for (const type of ["input", "change"] as const) {
      this.listen(this, type, event => {
        if (event.target !== this.#input || !this.#input) return
        this.value = this.#input.value
        event.stopPropagation()
        this.emit(type, { value: this.value })
      })
    }
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#input?.form) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.value = this.#initial ?? "#000000"
      })
    })
  }

  protected sync() {
    this.classList.add("hui-color-picker")
    const input = this.#input ?? createPart("input", "color-picker-input-control")
    input.type = "color"
    input.classList.add("hui-input")
    this.#initial ??= this.getAttribute("value") ?? input.value
    if (!this.hasAttribute("value")) this.value = this.#initial
    if (input.value !== this.value) input.value = this.value
    input.defaultValue = this.#initial
    if (this.hasAttribute("name")) input.name = this.getAttribute("name") ?? ""
    input.disabled = this.flag("disabled")
    if (!input.parentElement) this.append(input)
    const label = this.getAttribute("aria-label")
    const labelled = input.labels?.length || input.hasAttribute("aria-labelledby") || this.closest("hui-field")?.querySelector(".hui-field-label")
    if (label || !labelled) defaultAttr(input, "aria-label", label ?? "Color")
  }
}

define("hui-color-picker", HuiColorPicker)

declare global {
  interface HTMLElementTagNameMap { "hui-color-picker": HuiColorPicker }
}
