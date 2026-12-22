import { HuiElement, createPart, define, ensureId, isRtl, nextByKey, setAttr, setFlag } from "./core"
import { icon } from "./icons"

const forwarded = ["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]

abstract class HuiCheckControl extends HuiElement {
  static observedAttributes = ["checked", "disabled", "name", "value", "required", "indeterminate", "readonly", ...forwarded]
  protected abstract readonly kind: "checkbox" | "switch" | "radio"
  #resetChecked: boolean | undefined
  #resetIndeterminate: boolean | undefined
  #nativeDisabled: boolean | undefined
  #nativeRequired: boolean | undefined
  #generated: HTMLInputElement | null = null
  #forwarded = new Set<string>()

  get checked() { return this.flag("checked") }
  set checked(value) { setFlag(this, "checked", value) }
  get disabled() { return this.flag("disabled") }
  set disabled(value) { setFlag(this, "disabled", value) }
  get indeterminate() { return this.flag("indeterminate") }
  set indeterminate(value) { setFlag(this, "indeterminate", value) }
  get value() { return this.getAttribute("value") ?? this.#input?.value ?? "on" }
  set value(value) { setAttr(this, "value", value) }

  get #input() {
    return this.#generated ?? this.querySelector<HTMLInputElement>("input")
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      if (event.target === this.#input && this.flag("readonly")) event.preventDefault()
    })
    this.listen(this, "change", (event) => {
      const input = this.#input
      if (event.target !== input || !input) return
      this.checked = input.checked
      this.indeterminate = input.indeterminate
      this.requestSync()
      event.stopPropagation()
      this.emit("change", { value: input.value, checked: input.checked })
    })
    this.listen(this.ownerDocument, "reset", (event) => {
      if ((this.kind === "radio" && this.closest("hui-radio-group")) || event.target !== this.#input?.form) return
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        if (this.#resetChecked !== undefined) this.checked = this.#resetChecked
        if (this.#resetIndeterminate !== undefined) this.indeterminate = this.#resetIndeterminate
        this.requestSync()
      })
    })
  }

  protected sync() {
    const visual = this.find(this.kind) ?? createPart(this.closest("label") ? "span" : "label", this.kind)
    if (!visual.parentElement) this.prepend(visual)
    let input = this.#input
    if (!input) {
      input = document.createElement("input")
      this.#generated = input
    }
    this.#resetChecked ??= this.hasAttribute("checked") ? this.checked : input.defaultChecked
    this.#resetIndeterminate ??= this.indeterminate
    if (this.#resetChecked && !input.classList.contains("hui-check-native")) this.checked = true
    input.classList.add("hui-check-native")
    input.type = this.kind === "radio" ? "radio" : "checkbox"
    if (this.kind === "switch") input.setAttribute("role", "switch")
    setAttr(input, "aria-readonly", this.flag("readonly") ? "true" : null)
    if (!input.isConnected) visual.prepend(input)
    if (input.parentElement !== visual) visual.prepend(input)
    if (this.hasAttribute("name") || input === this.#generated) input.name = this.getAttribute("name") ?? ""
    if (this.hasAttribute("value")) input.value = this.value
    this.#nativeDisabled ??= input.disabled
    this.#nativeRequired ??= input.required
    input.disabled = this.hasAttribute("disabled") ? this.disabled : this.#nativeDisabled
    input.required = this.hasAttribute("required") ? this.flag("required") : this.#nativeRequired
    const group = this.kind === "radio" ? this.closest("hui-radio-group") : null
    input.defaultChecked = group ? group.dataset.initialValue === this.value : this.#resetChecked
    input.checked = this.checked
    input.indeterminate = this.indeterminate
    for (const attribute of forwarded) {
      const value = this.getAttribute(attribute)
      if (value === null && !this.#forwarded.delete(attribute)) continue
      if (value !== null) this.#forwarded.add(attribute)
      setAttr(input, attribute, value)
      if (attribute === "aria-invalid") setFlag(visual, "data-invalid", value === "true")
    }
    // A label that points at the element names the input inside it.
    if (this.id) {
      for (const label of this.ownerDocument.querySelectorAll<HTMLLabelElement>(`label[for="${CSS.escape(this.id)}"]`)) {
        label.htmlFor = ensureId(input, this.kind)
      }
    }
    const part = this.kind === "switch" ? "switch-thumb" : `${this.kind}-indicator`
    let indicator = this.find(part)
    if (!indicator) {
      indicator = createPart("span", part)
      indicator.setAttribute("aria-hidden", "true")
      visual.append(indicator)
    }
    if (this.kind === "checkbox") {
      const state = this.indeterminate ? "mixed" : "checked"
      if (indicator.dataset.icon !== state) {
        indicator.dataset.icon = state
        const glyph = icon(state === "mixed" ? "minus" : "check", undefined, 3.25)
        const path = glyph.querySelector("path")
        path?.setAttribute("d", state === "mixed" ? "M6 12h12" : "M5.75 12.9 10 17.1 18.25 7.6")
        if (state === "checked") {
          path?.setAttribute("pathLength", "1")
          path?.classList.add("hui-checkbox-tick")
        }
        indicator.replaceChildren(glyph)
      }
      indicator.hidden = !this.checked && !this.indeterminate
    }
    for (const node of [visual, indicator]) {
      setFlag(node, "data-checked", this.checked)
      setFlag(node, "data-unchecked", !this.checked && !this.indeterminate)
      setFlag(node, "data-indeterminate", this.indeterminate)
      setFlag(node, "data-disabled", input.disabled)
      setFlag(node, "data-readonly", this.flag("readonly"))
    }
  }
}

/** Checkbox and switch wrappers preserve a real input for keyboard and form behavior. */
export class HuiCheckbox extends HuiCheckControl { protected readonly kind = "checkbox" }
export class HuiSwitch extends HuiCheckControl { protected readonly kind = "switch" }
export class HuiRadio extends HuiCheckControl { protected readonly kind = "radio" }

/** Disables a group's controls, and enables only those it disabled itself. */
function groupDisabled() {
  const changed = new Set<HuiCheckControl>()
  return (controls: HuiCheckControl[], disabled: boolean) => {
    if (disabled) {
      for (const control of controls) if (!control.disabled) {
        control.disabled = true
        changed.add(control)
      }
    } else {
      for (const control of changed) control.disabled = false
      changed.clear()
    }
  }
}

export class HuiRadioGroup extends HuiElement {
  static observedAttributes = ["name", "value", "disabled", "required", "data-orientation"]
  #disable = groupDisabled()

  get value() { return this.getAttribute("value") ?? "" }
  set value(value) { setAttr(this, "value", value) }

  get #radios() {
    return [...this.querySelectorAll("hui-radio")].filter(radio => radio.closest("hui-radio-group") === this)
  }

  get #inputs() {
    return this.#radios.flatMap(radio => {
      const input = radio.querySelector("input")
      return input ? [input] : []
    })
  }

  protected setup() {
    this.listen(this, "keydown", event => {
      if (this.hasAttribute("name") || !(event.target instanceof HTMLInputElement)) return
      const inputs = this.#inputs
      if (!inputs.includes(event.target)) return
      const next = nextByKey(event, inputs, event.target, { orientation: "both", rtl: isRtl(this) })
      if (!next) return
      event.preventDefault()
      next.focus({ preventScroll: true })
      next.click()
    })
    this.listen(this, "change", (event) => {
      if (!(event.target instanceof HuiRadio) || event.target.closest("hui-radio-group") !== this) return
      event.stopImmediatePropagation()
      this.value = event.target.value
      this.emit("change", { value: this.value })
    })
    this.listen(this.ownerDocument, "reset", (event) => {
      if (event.target !== this.closest("form")) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.value = this.getAttribute("data-initial-value") ?? ""
      })
    })
  }

  protected sync() {
    setAttr(this, "role", "radiogroup")
    setAttr(this, "aria-orientation", this.dataset.orientation === "horizontal" ? "horizontal" : "vertical")
    this.classList.add("hui-radio-group")
    const radios = this.#radios
    if (!this.hasAttribute("data-initial-value")) {
      setAttr(this, "data-initial-value", this.value || radios.find(radio => radio.checked || radio.querySelector("input")?.defaultChecked)?.value || "")
      if (!this.hasAttribute("value")) this.value = this.dataset.initialValue ?? ""
    }
    for (const radio of radios) {
      for (const attribute of ["name", "required"]) {
        if (this.hasAttribute(attribute)) setAttr(radio, attribute, this.getAttribute(attribute))
      }
      radio.checked = radio.value === this.value
    }
    this.#disable(radios, this.flag("disabled"))
    if (!this.hasAttribute("name")) {
      const inputs = this.#inputs
      const active = inputs.find(input => !input.matches(":disabled") && input.value === this.value)
        ?? inputs.find(input => !input.matches(":disabled"))
      for (const input of inputs) input.tabIndex = input === active ? 0 : -1
    }
  }
}

define("hui-checkbox", HuiCheckbox)
define("hui-switch", HuiSwitch)
define("hui-radio", HuiRadio)
define("hui-radio-group", HuiRadioGroup)

declare global {
  interface HTMLElementTagNameMap {
    "hui-checkbox": HuiCheckbox
    "hui-switch": HuiSwitch
    "hui-radio": HuiRadio
    "hui-radio-group": HuiRadioGroup
  }
}

/** Named checkbox group with a select-all checkbox marked data-select-all. */
export class HuiCheckboxGroup extends HuiElement {
  static observedAttributes = ["name", "disabled"]
  #disable = groupDisabled()

  get #boxes() {
    return [...this.querySelectorAll("hui-checkbox")].filter(box => box.closest("hui-checkbox-group") === this)
  }

  get #subgroups() {
    return [...this.querySelectorAll<HuiCheckboxGroup>("hui-checkbox-group[data-parent-value]")]
      .filter(group => group.parentElement?.closest("hui-checkbox-group") === this)
  }

  get #options() {
    return this.#boxes.filter(box => !box.hasAttribute("data-select-all"))
  }

  get #checkable(): HuiCheckbox[] {
    return [
      ...this.#options.filter(box => !box.disabled),
      ...this.#subgroups.flatMap(group => group.#checkable),
    ]
  }

  get #allChecked() {
    const boxes = this.#checkable
    return boxes.length > 0 && boxes.every(box => box.checked)
  }

  get value() {
    return [
      ...this.#options.filter(box => box.checked).map(box => box.value),
      ...this.#subgroups.filter(group => group.#allChecked).map(group => group.dataset.parentValue!),
    ]
  }

  set value(values) {
    for (const box of this.#options) box.checked = values.includes(box.value)
    for (const group of this.#subgroups) group.#setAll(values.includes(group.dataset.parentValue!))
    this.requestSync()
  }

  #setAll(checked: boolean) {
    for (const box of this.#options) if (!box.disabled) box.checked = checked
    for (const group of this.#subgroups) group.#setAll(checked)
    this.requestSync()
  }

  protected setup() {
    this.listen(this, "change", event => {
      const target = event.target
      const ownBox = target instanceof HuiCheckbox && this.#boxes.includes(target)
      const subgroup = target instanceof HuiCheckboxGroup && this.#subgroups.includes(target)
      if (!ownBox && !subgroup) return
      event.stopImmediatePropagation()
      if (ownBox && target.hasAttribute("data-select-all")) this.#setAll(target.checked)
      this.requestSync()
      this.emit("change", { value: this.value })
    })
    this.listen(this.ownerDocument, "reset", (event) => {
      if (event.target === this.closest("form")) setTimeout(() => this.requestSync(), 0)
    })
  }

  protected sync() {
    this.classList.add("hui-checkbox-group")
    setAttr(this, "role", "group")
    const checked = this.#allChecked
    const partial = !checked && this.#checkable.some(box => box.checked)
    for (const box of this.#boxes) {
      if (box.hasAttribute("data-select-all")) {
        box.checked = checked
        box.indeterminate = partial
      } else if (this.hasAttribute("name")) {
        setAttr(box, "name", this.getAttribute("name"))
      }
    }
    this.#disable(this.#boxes, this.flag("disabled"))
  }
}

define("hui-checkbox-group", HuiCheckboxGroup)

declare global {
  interface HTMLElementTagNameMap { "hui-checkbox-group": HuiCheckboxGroup }
}
