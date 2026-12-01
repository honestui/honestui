import { define, setAttr } from "./core"
import { HuiModalElement } from "./dialog"

export function readSide(value: string | null, fallback: "right" | "bottom") {
  switch (value) {
    case "left":
    case "right":
    case "top":
    case "bottom":
      return value
    default:
      return fallback
  }
}

/** Modal panel attached to the right, left, top, or bottom of the viewport. */
export class HuiSheet extends HuiModalElement {
  static observedAttributes = [...HuiModalElement.observedAttributes, "side"]
  protected readonly family = "sheet"
  protected readonly hasViewport = false

  get side() { return readSide(this.getAttribute("side"), "right") }
  set side(value) { setAttr(this, "side", value) }

  protected sync() {
    setAttr(this.find("sheet-popup"), "data-side", this.side)
    super.sync()
  }
}

define("hui-sheet", HuiSheet)

declare global {
  interface HTMLElementTagNameMap {
    "hui-sheet": HuiSheet
  }
}
