import { define, isDisabled, isRtl } from "./core"
import { icon } from "./icons"
import { HuiMenuBase } from "./menu-base"
import type { Side } from "./position"

/** An anchored child menu. The part prefix follows its parent menu. */
export class HuiMenuSubmenu extends HuiMenuBase {
  protected readonly submenu = true
  #timer: ReturnType<typeof setTimeout> | undefined

  protected get family(): string {
    const parent = this.parentElement?.closest("hui-menu,hui-dropdown-menu,hui-context-menu")
    return parent?.localName.slice(4) ?? "menu"
  }

  protected partName(part: string) {
    if (part === "trigger") return `${this.family}-${this.family === "context-menu" ? "subtrigger" : "sub-trigger"}`
    if (part === "content") return `${this.family}-sub-content`
    return super.partName(part)
  }

  protected setup() {
    super.setup()
    this.listen(this, "keydown", event => {
      const trigger = this.trigger
      if (!trigger || !(event.target instanceof Element)) return
      const forward = isRtl(this) ? "ArrowLeft" : "ArrowRight"
      const backward = isRtl(this) ? "ArrowRight" : "ArrowLeft"
      if (trigger.contains(event.target) && event.key === forward && !isDisabled(trigger)) {
        event.preventDefault()
        this.request(true, "keyboard")
      } else if (this.open && this.popup?.contains(event.target) && event.key === backward) {
        event.preventDefault()
        this.request(false, "keyboard")
      }
    })
    this.listen(this, "pointerover", event => {
      if (event.pointerType === "touch") return
      clearTimeout(this.#timer)
      const trigger = this.trigger
      if (trigger && !isDisabled(trigger) && event.target instanceof Node && trigger.contains(event.target)) {
        this.#timer = setTimeout(() => this.request(true, "hover"), 120)
      }
    })
    this.listen(this, "pointerout", event => {
      if (event.pointerType === "touch" || event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return
      clearTimeout(this.#timer)
      this.#timer = setTimeout(() => this.request(false, "hover"), 180)
    })
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    super.syncTrigger(popup, open)
    const part = this.family === "context-menu" ? "context-menu-trailing-icon" : `${this.family}-sub-trigger-icon`
    const trigger = this.trigger
    if (!trigger || trigger.querySelector(`.hui-${part}`)) return
    if (this.family === "context-menu") {
      const trailing = document.createElement("span")
      trailing.className = "hui-context-menu-trailing-icon"
      trailing.setAttribute("aria-hidden", "true")
      trailing.append(icon("chevron-right"))
      trigger.append(trailing)
    } else {
      trigger.append(icon("chevron-right", part))
    }
  }

  protected positionOptions() {
    const side: Side = isRtl(this) ? "left" : "right"
    return { ...super.positionOptions(), side, align: "start" as const }
  }

  protected teardown() {
    clearTimeout(this.#timer)
    super.teardown()
  }
}

define("hui-menu-submenu", HuiMenuSubmenu)

declare global {
  interface HTMLElementTagNameMap { "hui-menu-submenu": HuiMenuSubmenu }
}
