import { HuiElement, define, ensureId, setAttr, setFlag } from "./core"

type NativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** Elements that own the name, and some the disabled state, of the control inside them. */
const DISABLED_HOSTS = "hui-checkbox, hui-switch, hui-slider, hui-number-field"
const NAMED_HOSTS = `${DISABLED_HOSTS}, hui-otp-field, hui-combobox, hui-autocomplete`

/** Connects a native control to its label, description, and validation message. */
export class HuiField extends HuiElement {
  static observedAttributes = ["invalid", "name", "disabled"]
  #initial: string | undefined
  #touched = false
  #messages = new WeakSet<Node>()
  #disabledControl: HTMLElement | null = null

  get #select() {
    const select = this.querySelector("hui-select")
    return select?.closest("hui-field") === this ? select : null
  }
  get #focusTarget() { return this.#select?.querySelector<HTMLButtonElement>(".hui-select-trigger") ?? this.#control }

  get #control() {
    const control = this.find<NativeControl>("field-control")
      ?? this.querySelector<NativeControl>(".hui-combobox-input, .hui-autocomplete-input, .hui-number-field-input, .hui-otp-field-input, .hui-slider-input, input.hui-input, .hui-textarea, select.hui-native-select")
      ?? this.#select?.querySelector<HTMLSelectElement>(":scope > select")
    if (control) return control
    const checkbox = this.querySelector<HTMLInputElement>("hui-checkbox input, hui-switch input")
    const group = checkbox?.closest("hui-checkbox-group")
    return group && this.contains(group) ? null : checkbox
  }

  protected setup() {
    this.listen(this, "input", () => this.requestSync())
    this.listen(this, "change", () => this.requestSync())
    this.listen(this, "focusin", () => this.requestSync())
    this.listen(this, "focusout", (event) => {
      if (event.target === this.#focusTarget) this.#touched = true
      this.requestSync()
    })
    this.listen(this, "invalid", (event) => {
      if (event.target === this.#control) this.#touched = true
      this.requestSync()
    }, { capture: true })
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#control?.form) return
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        this.#touched = false
        this.requestSync()
      })
    })
  }

  protected sync() {
    this.classList.add("hui-field")
    const select = this.#select
    const control = this.#control
    const target = this.#focusTarget
    if (!target) return
    const selection = select?.value
    const nativeValue = control instanceof HTMLInputElement && control.type === "checkbox" && !control.checked ? "" : control?.value
    const value = Array.isArray(selection) ? (selection.length ? JSON.stringify(selection) : "") : selection ?? nativeValue ?? ""
    this.#initial ??= value
    const label = this.find<HTMLLabelElement>("field-label")
    if (label) label.htmlFor = ensureId(target, "field-control")
    const description = this.find("field-description")
    const errors = this.findAll("field-error")
    const name = this.getAttribute("name")
    const otp = control?.closest("hui-otp-field")
    const fieldDisabled = this.flag("disabled")
    if (select && name && !select.hasAttribute("name")) setAttr(select, "name", name)
    const host = control?.closest<HTMLElement>(NAMED_HOSTS)
    if (control && name && !select && !control.name) {
      if (!host) control.name = name
      else if (!host.hasAttribute("name")) setAttr(host, "name", name)
    }
    setFlag(otp, "data-field-disabled", fieldDisabled)
    const disableTarget = host?.matches(DISABLED_HOSTS) ? host
      : control?.matches(".hui-field-control,.hui-input,.hui-textarea,.hui-native-select") ? control : null
    if (this.#disabledControl && (!fieldDisabled || this.#disabledControl !== disableTarget)) {
      setFlag(this.#disabledControl, "disabled", false)
      this.#disabledControl = null
    }
    if (fieldDisabled && disableTarget && (!disableTarget.hasAttribute("disabled") || disableTarget.getAttribute("disabled") === "false")) {
      setFlag(disableTarget, "disabled", true)
      this.#disabledControl = disableTarget
    }
    const validity = control?.validity
    const disabled = fieldDisabled || (select?.disabled ?? target.matches(":disabled"))
    if (select && target.matches(":disabled") !== disabled) select.requestSync()
    setFlag(label, "data-disabled", disabled)
    const invalid = this.hasAttribute("invalid") ? this.flag("invalid") : this.#touched && validity?.valid === false
    const visibleErrors = errors.filter(error => {
      const match = error.dataset.match
      return invalid && (!match || (validity && match in validity && validity[match as keyof ValidityState]))
    })
    // An empty error shows the browser's message. Any other text belongs to the page.
    for (const error of errors) {
      const text = error.firstChild
      const ours = text !== null && this.#messages.has(text)
      if (text && !ours) continue
      const message = visibleErrors.includes(error) ? control?.validationMessage ?? "" : ""
      if (error.textContent === message) continue
      error.textContent = message
      if (error.firstChild) this.#messages.add(error.firstChild)
    }
    const descriptions = [description, ...visibleErrors].flatMap(part => part ? [ensureId(part, "field-description")] : [])
    if (descriptions.length || errors.length) setAttr(target, "aria-describedby", descriptions.join(" ") || null)
    setAttr(target, "aria-invalid", invalid && !disabled ? "true" : null)
    setAttr(otp, "aria-invalid", invalid ? "true" : null)
    const checkbox = control?.closest(".hui-checkbox, .hui-switch")
    for (const node of [this, target, checkbox, this.find("field-control-wrapper")]) {
      setFlag(node, "data-invalid", invalid)
      setFlag(node, "data-disabled", disabled)
      setFlag(node, "data-dirty", value !== this.#initial)
      setFlag(node, "data-touched", this.#touched)
      setFlag(node, "data-filled", Boolean(value))
      setFlag(node, "data-focused", target === this.ownerDocument.activeElement)
    }
    for (const error of errors) error.hidden = !visibleErrors.includes(error)
  }
}

define("hui-field", HuiField)

declare global {
  interface HTMLElementTagNameMap { "hui-field": HuiField }
}
