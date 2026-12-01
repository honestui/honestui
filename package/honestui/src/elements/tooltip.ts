import { createPart, define } from "./core"
import { HuiHoverPopup } from "./hover-popup"
import { type PositionOptions } from "./position"

export class HuiTooltip extends HuiHoverPopup {
  protected readonly family = "tooltip"
  protected readonly tooltip = true
  protected readonly placement = { side: "top", align: "center", sideOffset: 14 } as const

  protected structure() {
    const parts = super.structure()
    if (parts && this.getAttribute("arrow") !== "false" && !this.find("tooltip-arrow")) {
      const arrow = createPart("span", "tooltip-arrow")
      arrow.setAttribute("aria-hidden", "true")
      arrow.append(createPart("span", "tooltip-arrow-fill"))
      parts.popup.append(arrow)
    }
    return parts
  }

  protected positionOptions(): PositionOptions {
    const options = super.positionOptions()
    if (!options.arrow && !this.hasAttribute("side-offset")) options.sideOffset = 4
    return options
  }
}

define("hui-tooltip", HuiTooltip)

declare global {
  interface HTMLElementTagNameMap { "hui-tooltip": HuiTooltip }
}
