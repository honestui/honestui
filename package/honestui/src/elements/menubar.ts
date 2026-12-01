import { HuiElement, define, ensureId, isDisabled, isRtl, nextByKey, roveTabindex, setAttr, setFlag } from "./core"
import { HuiMenuBase } from "./menu-base"

/** One menu inside a menubar; its items use the regular menu part classes. */
export class HuiMenubarMenu extends HuiMenuBase {
  static observedAttributes = [...HuiMenuBase.observedAttributes, "disabled"]
  protected readonly family = "menubar"
  protected readonly itemFamily = "menu"
  protected readonly placement = { side: "bottom", align: "start", sideOffset: 6, alignOffset: -4 } as const
  #disabledTrigger: HTMLElement | null = null

  get #vertical() { return this.closest("hui-menubar")?.getAttribute("orientation") === "vertical" }

  protected positionOptions() {
    const options = super.positionOptions()
    if (this.#vertical && !this.hasAttribute("side")) options.side = isRtl(this) ? "left" : "right"
    return options
  }

  protected get openKeys() {
    return this.#vertical ? [isRtl(this) ? "ArrowLeft" : "ArrowRight"] : super.openKeys
  }

  get disabled() {
    return this.flag("disabled") || (this.closest("hui-menubar")?.disabled ?? false)
  }

  protected sync() {
    if (this.disabled && this.open) this.open = false
    super.sync()
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    super.syncTrigger(popup, open)
    const trigger = this.trigger
    if (!trigger) return
    setAttr(trigger, "role", "menuitem")
    setAttr(popup, "aria-labelledby", ensureId(trigger, "menubar-trigger"))
    if (this.disabled && !isDisabled(trigger)) {
      setAttr(trigger, "aria-disabled", "true")
      setFlag(trigger, "data-disabled", true)
      this.#disabledTrigger = trigger
      this.closest("hui-menubar")?.requestSync()
    } else if (!this.disabled && this.#disabledTrigger === trigger) {
      setAttr(trigger, "aria-disabled", null)
      setFlag(trigger, "data-disabled", false)
      this.#disabledTrigger = null
      this.closest("hui-menubar")?.requestSync()
    }
  }
}

/** Roving focus and menu switching for a row or column of menus. */
export class HuiMenubar extends HuiElement {
  static observedAttributes = ["orientation", "disabled"]

  get disabled() { return this.flag("disabled") }

  get #menus() {
    return [...this.querySelectorAll("hui-menubar-menu")].filter(menu => menu.closest("hui-menubar") === this)
  }

  get #triggers() { return this.findAll("menubar-trigger") }
  get #orientation() { return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal" }

  protected setup() {
    this.listen(this, "focusin", event => {
      const trigger = this.closestPart(event.target, "menubar-trigger")
      if (trigger) roveTabindex(this.#triggers, trigger)
    })
    this.listen(this, "before-toggle", event => {
      if (!(event.target instanceof HuiMenubarMenu) || !this.#menus.includes(event.target)) return
      if ((event as CustomEvent<{ open: boolean }>).detail.open) {
        if (event.target.disabled) {
          event.preventDefault()
          return
        }
        for (const menu of this.#menus) if (menu !== event.target) menu.open = false
      }
    })
    this.listen(this, "pointerover", event => {
      const trigger = this.closestPart(event.target, "menubar-trigger")
      const active = this.#menus.find(menu => menu.open)
      const menu = trigger?.closest("hui-menubar-menu")
      if (active && menu && !menu.disabled && menu !== active && event.pointerType !== "touch") {
        active.open = false
        menu.open = true
      }
    })
    this.listen(this, "keydown", event => {
      if (event.defaultPrevented) return
      const menu = event.target instanceof Element ? event.target.closest("hui-menubar-menu") : null
      const next = nextByKey(event, this.#triggers, menu?.querySelector(".hui-menubar-trigger") ?? null, {
        orientation: this.#orientation, rtl: isRtl(this),
      })
      if (!next || !["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return
      event.preventDefault()
      const active = this.#menus.find(menu => menu.open)
      const destination = next.closest("hui-menubar-menu")
      next.focus()
      if (active && destination && destination !== active) {
        active.open = false
        destination.open = true
      }
    })
  }

  protected sync() {
    this.classList.add("hui-menubar")
    setAttr(this, "role", "menubar")
    setAttr(this, "data-orientation", this.#orientation)
    setAttr(this, "aria-orientation", this.#orientation)
    for (const menu of this.#menus) menu.requestSync()
    roveTabindex(this.#triggers, this.#triggers.find(trigger => trigger.tabIndex === 0) ?? null)
  }
}

define("hui-menubar-menu", HuiMenubarMenu)
define("hui-menubar", HuiMenubar)

declare global {
  interface HTMLElementTagNameMap {
    "hui-menubar-menu": HuiMenubarMenu
    "hui-menubar": HuiMenubar
  }
}
