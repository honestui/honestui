import { define } from "./core"
import { HuiListbox } from "./listbox"

export class HuiAutocomplete extends HuiListbox {
  protected readonly family = "autocomplete"
  protected readonly popupPart = "popup"
  protected readonly editable = true

  protected get anchor() {
    return this.find("autocomplete-input") ?? super.anchor
  }
}

define("hui-autocomplete", HuiAutocomplete)

declare global {
  interface HTMLElementTagNameMap { "hui-autocomplete": HuiAutocomplete }
}
