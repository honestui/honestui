import { define, ensureId, setAttr, tabbable } from "./core"
import { HuiPopupElement } from "./popup"

/**
 * `<hui-popover>`: a small panel that opens next to its trigger.
 *
 * ```html
 * <hui-popover>
 *   <button class="hui-button hui-popover-trigger" data-variant="outline">Share</button>
 *   <div class="hui-popover-content">
 *     <h2 class="hui-popover-title">Share this page</h2>
 *     <p class="hui-popover-description">Anyone with the link can view it.</p>
 *     <button class="hui-button hui-popover-close">Done</button>
 *   </div>
 * </hui-popover>
 * ```
 *
 * Attributes: `open`, `side` (`top`, `bottom`, `left`, `right`), `align`
 * (`start`, `center`, `end`), `side-offset`, `align-offset`. Fires
 * `before-toggle` (cancelable) and `toggle`, both with `event.detail.open`.
 */
export class HuiPopover extends HuiPopupElement {
  protected readonly family = "popover"

  protected setup() {
    this.listen(this, "click", (event) => {
      if (this.closestPart(event.target, "popover-trigger")) this.request(!this.open, "trigger")
      else if (this.closestPart(event.target, "popover-close")) this.request(false, "close")
    })
    // Tabbing out of the popup closes it, as focus is no longer inside.
    this.listen(this, "focusout", (event) => {
      if (!this.open) return
      const next = event.relatedTarget
      if (next instanceof Node && !this.contains(next)) this.request(false, "focus-out")
    })
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    super.syncTrigger(popup, open)
    for (const trigger of this.findAll("popover-trigger")) setAttr(trigger, "aria-haspopup", "dialog")
    setAttr(popup, "role", "dialog")
    if (!popup.hasAttribute("tabindex")) popup.tabIndex = -1
    const title = this.find("popover-title")
    const description = this.find("popover-description")
    if (title) setAttr(popup, "aria-labelledby", ensureId(title, "popover-title"))
    if (description) setAttr(popup, "aria-describedby", ensureId(description, "popover-description"))
  }

  protected opened(popup: HTMLElement) {
    // Wait a frame: an element shown in this task cannot take focus yet.
    requestAnimationFrame(() => {
      if (!this.open) return
      const target = popup.querySelector<HTMLElement>("[autofocus]") ?? tabbable(popup)[0] ?? popup
      target.focus({ preventScroll: true })
    })
  }

  protected closing(popup: HTMLElement) {
    if (popup.contains(document.activeElement)) this.trigger?.focus({ preventScroll: true })
  }
}

define("hui-popover", HuiPopover)

declare global {
  interface HTMLElementTagNameMap {
    "hui-popover": HuiPopover
  }
}
