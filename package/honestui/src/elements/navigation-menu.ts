import { HuiElement, createPart, defaultAttr, define, ensureId, isDisabled, isRtl, nextByKey, setAttr, setFlag, tabbable } from "./core"
import { icon } from "./icons"
import { track } from "./position"

/** Navigation disclosures with keyboard access and anchored panels. */
export class HuiNavigationMenu extends HuiElement {
  static observedAttributes = ["value", "orientation", "side"]
  #tracker: ReturnType<typeof track> | null = null
  #active: HTMLElement | null = null
  #hoverOpened = -Infinity
  #timer: ReturnType<typeof setTimeout> | undefined

  get value() { return this.getAttribute("value") ?? "" }
  set value(value) { setAttr(this, "value", value) }
  get #triggers() { return this.findAll("navigation-menu-trigger") }
  get #list() { return this.find("navigation-menu-list") }
  get #orientation() { return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal" }

  #key(trigger: HTMLElement) {
    return trigger.closest<HTMLElement>(".hui-navigation-menu-item")?.dataset.value ??
      trigger.dataset.value ?? String(this.#triggers.indexOf(trigger))
  }

  #choose(value: string) {
    if (value === this.value) return
    this.value = value
    this.emit("change", { value })
  }

  protected setup() {
    this.listen(this, "click", event => {
      const trigger = this.closestPart(event.target, "navigation-menu-trigger")
      if (trigger && !isDisabled(trigger)) {
        clearTimeout(this.#timer)
        const open = this.value === this.#key(trigger)
        // A click that lands just after hover opened the panel means "open".
        if (open && performance.now() - this.#hoverOpened < 500) return
        this.#choose(open ? "" : this.#key(trigger))
      } else if (this.closestPart(event.target, "navigation-menu-link")) this.#choose("")
    })
    this.listen(this, "pointerover", event => {
      if (event.pointerType === "touch") return
      clearTimeout(this.#timer)
      const trigger = this.closestPart(event.target, "navigation-menu-trigger")
      if (trigger && !isDisabled(trigger) && !trigger.contains(event.relatedTarget as Node)) {
        this.#timer = setTimeout(() => {
          if (this.value === this.#key(trigger)) return
          this.#hoverOpened = performance.now()
          this.#choose(this.#key(trigger))
        }, this.value ? 75 : 150)
      }
    })
    this.listen(this, "pointerout", event => {
      if (event.pointerType === "touch" || this.contains(event.relatedTarget as Node)) return
      clearTimeout(this.#timer)
      this.#timer = setTimeout(() => this.#choose(""), 180)
    })
    this.listen(this.ownerDocument, "pointerdown", event => {
      if (!event.composedPath().includes(this)) this.#choose("")
    })
    this.listen(this, "focusout", event => {
      if (event.relatedTarget instanceof Node && !this.contains(event.relatedTarget)) this.#choose("")
    })
    this.listen(this, "keydown", event => {
      if (event.defaultPrevented) return
      const trigger = this.closestPart(event.target, "navigation-menu-trigger")
      if (event.key === "Escape" && this.value) {
        event.preventDefault()
        this.#active?.focus()
        this.#choose("")
      } else if (trigger && event.key === (this.#orientation === "horizontal" ? "ArrowDown" : "ArrowRight")) {
        event.preventDefault()
        this.#choose(this.#key(trigger))
        this.sync()
        const panel = this.findAll("navigation-menu-content").find(entry => !entry.closest("[hidden]"))
        if (panel) tabbable(panel)[0]?.focus()
      } else if (trigger) {
        const next = nextByKey(event, this.#triggers, trigger, { orientation: this.#orientation, rtl: isRtl(this) })
        if (next) {
          event.preventDefault()
          next.focus()
        }
      }
    })
  }

  protected teardown() {
    clearTimeout(this.#timer)
    this.#tracker?.stop()
    this.#tracker = null
    this.#active = null
  }

  protected sync() {
    this.classList.add("hui-navigation-menu")
    setAttr(this, "role", "navigation")
    setAttr(this, "data-orientation", this.#orientation)
    const list = this.#list
    setAttr(list, "data-orientation", this.#orientation)
    let active: HTMLElement | null = null
    let layer: HTMLElement | null = null
    for (const trigger of this.#triggers) {
      const item = trigger.closest<HTMLElement>(".hui-navigation-menu-item")
      const panel = item?.querySelector<HTMLElement>(".hui-navigation-menu-content")
      if (!item || !panel) continue
      const open = this.value === this.#key(trigger)
      if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
      setAttr(trigger, "aria-expanded", String(open))
      setAttr(trigger, "aria-controls", ensureId(panel, "navigation"))
      setFlag(trigger, "data-popup-open", open)
      setFlag(panel, "data-open", open)
      let positioner = item.querySelector<HTMLElement>(".hui-navigation-menu-positioner")
      if (!positioner) {
        positioner = createPart("div", "navigation-menu-positioner")
        const popup = createPart("div", "navigation-menu-popup")
        const viewport = createPart("div", "navigation-menu-viewport")
        panel.before(positioner)
        viewport.append(panel)
        popup.append(viewport)
        positioner.append(popup)
      }
      positioner.hidden = !open
      if (open) {
        active = trigger
        layer = positioner
      }
      if (!trigger.querySelector(".hui-navigation-menu-icon")) {
        const arrow = createPart("span", "navigation-menu-icon")
        arrow.append(icon("chevron-down", "navigation-menu-chevron"))
        trigger.append(arrow)
      }
    }
    for (const link of this.findAll("navigation-menu-link")) {
      if (link.hasAttribute("data-active")) defaultAttr(link, "aria-current", "page")
    }
    if (active !== this.#active || !this.#tracker && active) {
      this.#tracker?.stop()
      this.#tracker = active && layer ? track(active, layer, () => ({
        side: this.getAttribute("side") === "top" ? "top" : this.#orientation === "vertical" ? "right" : "bottom",
        align: "start", sideOffset: 8,
      })) : null
    } else this.#tracker?.update()
    this.#active = active
  }
}

define("hui-navigation-menu", HuiNavigationMenu)

declare global {
  interface HTMLElementTagNameMap { "hui-navigation-menu": HuiNavigationMenu }
}
