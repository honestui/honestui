import "./menu-submenu"
import { define } from "./core"
import { HuiMenuBase } from "./menu-base"

export class HuiDropdownMenu extends HuiMenuBase {
  protected readonly family = "dropdown-menu"
  protected readonly popupPart = "content"
}

define("hui-dropdown-menu", HuiDropdownMenu)

declare global {
  interface HTMLElementTagNameMap { "hui-dropdown-menu": HuiDropdownMenu }
}
