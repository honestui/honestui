import { HuiElement, defaultAttr, define } from "./core"

/** Clicking a noninteractive addon focuses the group's input or textarea. */
export class HuiInputGroup extends HuiElement {
  protected setup() {
    this.listen(this, "click", event => {
      const addon = this.closestPart(event.target, "input-group-addon")
      if (!addon || !(event.target instanceof Element) || event.target.closest("button,a,input,textarea,select")) return
      this.find("input-group-control")?.focus()
    })
  }

  protected sync() {
    this.classList.add("hui-input-group")
    for (const addon of this.findAll("input-group-addon")) defaultAttr(addon, "data-align", "inline-start")
  }
}

define("hui-input-group", HuiInputGroup)

declare global {
  interface HTMLElementTagNameMap { "hui-input-group": HuiInputGroup }
}
