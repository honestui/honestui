import { createPart, define } from "./core"
import { HuiModalElement } from "./dialog"

/** Modal confirmation with an alertdialog role and explicit close actions. */
export class HuiAlertDialog extends HuiModalElement {
  protected readonly family = "alert-dialog"
  protected readonly popupRole = "alertdialog"
  protected readonly closesOnOutsidePress = false
  protected readonly hasScrollViewport = false
  protected get defaultDismissButton() { return false }

  protected structure() {
    const parts = super.structure()
    const viewport = this.find("alert-dialog-viewport")
    if (!parts || !viewport) return parts
    const positioner = this.find("alert-dialog-positioner") ?? createPart("div", "alert-dialog-positioner")
    if (positioner.parentElement !== viewport) viewport.append(positioner)
    if (parts.popup.parentElement !== positioner) positioner.append(parts.popup)
    return parts
  }
}

define("hui-alert-dialog", HuiAlertDialog)

declare global {
  interface HTMLElementTagNameMap {
    "hui-alert-dialog": HuiAlertDialog
  }
}
