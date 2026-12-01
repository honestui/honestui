import { HuiModalElement } from "./dialog"
import { define, tabbable } from "./core"
import { HuiListbox } from "./listbox"

export class HuiCommand extends HuiListbox {
  protected readonly family = "command"
  protected readonly popupPart = "content"
  protected readonly editable = true
  protected readonly inline = true
}

define("hui-command", HuiCommand)

declare global {
  interface HTMLElementTagNameMap { "hui-command": HuiCommand }
}

/** Modal wrapper for a command palette. Use hui-command inside its content. */
export class HuiCommandDialog extends HuiModalElement {
  protected readonly family = "command-dialog"
  protected readonly hasViewport = false
  protected readonly hasScrollViewport = false
  protected get defaultDismissButton() { return false }

  protected setup() {
    super.setup()
    this.listen(this.ownerDocument, "keydown", event => {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      const hotkey = this.getAttribute("hotkey")?.toLowerCase().split("+").map(key => key.trim())
      if (!hotkey?.length || hotkey.at(-1) !== event.key.toLowerCase()) return
      const mod = hotkey.includes("mod")
      if (mod ? !(event.ctrlKey || event.metaKey) :
        event.ctrlKey !== hotkey.includes("ctrl") || event.metaKey !== hotkey.includes("meta")) return
      if (event.shiftKey !== hotkey.includes("shift") || event.altKey !== hotkey.includes("alt")) return
      event.preventDefault()
      this.request(!this.open, "hotkey")
      if (this.open) requestAnimationFrame(() => {
        const panel = this.find("command-dialog-content")
        if (panel && this.open) tabbable(panel)[0]?.focus()
      })
    })
  }

  protected partName(part: string) {
    if (part === "popup") return "command-dialog-content"
    return super.partName(part)
  }
}

define("hui-command-dialog", HuiCommandDialog)

declare global {
  interface HTMLElementTagNameMap { "hui-command-dialog": HuiCommandDialog }
}
