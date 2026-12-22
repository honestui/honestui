import { HuiElement, createPart, defaultAttr, define, ensureId, setAttr, setFlag } from "./core"
import { icon } from "./icons"

const STEP_PARTS = [
  "number-field-increment", "number-field-decrement", "number-field-step-up", "number-field-step-down",
]

/** A native number input with styled step controls. */
export class HuiNumberField extends HuiElement {
  static observedAttributes = ["name", "min", "max", "step", "value", "disabled", "readonly", "required", "size", "input-id", "locale", "format-style", "format-currency", "format-unit"]
  #startingValue: string | undefined
  #repeat: ReturnType<typeof setTimeout> | undefined
  #repeatedButton: HTMLElement | null = null

  #scrub: { area: HTMLElement; pointer: number; movement: number } | null = null
  #numericInput: HTMLInputElement | null = null
  #formInput: HTMLInputElement | null = null
  #editing = false
  #native: Pick<HTMLInputElement, "disabled" | "readOnly" | "required"> | undefined

  get #format() {
    const style = this.getAttribute("format-style")
    const currency = this.getAttribute("format-currency")
    const unit = this.getAttribute("format-unit")
    const locale = this.getAttribute("locale") ?? undefined
    if (style === "percent") return new Intl.NumberFormat(locale, { style })
    if (style === "currency" && currency) return new Intl.NumberFormat(locale, { style, currency })
    if (style === "unit" && unit) return new Intl.NumberFormat(locale, { style, unit })
    return null
  }

  #parse(input: string, format: Intl.NumberFormat) {
    const { locale, style } = format.resolvedOptions()
    const digits = new Intl.NumberFormat(locale, { useGrouping: false })
    let text = input.trim()
    for (let digit = 0; digit < 10; digit++) text = text.replaceAll(digits.format(digit), String(digit))
    for (const { type, value } of format.formatToParts(-12345.6)) {
      if (type === "minusSign") text = text.replaceAll(value, "-")
      if (["group", "currency", "unit", "percentSign", "literal"].includes(type)) text = text.replaceAll(value, "")
    }
    // Percent and whole-currency formats may omit the locale's decimal separator.
    const decimal = digits.formatToParts(1.5).find(part => part.type === "decimal")
    if (decimal) text = text.replaceAll(decimal.value, ".")
    text = text.trim()
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) return ""
    // Both "20" and "20%" mean twenty percent in a percentage field.
    const value = Number(style === "percent" ? text + "e-2" : text)
    return Number.isFinite(value) ? String(value) : ""
  }

  #step(count: number) {
    const input = this.#input
    if (!input || input.matches(":disabled") || input.readOnly || !count) return
    const numeric = this.#numericInput ?? input
    const before = numeric.value
    if (numeric.step === "any") {
      const value = (numeric.valueAsNumber || 0) + count
      numeric.value = String(Math.min(Number(numeric.max || Infinity), Math.max(Number(numeric.min || -Infinity), value)))
    } else numeric.stepUp(count)
    if (numeric.value === before) return
    const format = this.#format
    this.value = numeric.value
    if (format) {
      input.value = numeric.value ? format.format(numeric.valueAsNumber) : ""
      this.#editing = false
      // Preserve the unformatted numeric value when the visible text is rounded.
      if (this.#formInput) this.#formInput.value = numeric.value
    }
    this.#dispatchStep(input)
  }

  #dispatchStep(input: HTMLInputElement) {
    this.#stepping = true
    try {
      input.dispatchEvent(new Event("input", { bubbles: true }))
      input.dispatchEvent(new Event("change", { bubbles: true }))
    } finally {
      this.#stepping = false
    }
  }

  #stepping = false

  get value() { return this.getAttribute("value") ?? "" }
  set value(value) { setAttr(this, "value", value) }
  get #input() { return this.find<HTMLInputElement>("number-field-input") }

  protected setup() {
    const getButton = (target: EventTarget | null) =>
      STEP_PARTS.map(part => this.closestPart(target, part)).find(Boolean) ?? null
    const direction = (button: HTMLElement) =>
      button.matches(".hui-number-field-increment,.hui-number-field-step-up") ? 1 : -1
    this.listen(this, "click", event => {
      const button = getButton(event.target)
      if (!button) return
      if (button !== this.#repeatedButton) this.#step(direction(button))
      this.#repeatedButton = null
    })
    this.listen(this, "pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || this.#input?.matches(":disabled") || this.#input?.readOnly) return
      const area = this.closestPart(event.target, "number-field-scrub-area")
      if (area) {
        event.preventDefault()
        this.#input?.focus({ preventScroll: true })
        area.setPointerCapture(event.pointerId)
        this.#scrub = { area, pointer: event.pointerId, movement: 0 }
        setFlag(this, "data-scrubbing", true)
        return
      }
      const button = getButton(event.target)
      if (!button) return
      this.#repeatedButton = null
      clearTimeout(this.#repeat)
      const step = direction(button)
      const repeat = () => {
        this.#repeatedButton = button
        this.#step(step)
        this.#repeat = setTimeout(repeat, 80)
      }
      this.#repeat = setTimeout(repeat, 400)
    })
    this.listen(this, "pointermove", event => {
      const scrub = this.#scrub
      if (!scrub || scrub.pointer !== event.pointerId) return
      const vertical = scrub.area.getAttribute("data-direction") === "vertical"
      const movement = Math.round(vertical ? -event.movementY : event.movementX)
      scrub.movement += movement
      if (Math.abs(scrub.movement) < (Number(scrub.area.getAttribute("data-pixel-sensitivity")) || 2)) return
      scrub.movement = 0
      this.#step(movement)
    })
    this.listen(this, "lostpointercapture", event => {
      if (this.#scrub?.pointer !== event.pointerId) return
      this.#scrub = null
      setFlag(this, "data-scrubbing", false)
    })
    this.listen(this, "keydown", event => {
      if (event.target !== this.#input || !this.#numericInput || !["ArrowUp", "ArrowDown"].includes(event.key)) return
      event.preventDefault()
      this.#step(event.key === "ArrowUp" ? 1 : -1)
    })
    this.listen(this.ownerDocument, "pointerup", () => clearTimeout(this.#repeat))
    this.listen(this.ownerDocument, "pointercancel", () => clearTimeout(this.#repeat))
    this.listen(this, "input", event => {
      const input = this.#input
      if (event.target !== input || !input || this.#stepping) return
      const format = this.#format
      this.#editing = Boolean(format)
      this.value = format ? this.#parse(input.value, format) : input.value
    })
    this.listen(this, "focusout", event => {
      const input = this.#input
      if (event.target !== input || !input) return
      this.#editing = false
      const before = this.value
      const numeric = this.#numericInput ?? input
      if (before) {
        const clamped = Math.min(Number(numeric.max || Infinity), Math.max(Number(numeric.min || -Infinity), Number(before)))
        this.value = String(clamped)
      }
      this.requestSync()
      if (this.value !== before) this.#dispatchStep(input)
    })
    this.listen(this, "change", event => {
      if (event.target !== this.#input || !this.#input) return
      event.stopPropagation()
      this.emit("change", { value: this.value === "" ? null : Number(this.value) })
    })
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#input?.form) return
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        this.#editing = false
        this.value = this.#startingValue ?? ""
        this.requestSync()
      })
    })
  }

  protected teardown() {
    clearTimeout(this.#repeat)
    this.#repeatedButton = null
    this.#scrub = null
    setFlag(this, "data-scrubbing", false)
  }

  protected sync() {
    this.classList.add("hui-number-field")
    setAttr(this, "data-size", this.getAttribute("size"))
    let group = this.find("number-field-group")
    if (!group) {
      group = createPart("div", "number-field-group")
      this.append(group)
    }
    defaultAttr(group, "role", "group")
    const input = this.#input ?? createPart("input", "number-field-input")
    if (!input.parentElement) group.append(input)
    defaultAttr(input, "aria-roledescription", "Number field")
    const format = this.#format
    const wasFormatted = this.#numericInput !== null
    input.type = format ? "text" : "number"
    if (format) {
      this.#numericInput ??= this.ownerDocument.createElement("input")
      this.#numericInput.type = "number"
      input.inputMode = "decimal"
    } else this.#numericInput = null
    if (this.#startingValue === undefined) {
      this.#startingValue = this.getAttribute("value") ?? input.value
      this.value = this.#startingValue
    }
    const numeric = this.#numericInput ?? input
    for (const attribute of ["min", "max", "step"]) {
      if (numeric !== input || this.hasAttribute(attribute)) setAttr(numeric, attribute, this.getAttribute(attribute))
    }
    if (numeric.value !== this.value && !numeric.validity.badInput) numeric.value = this.value
    numeric.defaultValue = this.#startingValue
    const id = this.getAttribute("input-id")
    if (id) input.id = id
    this.#native ??= { disabled: input.disabled, readOnly: input.readOnly, required: input.required }
    input.disabled = this.hasAttribute("disabled") ? this.flag("disabled") : this.#native.disabled
    input.readOnly = this.hasAttribute("readonly") ? this.flag("readonly") : this.#native.readOnly
    input.required = this.hasAttribute("required") ? this.flag("required") : this.#native.required
    const name = this.getAttribute("name") ?? this.#formInput?.name ?? input.name
    if (format) {
      if (!this.#editing) input.value = this.value ? format.format(Number(this.value)) : ""
      input.removeAttribute("name")
      setAttr(input, "role", "spinbutton")
      setAttr(input, "aria-valuemin", this.getAttribute("min"))
      setAttr(input, "aria-valuemax", this.getAttribute("max"))
      setAttr(input, "aria-valuenow", this.value || null)
      setAttr(input, "aria-valuetext", this.value ? format.format(Number(this.value)) : null)
      if (name || this.#formInput) {
        if (!this.#formInput) {
          this.#formInput = this.ownerDocument.createElement("input")
          this.#formInput.type = "hidden"
          this.append(this.#formInput)
        }
        this.#formInput.name = name
        this.#formInput.disabled = input.matches(":disabled")
        this.#formInput.value = this.value
      }
    } else {
      this.#formInput?.remove()
      this.#formInput = null
      if (wasFormatted) {
        for (const attribute of ["role", "aria-valuemin", "aria-valuemax", "aria-valuenow", "aria-valuetext", "inputmode"]) input.removeAttribute(attribute)
      }
      if (name) input.name = name
    }
    setFlag(input, "data-disabled", input.matches(":disabled"))
    setFlag(input, "data-readonly", input.readOnly)
    const label = this.find<HTMLLabelElement>("number-field-label")
    if (label) label.htmlFor = ensureId(input, "number-field")
    // Stacked buttons at the end of the field replace the minus and plus.
    const steppers = this.find("number-field-steppers")
    const controls = steppers
      ? ([["increment", "step-up", "chevron-up", "Increase"], ["decrement", "step-down", "chevron-down", "Decrease"]] as const)
      : ([["decrement", "decrement", "minus", "Decrease"], ["increment", "increment", "plus", "Increase"]] as const)
    for (const [action, name, glyph, description] of controls) {
      const part = `number-field-${name}`
      let button = this.find<HTMLButtonElement>(part)
      if (!button) {
        button = createPart("button", part)
        button.append(icon(glyph))
        if (steppers) steppers.append(button)
        else if (action === "decrement") input.before(button)
        else input.after(button)
      }
      defaultAttr(button, "type", "button")
      defaultAttr(button, "aria-label", description)
      const boundary = numeric.value !== "" && (action === "decrement"
        ? numeric.min !== "" && numeric.valueAsNumber <= Number(numeric.min)
        : numeric.max !== "" && numeric.valueAsNumber >= Number(numeric.max))
      const disabled = input.matches(":disabled") || boundary
      button.disabled = disabled
      button.tabIndex = -1
      setAttr(button, "aria-disabled", String(disabled || input.readOnly))
      setFlag(button, "data-disabled", disabled)
      setFlag(button, "data-readonly", input.readOnly)
    }
  }
}

define("hui-number-field", HuiNumberField)

declare global {
  interface HTMLElementTagNameMap { "hui-number-field": HuiNumberField }
}
