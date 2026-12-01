import "./menu-submenu"
import { define } from "./core"
import { HuiMenuBase } from "./menu-base"

export class HuiContextMenu extends HuiMenuBase {
  protected readonly family = "context-menu"
  protected readonly popupPart = "content"
  protected readonly context = true
}

define("hui-context-menu", HuiContextMenu)

declare global {
  interface HTMLElementTagNameMap { "hui-context-menu": HuiContextMenu }
}
