import { define } from "./core"
import { HuiListbox } from "./listbox"

export class HuiSelect extends HuiListbox {
  protected readonly family = "select"
  protected readonly popupPart = "content"
}

define("hui-select", HuiSelect)

declare global {
  interface HTMLElementTagNameMap { "hui-select": HuiSelect }
}
