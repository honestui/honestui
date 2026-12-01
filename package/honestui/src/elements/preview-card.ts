import { define, setFlag } from "./core"
import { HuiHoverPopup } from "./hover-popup"

export class HuiPreviewCard extends HuiHoverPopup {
  protected readonly family = "preview-card"
  protected readonly placement = { side: "bottom", align: "center", sideOffset: 4 } as const
  #activeTrigger: HTMLElement | null = null

  protected get trigger() {
    return this.#activeTrigger?.isConnected ? this.#activeTrigger : super.trigger
  }

  protected activateTrigger(trigger: HTMLElement) {
    const key = trigger.dataset.previewKey
    if (key === undefined || trigger === this.#activeTrigger) return
    this.#activeTrigger = trigger
    for (const content of this.querySelectorAll<HTMLElement>("[data-preview-content]")) {
      content.hidden = content.dataset.previewContent !== key
    }
    this.requestSync()
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    super.syncTrigger(popup, open)
    if (!this.#activeTrigger) return
    for (const trigger of this.findAll("preview-card-trigger")) {
      if (trigger === this.#activeTrigger) continue
      trigger.setAttribute("aria-expanded", "false")
      trigger.removeAttribute("aria-controls")
      setFlag(trigger, "data-popup-open", false)
    }
  }
}

define("hui-preview-card", HuiPreviewCard)

declare global {
  interface HTMLElementTagNameMap { "hui-preview-card": HuiPreviewCard }
}
