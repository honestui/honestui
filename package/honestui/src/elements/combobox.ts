import { define } from "./core"
import { HuiListbox } from "./listbox"

export class HuiCombobox extends HuiListbox {
  protected readonly family = "combobox"
  protected readonly popupPart = "popup"
  protected readonly editable = true
}

define("hui-combobox", HuiCombobox)

declare global {
  interface HTMLElementTagNameMap { "hui-combobox": HuiCombobox }
}
