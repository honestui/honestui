import { HuiElement, createPart, defaultAttr, define, setAttr, setFlag } from "./core"

export class HuiOtpField extends HuiElement {
  static observedAttributes = ["length", "name", "value", "disabled", "size", "readonly", "mask", "validation-type", "normalize", "aria-invalid", "data-field-disabled"]
  #initial: string | undefined
  #hidden: HTMLInputElement | null = null
  #active = 0

  get value() { return this.getAttribute("value") ?? "" }
  set value(value) { setAttr(this, "value", this.#normalized(value).slice(0, this.#length)) }
  get #length() { return Math.min(32, Math.max(1, Math.trunc(Number(this.getAttribute("length")) || 6))) }
  get #inputs() { return this.findAll<HTMLInputElement>("otp-field-input") }
  get #alphanumeric() { return this.getAttribute("validation-type") === "alphanumeric" }

  #normalized(value: string) {
    const filtered = value.replace(this.#alphanumeric ? /[^a-z0-9]/gi : /\D/g, "")
    return this.getAttribute("normalize") === "uppercase" ? filtered.toUpperCase() : filtered
  }

  protected setup() {
    this.listen(this, "input", event => {
      const inputs = this.#inputs
      const index = inputs.indexOf(event.target as HTMLInputElement)
      if (index < 0) return
      event.stopPropagation()
      const inserted = event instanceof InputEvent ? event.data : null
      this.#write(index, inserted && inserted.length > 1 ? inserted : inputs[index].value)
    })
    this.listen(this, "paste", event => {
      const index = this.#inputs.indexOf(event.target as HTMLInputElement)
      const text = event.clipboardData?.getData("text")
      if (index < 0 || !text) return
      event.preventDefault()
      this.#write(index, text)
    })
    this.listen(this, "focusin", event => {
      const input = this.closestPart<HTMLInputElement>(event.target, "otp-field-input")
      if (!input) return
      this.#active = this.#inputs.indexOf(input)
      for (const slot of this.#inputs) slot.tabIndex = slot === input ? 0 : -1
      input.select()
    })
    this.listen(this, "keydown", event => {
      const inputs = this.#inputs
      const index = inputs.indexOf(event.target as HTMLInputElement)
      if (index < 0) return
      if (event.key === "Backspace" && !inputs[index].value && index > 0) {
        event.preventDefault()
        this.#write(index - 1, "")
        inputs[index - 1].focus()
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault()
        inputs[index + (event.key === "ArrowLeft" ? -1 : 1)]?.focus()
      }
    })
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#hidden?.form) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.value = this.#initial ?? ""
      })
    })
  }

  #write(index: number, text: string) {
    if (this.flag("readonly")) {
      this.sync()
      return
    }
    const digits = this.#normalized(text).slice(0, this.#length - index)
    const offset = Math.min(index, this.value.length)
    const before = this.value
    this.value = before.slice(0, offset) + digits + before.slice(offset + Math.max(digits.length, 1))
    this.sync()
    if (digits) this.#inputs[Math.min(this.#length - 1, offset + digits.length)]?.focus()
    if (this.value !== before) {
      this.emit("input", { value: this.value })
      if (this.value.length === this.#length) this.emit("change", { value: this.value })
    }
  }

  protected sync() {
    this.classList.add("hui-otp-field")
    setAttr(this, "role", "group")
    setAttr(this, "data-size", this.getAttribute("size"))
    defaultAttr(this, "aria-label", "Verification code")
    const disabled = this.flag("disabled") || this.flag("data-field-disabled")
    const invalid = this.getAttribute("aria-invalid") === "true"
    const labeled = Boolean(this.closest("hui-field")?.querySelector(".hui-field-label"))
    setFlag(this, "data-disabled", disabled)
    this.#active = Math.min(this.#active, this.#length - 1)
    this.#initial ??= this.value
    const inputs = this.#inputs
    let group = this.find("otp-field-group") ?? (inputs.length ? this : null)
    if (!group) {
      group = createPart("div", "otp-field-group")
      this.append(group)
    }
    while (inputs.length < this.#length) {
      const input = createPart("input", "otp-field-input")
      input.dataset.generated = "true"
      group.append(input)
      inputs.push(input)
    }
    for (const [index, input] of inputs.entries()) {
      input.hidden = index >= this.#length
      input.type = this.flag("mask") ? "password" : "text"
      input.inputMode = this.#alphanumeric ? "text" : "numeric"
      input.autocomplete = index === 0 ? "one-time-code" : "off"
      input.spellcheck = false
      input.enterKeyHint = index === this.#length - 1 ? "done" : "next"
      setAttr(input, "maxlength", index === 0 ? this.#length : null)
      input.disabled = disabled || input.hidden
      input.readOnly = this.flag("readonly")
      input.tabIndex = index === this.#active ? 0 : -1
      input.value = this.value[index] ?? ""
      if (index > 0 || !labeled) {
        const unit = labeled || this.#alphanumeric ? "Character" : "Digit"
        defaultAttr(input, "aria-label", `${unit} ${index + 1} of ${this.#length}`)
      }
      setAttr(input, "aria-invalid", invalid && !disabled ? "true" : null)
      setFlag(input, "data-invalid", invalid && !disabled)
      setAttr(input, "data-length", this.#length)
    }
    if (!this.#hidden) {
      this.#hidden = document.createElement("input")
      this.#hidden.type = "hidden"
      this.append(this.#hidden)
    }
    this.#hidden.disabled = disabled
    this.#hidden.name = this.getAttribute("name") ?? ""
    this.#hidden.value = this.value
  }
}

define("hui-otp-field", HuiOtpField)

declare global {
  interface HTMLElementTagNameMap { "hui-otp-field": HuiOtpField }
}
