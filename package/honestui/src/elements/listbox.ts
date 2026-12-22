import { createPart, createTypeahead, defaultAttr, ensureId, isDisabled, nextByKey, setAttr, setFlag } from "./core"
import { icon } from "./icons"
import { HuiPopupElement } from "./popup"

type Value = string | string[]
// A text-based leading icon (for example an initial) is decorative. Use the
// same label for filtering, keyboard typeahead and the selected value.
const labelOf = (item: HTMLElement) =>
  item.dataset.label ?? (item.querySelector(".hui-select-item-text") ?? item).textContent?.trim() ?? ""
const valueOf = (item: HTMLElement) => item.dataset.value ?? labelOf(item)

/** Shared listbox behavior for Select, Combobox, and Autocomplete. */
export abstract class HuiListbox extends HuiPopupElement {
  static observedAttributes = [
    ...HuiPopupElement.observedAttributes, "value", "multiple", "disabled", "name", "placeholder",
    "required", "readonly", "size", "variant", "autocomplete", "limit", "mode",
  ]
  protected readonly editable: boolean = false
  protected readonly inline: boolean = false
  protected readonly placement = { side: "bottom", align: "start", sideOffset: 6 } as const
  #active: HTMLElement | null = null
  #initialValue: string | null | undefined
  #native: HTMLSelectElement | null = null
  #nativeSource: HTMLSelectElement | null = null
  #nativeDisabled = false
  #nativeRequired = false
  #builtValue: HTMLElement | null = null
  #builtField: HTMLElement | null = null
  #builtSearch: HTMLInputElement | null = null
  #searchResize: ResizeObserver | undefined
  #placeholderOverride: { input: HTMLInputElement; original: string | null } | null = null
  #chipsKey = ""
  #chipsPlaceholder: string | null | undefined
  #matchCount: number | undefined
  #visibleCount: number | undefined
  #query = ""
  #completion = ""
  #reported: Value | undefined
  #filterOption: ((query: string, item: HTMLElement) => boolean) | null = null
  #openingKey: "ArrowDown" | "ArrowUp" | null = null
  #typeahead = createTypeahead(() => this.#visible, item => {
    if (this.open) this.#highlight(item)
    else this.#commit(item, false)
  }, labelOf)

  get filter() { return this.#filterOption }
  set filter(value) {
    this.#filterOption = value
    this.requestSync()
  }

  get multiple() { return this.flag("multiple") }
  set multiple(value) { setFlag(this, "multiple", value) }
  get disabled() {
    const field = this.closest("hui-field")
    return (field?.hasAttribute("disabled") && field.getAttribute("disabled") !== "false")
      || (this.hasAttribute("disabled") ? this.flag("disabled") : this.#nativeDisabled)
  }
  set disabled(value) { setFlag(this, "disabled", value) }

  get value(): Value {
    const value = this.getAttribute("value") ?? ""
    if (!this.multiple) return value
    try {
      const values: unknown = JSON.parse(value)
      if (Array.isArray(values)) return values.filter((item): item is string => typeof item === "string")
    } catch {
      // A scalar attribute is also a valid initial selection.
    }
    return value ? [value] : []
  }

  set value(value) {
    setAttr(this, "value", Array.isArray(value) ? JSON.stringify(value) : value)
  }

  get #selected() {
    const value = this.value
    return Array.isArray(value) ? value : value ? [value] : []
  }

  get #inlineCompletion() { return this.family === "autocomplete" && this.getAttribute("mode") === "both" }

  get #readOnly() { return this.family === "select" && this.flag("readonly") }

  get #autoHighlight() {
    return this.hasAttribute("auto-highlight") ? this.flag("auto-highlight") : this.editable || !!this.#search
  }

  get #items() { return this.findAll(this.partName("item")) }
  get #visible() { return this.#items.filter(item => !item.hidden && !isDisabled(item)) }
  get #input() { return this.find<HTMLInputElement>(this.partName("input")) }
  get #list() { return this.find(this.partName("list")) }
  get #search() {
    if (this.family !== "select") return null
    // The published part is select-search. Keep accepting earlier hand-written markup.
    return this.find<HTMLInputElement>("select-search") ?? this.find<HTMLInputElement>("select-search-input")
  }
  get #controller() { return this.editable ? this.#input : this.trigger }
  // A search input inside a picker is transient. The button owns the value,
  // anchors the popup and receives focus again when it closes.
  get #picker() {
    return this.family === "combobox" && this.popup?.contains(this.#input) ? this.trigger : null
  }

  protected get anchor() {
    return this.#picker ?? this.find(this.partName("chips")) ?? this.find(this.partName("field")) ?? this.find(this.partName("control")) ?? this.#controller
  }

  protected positionOptions() {
    const placement = super.positionOptions()
    const viewport = this.find(this.partName("viewport"))
    if (!viewport || !this.positioner) return placement
    const overflow = Math.max(0, viewport.scrollHeight - viewport.clientHeight)
    return { ...placement, contentHeight: this.positioner.offsetHeight + overflow }
  }

  protected insideElements() {
    return [...super.insideElements(), this.anchor]
  }

  protected setup() {
    this.listen(this, "click", event => {
      if (this.disabled || this.#readOnly) return
      const item = this.closestPart(event.target, this.partName("item"))
      if (item && !isDisabled(item)) {
        this.#commit(item)
        return
      }
      const remove = this.closestPart(event.target, this.partName("chip-remove"))
      if (remove && this.multiple && remove.hasAttribute("data-value")) {
        this.#removeValue(remove.dataset.value ?? "")
        return
      }
      if (this.closestPart(event.target, this.partName("clear"))) {
        this.value = this.multiple ? [] : ""
        this.#query = ""
        this.#completion = ""
        if (this.#input) this.#input.value = ""
        this.#report()
        this.#input?.focus()
      } else if (this.closestPart(event.target, this.partName("trigger"))) {
        if (this.editable && !this.#picker) this.#input?.focus()
        if (!this.open && !this.editable && event.detail === 0) this.#openingKey = "ArrowDown"
        this.request(!this.open, "trigger")
      } else if (event.target === this.#input && this.flag("open-on-input-click")) {
        this.request(true, "input")
      }
    })
    this.listen(this, "pointermove", event => {
      const item = this.closestPart(event.target, this.partName("item"))
      if (item && !isDisabled(item) && item !== this.#active) this.#highlight(item, false)
    })
    this.listen(this, "pointerdown", event => {
      if (this.closestPart(event.target, this.partName("item")) && (this.editable || this.#search)) event.preventDefault()
    })
    this.listen(this, "input", event => {
      if (event.target !== this.#input && event.target !== this.#search) return
      const input = event.target as HTMLInputElement
      if (input === this.#input && this.family === "autocomplete") this.value = input.value
      this.#completion = ""
      this.#query = input.value
      if (!this.inline) this.request(true, "input")
      this.#filter()
    })
    this.listen(this, "focusin", event => {
      if (event.target === this.#input) this.#reported = this.value
    })
    // A committed edit of the free text reads like a picked suggestion: one
    // `change` from the element, with its value.
    this.listen(this, "change", event => {
      if (this.family !== "autocomplete" || event.target !== this.#input) return
      event.stopPropagation()
      if (this.#reported !== this.value) this.#report()
    })
    this.listen(this, "keydown", event => this.#keydown(event))
    this.listen(this, "invalid", event => {
      if (event.target !== this.#native) return
      event.preventDefault()
      const field = this.#picker ?? this.#controller
      field?.focus()
      setAttr(field, "aria-invalid", "true")
    }, { capture: true })
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#native?.form) return
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setAttr(this, "value", this.#initialValue ?? null)
        this.#query = ""
        this.#completion = ""
        this.requestSync()
      })
    })
  }

  protected teardown() {
    this.#searchResize?.disconnect()
    super.teardown()
  }

  #keydown(event: KeyboardEvent) {
    if (this.disabled || this.#readOnly || event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
    const open = this.open || this.inline
    const input = event.target instanceof HTMLInputElement
    if (input && event.target === this.#input && this.multiple && event.key === "Backspace" && !this.#input?.value) {
      this.#removeValue(this.#selected.at(-1))
      return
    }
    if (event.key === "Tab" && !this.inline) {
      this.request(false, "tab")
      return
    }
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      this.#openingKey = event.key
      if (!this.request(true, "keyboard")) this.#openingKey = null
      return
    }
    if (open) {
      const next = input && ["Home", "End"].includes(event.key) ? null
        : nextByKey(event, this.#visible, this.#active, { orientation: "vertical", loop: false })
      if (next) {
        event.preventDefault()
        this.#highlight(next)
      } else if (this.#active && (event.key === "Enter" || (!input && event.key === " "))) {
        event.preventDefault()
        this.#commit(this.#active)
      } else if (event.key === "Enter" && event.target === this.#search) {
        // A query with no match is never a value or a form submission.
        event.preventDefault()
      } else if (!input && this.#typeahead.handle(event, this.#active)) event.preventDefault()
    } else if (!input && this.#typeahead.handle(event, this.#items.find(item => this.#selected.includes(valueOf(item))) ?? null)) {
      event.preventDefault()
    }
  }

  #report() {
    this.#reported = this.value
    this.emit("change", { value: this.value })
  }

  #removeValue(value: string | undefined) {
    if (value === undefined) return
    this.value = this.#selected.filter(entry => entry !== value)
    this.#syncValue()
    this.#input?.focus()
    this.#report()
  }

  #commit(item: HTMLElement, closing = true) {
    const value = valueOf(item)
    if (!this.emit("select", { value, item }, true)) return
    const values = this.#selected
    this.value = this.multiple ? values.includes(value) ? values.filter(entry => entry !== value) : [...values, value] : value
    this.#query = ""
    this.#completion = ""
    if (this.#input) this.#input.value = this.multiple || this.#picker ? "" : labelOf(item)
    const search = this.#search
    if (search) search.value = ""
    this.#syncValue()
    this.#report()
    if (closing && !this.multiple && !this.inline) this.request(false, "select")
  }

  #highlight(item: HTMLElement | null, scroll = true) {
    this.#active = item
    for (const option of this.#items) setFlag(option, "data-highlighted", option === item)
    const target = this.#search ?? this.#controller
    setAttr(target, "aria-activedescendant", item ? ensureId(item, this.partName("item")) : null)
    const input = this.#input
    if (this.#inlineCompletion && scroll && item && input) {
      this.#completion = labelOf(item)
      input.value = this.#completion
    }
    if (scroll) item?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  #filter() {
    const query = this.#query.trim().toLocaleLowerCase()
    setFlag(this.popup, "data-filtered", Boolean(this.#query))
    const items = this.#items
    const matches = items.filter(item => {
      if (this.filter) return this.filter(this.#query, item)
      return labelOf(item).toLocaleLowerCase().includes(query) ||
        (this.family === "select" && valueOf(item).toLocaleLowerCase().includes(query))
    })
    const limit = Number(this.getAttribute("limit") ?? Infinity)
    const visible = new Set(matches.slice(0, Number.isNaN(limit) ? Infinity : Math.max(0, limit)))
    for (const item of items) item.hidden = !visible.has(item)
    for (const group of this.findAll(this.partName("group"))) {
      group.hidden = !group.querySelector(`.hui-${this.partName("item")}:not([hidden])`)
      const separator = group.nextElementSibling
      if (separator instanceof HTMLElement && separator.classList.contains(`hui-${this.partName("separator")}`)) separator.hidden = group.hidden
    }
    const empty = this.find(this.partName("empty"))
    const results = visible.size
    if (empty) empty.hidden = results > 0
    setFlag(this.popup, "data-empty", results === 0)
    const status = this.find(this.partName("status"))
    const message = results === 1 ? "1 result" : `${results} results`
    if (status && !status.hasAttribute("data-manage-status") && status.textContent !== message) status.textContent = message
    if (this.#matchCount !== matches.length || this.#visibleCount !== results) {
      this.#matchCount = matches.length
      this.#visibleCount = results
      this.emit("filter", { count: matches.length, visible: results })
    }
    if (this.open || this.inline) {
      const active = this.#active && this.#visible.includes(this.#active) ? this.#active : null
      this.#highlight(active ?? (this.#autoHighlight ? this.#visible[0] ?? null : null), false)
    }
  }

  #nativeOptions(source: HTMLSelectElement) {
    if (source === this.#nativeSource) return
    this.#nativeSource = source
    this.#nativeDisabled = source.disabled
    this.#nativeRequired = source.required
    if (source.multiple && !this.hasAttribute("multiple")) this.multiple = true
    if (!this.hasAttribute("value")) {
      this.value = source.multiple ? [...source.selectedOptions].map(option => option.value) : source.value
    }
    const toItem = (option: HTMLOptionElement) => {
      const item = createPart("div", this.partName("item"))
      item.dataset.value = option.value
      item.textContent = option.label
      setFlag(item, "data-disabled", option.disabled || Boolean(option.closest("optgroup")?.disabled))
      return item
    }
    for (const child of source.children) {
      if (child instanceof HTMLOptionElement) this.append(toItem(child))
      if (child instanceof HTMLOptGroupElement) {
        const group = createPart("div", this.partName("group"))
        const label = createPart("div", this.partName("label"))
        label.textContent = child.label
        group.append(label, ...[...child.querySelectorAll("option")].map(toItem))
        this.append(group)
      }
    }
  }

  #makeStructure() {
    const native = [...this.children].find((child): child is HTMLSelectElement => child instanceof HTMLSelectElement && (child !== this.#native || child === this.#nativeSource))
    if (native && !this.editable) this.#nativeOptions(native)
    const popup = this.popup ?? createPart("div", this.partName(this.popupPart))
    if (!popup.parentElement) this.append(popup)
    const list = this.#list ?? (this.inline ? popup : createPart("div", this.partName("list")))
    if (!list.parentElement) popup.append(list)

    const parts = ["item", "group", "label", "separator", "group-label"]
    for (const part of parts) {
      for (const child of this.findAll(this.partName(part))) {
        if (!popup.contains(child) && !parts.some(name => child.parentElement?.closest(`.hui-${this.partName(name)}`))) list.append(child)
      }
    }

    if (this.editable && !this.#input) {
      const input = createPart("input", this.partName("input"))
      input.type = "text"
      input.autocomplete = "off"
      if (this.family === "command") {
        input.type = "search"
        this.#builtField = createPart("div", "command-input-container")
        const field = createPart("div", "command-input-field")
        const leading = createPart("span", "command-input-leading-icon")
        leading.setAttribute("aria-hidden", "true")
        leading.append(icon("search"))
        field.append(leading, input)
        this.#builtField.append(field)
      } else {
        this.#builtField = createPart("div", this.partName("field"))
        const control = createPart("span", this.partName("control"))
        control.append(input)
        this.#builtField.append(control)
      }
      popup.before(this.#builtField)
      if (this.family !== "command") {
        for (const [part, glyph, label] of [
          ["trigger", "chevron-down", "Show options"], ["clear", "x", "Clear selection"],
        ] as const) {
          const button = createPart("button", this.partName(part))
          button.type = "button"
          button.setAttribute("aria-label", label)
          button.append(icon(glyph))
          this.#builtField.append(button)
        }
      }
    } else if (!this.editable) {
      let trigger = this.trigger
      if (!trigger) {
        trigger = createPart("button", this.partName("trigger"))
        popup.before(trigger)
      }
      const authoredValue = this.find(this.partName("value"))
      if (!authoredValue) {
        this.#builtValue = createPart("span", this.partName("value"))
        trigger.prepend(this.#builtValue)
        trigger.append(icon("chevron-down", this.partName("trigger-icon")))
      } else if (authoredValue.hasAttribute("data-manage-value")) {
        this.#builtValue = authoredValue
      } else if (this.#builtValue !== authoredValue) {
        this.#builtValue = null
      }
      if (this.flag("autocomplete") && !this.#search) {
        const search = createPart("input", "select-search")
        search.classList.add("hui-select-search-input")
        search.size = 12
        search.autocomplete = "off"
        search.placeholder = "Search…"
        this.#builtSearch = search
        popup.prepend(search)
      } else if (!this.flag("autocomplete") && this.#builtSearch) {
        if (this.#builtSearch === this.ownerDocument.activeElement) trigger.focus({ preventScroll: true })
        this.#builtSearch.remove()
        this.#builtSearch = null
        this.#query = ""
        setAttr(trigger, "aria-haspopup", null)
        setAttr(popup, "role", null)
      }
    }
    if ((this.editable || this.flag("autocomplete")) && !this.find(this.partName("empty")) &&
      !this.find(this.partName("status"))?.hasAttribute("data-manage-status")) {
      const empty = createPart("div", this.partName("empty"))
      empty.setAttribute("role", "status")
      empty.textContent = "No options found."
      if (list === popup) popup.prepend(empty)
      else list.before(empty)
    }
    return { popup, list }
  }

  #syncChips(selected: string[], labels: string[]) {
    const input = this.#input
    if (!input || this.family !== "combobox") return
    const authored = this.#builtField ? null : this.find(this.partName("chips"))
    const control = authored ?? (this.#builtField ? this.find(this.partName("control")) : null)
    if (!control?.contains(input)) return
    if (authored) {
      if (this.#chipsPlaceholder === undefined) this.#chipsPlaceholder = input.getAttribute("placeholder")
      setAttr(input, "placeholder", selected.length ? null : this.#chipsPlaceholder)
    } else control.classList.toggle("hui-combobox-chips", this.multiple)
    const key = JSON.stringify(this.multiple ? [selected, labels] : [])
    if (key === this.#chipsKey) return
    this.#chipsKey = key
    for (const chip of control.querySelectorAll(":scope > .hui-combobox-chip")) chip.remove()
    if (!this.multiple) return
    for (const [index, value] of selected.entries()) {
      const chip = createPart("span", "combobox-chip")
      chip.dataset.slot = "combobox-chip"
      chip.setAttribute("aria-label", labels[index])
      const label = createPart("span", "combobox-chip-label")
      label.textContent = labels[index]
      const remove = createPart("button", "combobox-chip-remove")
      remove.type = "button"
      remove.dataset.value = value
      remove.setAttribute("aria-label", `Remove ${labels[index]}`)
      remove.append(icon("x"))
      chip.append(label, remove)
      input.before(chip)
    }
  }

  #syncValue() {
    const selected = this.#selected
    for (const item of this.#items) {
      const active = selected.includes(valueOf(item))
      setFlag(item, "data-selected", active)
      setAttr(item, "aria-selected", String(active))
      setAttr(item, "aria-disabled", isDisabled(item) ? "true" : null)
      const multipleSelect = this.family === "select" && this.multiple
      let box = item.querySelector<HTMLElement>(".hui-select-item-checkbox")
      if (multipleSelect) {
        if (!box) {
          box = createPart("span", "select-item-checkbox")
          box.setAttribute("aria-hidden", "true")
          box.append(icon("check", "select-item-checkbox-indicator"))
          item.prepend(box)
        }
        box.hidden = false
        setFlag(box, "data-checked", active)
        setFlag(box, "data-unchecked", !active)
        setFlag(box, "data-disabled", isDisabled(item))
        setFlag(box.firstElementChild, "hidden", !active)
      } else {
        if (box) box.hidden = true
        if (!this.editable && active && !item.querySelector(`.hui-${this.partName("item-indicator")}`)) {
          item.append(icon("check", this.partName("item-indicator")))
        }
      }
      const check = item.querySelector<HTMLElement>(`.hui-${this.partName("item-indicator")}`)
      if (check) check.style.display = active && !multipleSelect ? "" : "none"
    }
    const options = selected.map(value => this.#items.find(item => valueOf(item) === value))
    const labels = selected.map((value, index) => {
      const option = options[index]
      return option ? labelOf(option) : value
    })
    const label = labels.join(", ")
    const display = this.#builtValue ?? this.find(this.partName("value"))
    if (this.#builtValue && this.multiple && labels.length) {
      const key = JSON.stringify(labels)
      if (this.#builtValue.dataset.chips !== key) {
        this.#builtValue.dataset.chips = key
        this.#builtValue.replaceChildren(...labels.map((text, index) => {
          const chip = createPart("span", "select-value-chip")
          const glyph = options[index]?.querySelector(".hui-select-item-icon")
          if (glyph) {
            const iconWrapper = createPart("span", "select-value-chip-icon")
            iconWrapper.setAttribute("aria-hidden", "true")
            iconWrapper.append(...[...glyph.childNodes].map(node => node.cloneNode(true)))
            chip.append(iconWrapper)
          }
          chip.append(text)
          return chip
        }))
      }
    } else {
      if (this.#builtValue?.dataset.chips !== undefined) {
        delete this.#builtValue.dataset.chips
        this.#builtValue.replaceChildren()
      }
      const text = label || this.getAttribute("placeholder") || display?.dataset.placeholderText || ""
      const glyph = !this.multiple && options[0]?.querySelector(".hui-select-item-icon")
      if (display && selected.length && !this.multiple && (this.#builtValue || display.hasAttribute("data-manage-value"))) {
        const content = createPart("span", "select-value-content")
        content.dataset.slot = "select-value-content"
        if (glyph) {
          const leading = createPart("span", "select-value-icon")
          leading.dataset.slot = "select-value-icon"
          leading.setAttribute("aria-hidden", "true")
          leading.append(...[...glyph.childNodes].map(node => node.cloneNode(true)))
          content.append(leading)
        }
        content.append(text)
        if (!display.firstChild?.isEqualNode(content)) display.replaceChildren(content)
      } else if (display && (!display.children.length || display.firstElementChild?.matches(".hui-select-value-content"))) {
        if (display.textContent !== text || display.children.length) display.textContent = text
      }
    }
    setFlag(display, "data-placeholder", !selected.length)
    this.#syncChips(selected, labels)
    if (this.#input && (this.#completion || !this.#query)) {
      this.#input.value = this.#completion || (this.multiple || this.#picker ? "" : label)
    }
    const clear = this.find<HTMLButtonElement>(this.partName("clear"))
    if (clear && this.family === "autocomplete") {
      clear.hidden = !this.#input?.value || this.disabled
      setFlag(clear, "data-visible", !clear.hidden)
    } else if (clear && this.family === "combobox") {
      const built = this.#builtField?.contains(clear)
      clear.hidden = (built && this.multiple) || !selected.length || this.disabled
      setFlag(clear, "data-visible", !clear.hidden)
      const trigger = this.trigger
      if (built && trigger && this.#builtField?.contains(trigger)) trigger.hidden = !clear.hidden
    }
    this.#syncForm(selected)
  }

  #syncForm(values: string[]) {
    const name = this.getAttribute("name") ?? this.#nativeSource?.name ?? ""
    const required = this.hasAttribute("required") ? this.flag("required") : this.#nativeRequired
    if (!name && !required && !this.#nativeSource && !this.#native) return
    if (!this.#native) {
      this.#native = this.#nativeSource ?? document.createElement("select")
      this.#native.classList.add("hui-check-native")
      this.#native.setAttribute("aria-hidden", "true")
      this.#native.tabIndex = -1
      if (!this.#native.parentElement) this.append(this.#native)
    }
    const control = this.#native
    control.name = name
    control.disabled = this.disabled
    control.required = required
    control.multiple = this.multiple
    if (control !== this.#nativeSource) {
      const options = [...new Set(["", ...values, ...this.#items.map(valueOf)])]
      if (options.join("\u0000") !== [...control.options].map(option => option.value).join("\u0000")) {
        control.replaceChildren(...options.map(value => new Option(value, value)))
      }
    }
    if (control.multiple) {
      for (const option of control.options) option.selected = values.includes(option.value)
    } else control.value = values[0] ?? ""
    const field = this.#picker ?? this.#controller
    if (control.validity.valid && !field?.hasAttribute("data-invalid")) setAttr(field, "aria-invalid", null)
  }

  protected sync() {
    const { list } = this.#makeStructure()
    this.#initialValue ??= this.getAttribute("value") ?? ""
    setFlag(this, "data-multiple", this.multiple)
    if (this.family === "select") setFlag(this, "data-autocomplete", !!this.#search)
    setAttr(list, "role", "listbox")
    setAttr(list, "aria-multiselectable", this.multiple ? "true" : null)
    if (!this.inline) {
      for (const part of ["empty", "status"]) defaultAttr(this.find(this.partName(part)), "role", "status")
    }
    for (const separator of this.findAll(this.partName("separator"))) {
      defaultAttr(separator, "aria-hidden", "true")
    }
    for (const group of this.findAll(this.partName("group"))) {
      setAttr(group, "role", "group")
      const label = group.querySelector(`.hui-${this.partName("label")}, .hui-${this.partName("group-label")}`)
      if (label) setAttr(group, "aria-labelledby", ensureId(label, this.partName("group-label")))
    }
    for (const item of this.#items) {
      setAttr(item, "role", "option")
      item.tabIndex = -1
      ensureId(item, this.partName("item"))
    }
    this.#syncValue()
    if (this.inline) this.syncTrigger(this.popup!, true)
    else super.sync()
    this.#filter()
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    if (!this.inline) super.syncTrigger(popup, open)
    const controller = this.#controller
    if (!controller) return
    const picker = this.#picker
    if (picker) {
      setAttr(picker, "aria-haspopup", "dialog")
      setAttr(popup, "role", "dialog")
      if (picker instanceof HTMLButtonElement) picker.disabled = this.disabled
    }
    setAttr(controller, "role", "combobox")
    setAttr(controller, "aria-expanded", String(open))
    const search = this.#search
    const listId = ensureId(this.#list ?? popup, this.partName("list"))
    setAttr(controller, "aria-controls", search ? ensureId(popup, this.partName(this.popupPart)) : listId)
    if (search) {
      setAttr(controller, "aria-haspopup", "dialog")
      setAttr(popup, "role", "dialog")
      defaultAttr(popup, "aria-label", this.getAttribute("aria-label") ?? "Choose an option")
      setAttr(search, "role", "combobox")
      setAttr(search, "aria-expanded", String(open))
      setAttr(search, "aria-controls", listId)
      setAttr(search, "aria-autocomplete", "list")
      defaultAttr(search, "aria-label", "Filter options")
      defaultAttr(this.#list, "aria-label", popup.getAttribute("aria-label") ?? "Options")
    }
    setAttr(controller, "aria-readonly", this.#readOnly ? "true" : null)
    setFlag(controller, "data-readonly", this.#readOnly)
    setFlag(controller, "data-disabled", this.disabled)
    setAttr(controller, "aria-autocomplete", this.editable ? this.#inlineCompletion ? "both" : "list" : null)
    setAttr(controller, "aria-required", (this.hasAttribute("required") ? this.flag("required") : this.#nativeRequired) ? "true" : null)
    const name = this.getAttribute("aria-label")
    if (name) setAttr(controller, "aria-label", name)
    else if (!controller.closest("hui-field")?.querySelector(".hui-field-label")) {
      defaultAttr(controller, "aria-label", this.getAttribute("placeholder") ?? "Options")
    }
    if (controller instanceof HTMLButtonElement || controller instanceof HTMLInputElement) controller.disabled = this.disabled
    if (controller instanceof HTMLInputElement) {
      const placeholder = this.getAttribute("placeholder")
      if (placeholder !== null) {
        if (this.#placeholderOverride?.input !== controller) {
          this.#placeholderOverride = { input: controller, original: controller.getAttribute("placeholder") }
        }
        setAttr(controller, "placeholder", placeholder)
      } else if (this.#placeholderOverride?.input === controller) {
        setAttr(controller, "placeholder", this.#placeholderOverride.original)
        this.#placeholderOverride = null
      }
    }
    setAttr(this.trigger, "data-multiselectable", String(this.multiple))
    if (this.#builtField) {
      setFlag(controller, "data-popup-open", open)
      setAttr(controller, "data-size", this.getAttribute("size"))
      if (this.hasAttribute("size")) {
        setAttr(this, "data-size", this.getAttribute("size"))
        setAttr(this.#builtField, "data-size", this.getAttribute("size"))
      }
      setAttr(this.find(this.partName("control")), "data-variant", this.getAttribute("variant") ?? "default")
    }
    for (const name of ["size", "variant"]) {
      if (this.hasAttribute(name)) setAttr(this.trigger, `data-${name}`, this.getAttribute(name))
    }
  }

  protected opened() {
    const key = this.#openingKey
    this.#openingKey = null
    const active = this.#autoHighlight || (key && !this.#inlineCompletion)
      ? this.#visible.find(item => this.#selected.includes(valueOf(item))) ??
        (key === "ArrowUp" ? this.#visible.at(-1) : this.#visible[0])
      : null
    this.#highlight(active ?? null)
    const search = this.#picker ? this.#input : this.#search
    search?.focus({ preventScroll: true })
    // A virtual keyboard can shorten the visible list after the field gains
    // focus. Move only the option list so the trigger stays put.
    const list = this.#list
    if (this.#search && list && typeof ResizeObserver === "function") {
      this.#searchResize = new ResizeObserver(() => {
        if (!this.#active || !list.clientHeight || list.scrollHeight <= list.clientHeight) return
        const bounds = list.getBoundingClientRect()
        const row = this.#active.getBoundingClientRect()
        const padding = parseFloat(getComputedStyle(list).paddingTop)
        if (row.top < bounds.top) list.scrollTop += row.top - bounds.top - padding
        else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom + padding
      })
      this.#searchResize.observe(list)
    }
  }

  protected closing(popup: HTMLElement) {
    this.#searchResize?.disconnect()
    if (popup.contains(this.ownerDocument.activeElement)) {
      const trigger = this.#picker ?? this.#controller
      trigger?.focus({ preventScroll: true })
    }
    this.#query = ""
    this.#completion = ""
    const search = this.#search
    if (search) search.value = ""
    this.#highlight(null, false)
    this.#syncValue()
  }
}
