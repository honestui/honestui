import "./menu-submenu"
import { define } from "./core"
import { HuiMenuBase } from "./menu-base"

export class HuiMenu extends HuiMenuBase {
  protected readonly family = "menu"
  protected readonly popupPart = "popup"
  protected readonly placement = { side: "bottom", align: "center", sideOffset: 4 } as const
}

define("hui-menu", HuiMenu)

declare global {
  interface HTMLElementTagNameMap { "hui-menu": HuiMenu }
}
