import { HuiElement, define, isDisabled, isRtl, nextByKey, roveTabindex, setAttr, setFlag } from "./core"

export class HuiToolbar extends HuiElement {
  static observedAttributes = ["orientation", "disabled"]
  #disabledItems = new WeakSet<HTMLElement>()

  get orientation() { return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal" }
  set orientation(value) { setAttr(this, "orientation", value) }

  get #items() {
    return [...this.querySelectorAll<HTMLElement>(".hui-toolbar-button,.hui-toolbar-link,.hui-toolbar-input")]
      .filter(item => item.closest("hui-toolbar") === this)
  }

  protected setup() {
    this.listen(this, "click", event => {
      if (!(event.target instanceof Element)) return
      const item = this.#items.find(item => item.contains(event.target as Node))
      if (item && (this.flag("disabled") || this.#disabledItems.has(item))) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    }, { capture: true })
    this.listen(this, "focusin", event => {
      if (event.target instanceof HTMLElement && this.#items.includes(event.target)) roveTabindex(this.#items, event.target)
    })
    this.listen(this, "keydown", event => {
      const item = event.target
      // Keys pressed in a menu or popup inside the toolbar are not the toolbar's.
      if (event.defaultPrevented || !(item instanceof HTMLElement) || !this.#items.includes(item)) return
      const rtl = isRtl(this)
      if (item instanceof HTMLInputElement) {
        // The arrow keys move the cursor first and leave the field at its ends.
        if (event.shiftKey || event.key === "Home" || event.key === "End") return
        const { selectionStart, selectionEnd, value } = item
        const edge = event.key === (rtl ? "ArrowLeft" : "ArrowRight") ? value.length : 0
        if (/Left|Right/.test(event.key) && selectionStart !== null && (selectionStart !== selectionEnd || selectionStart !== edge)) return
      }
      const next = nextByKey(event, this.#items, item, { orientation: this.orientation, rtl })
      if (next) {
        event.preventDefault()
        next.focus()
      }
    })
  }

  protected sync() {
    this.classList.add("hui-toolbar")
    setAttr(this, "role", "toolbar")
    setAttr(this, "aria-orientation", this.orientation)
    setAttr(this, "data-orientation", this.orientation)
    const disabled = this.flag("disabled")
    setFlag(this, "data-disabled", disabled)
    for (const group of this.findAll("toolbar-group")) setAttr(group, "data-orientation", this.orientation)
    for (const item of this.#items) {
      setAttr(item, "data-orientation", this.orientation)
      const group = item.closest(".hui-toolbar-group")
      const inherited = disabled || (group?.hasAttribute("disabled") && group.getAttribute("disabled") !== "false")
      if (inherited && !isDisabled(item)) {
        setAttr(item, "aria-disabled", "true")
        setFlag(item, "data-disabled", true)
        this.#disabledItems.add(item)
      } else if (!inherited && this.#disabledItems.delete(item)) {
        setAttr(item, "aria-disabled", null)
        setFlag(item, "data-disabled", false)
      }
    }
    for (const separator of this.findAll("toolbar-separator")) {
      const orientation = this.orientation === "horizontal" ? "vertical" : "horizontal"
      setAttr(separator, "role", "separator")
      setAttr(separator, "aria-orientation", orientation)
      setAttr(separator, "data-orientation", orientation)
    }
    roveTabindex(this.#items, this.#items.find(item => item === this.ownerDocument.activeElement) ?? this.#items.find(item => item.tabIndex === 0) ?? null)
  }
}

define("hui-toolbar", HuiToolbar)

declare global {
  interface HTMLElementTagNameMap { "hui-toolbar": HuiToolbar }
}
