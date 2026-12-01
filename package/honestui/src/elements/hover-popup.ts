import { defaultAttr, ensureId, setAttr, setFlag } from "./core"
import { HuiPopupElement } from "./popup"

let lastTooltip = 0

export abstract class HuiHoverPopup extends HuiPopupElement {
  protected readonly tooltip: boolean = false
  #timer: ReturnType<typeof setTimeout> | undefined

  protected setup() {
    const identifyTrigger = (target: EventTarget | null) => this.closestPart(target, this.partName("trigger"))
    const isPart = (target: EventTarget | null) =>
      Boolean(this.closestPart(target, this.partName("trigger")) || this.closestPart(target, this.partName(this.popupPart)))

    this.listen(this, "pointerover", (event) => {
      if (event.pointerType === "touch") return
      const trigger = identifyTrigger(event.target)
      if (trigger && trigger !== identifyTrigger(event.relatedTarget)) this.activateTrigger(trigger)
      if (!isPart(event.target) || isPart(event.relatedTarget)) return
      const instant = this.tooltip && performance.now() - lastTooltip < 400 && lastTooltip > 0
      setFlag(this.popup, "data-instant", instant)
      this.#schedule(true, instant ? 0 : this.#delay("delay", 600))
    })
    this.listen(this, "pointerout", (event) => {
      if (!isPart(event.target) || isPart(event.relatedTarget)) return
      this.#schedule(false, this.#delay("close-delay", this.tooltip ? 80 : 300))
    })
    this.listen(this, "focusin", (event) => {
      const trigger = identifyTrigger(event.target)
      if (trigger) this.activateTrigger(trigger)
      if (isPart(event.target)) this.#schedule(true, 0)
    })
    this.listen(this, "focusout", (event) => {
      if (isPart(event.target) && !isPart(event.relatedTarget)) this.#schedule(false, 0)
    })
    this.listen(this, "keydown", (event) => {
      if (event.key === "Escape") clearTimeout(this.#timer)
    })
  }

  protected activateTrigger(trigger: HTMLElement) {
    void trigger
  }

  #delay(name: string, fallback: number) {
    const value = Number(this.getAttribute(name) ?? fallback)
    return Number.isFinite(value) ? Math.max(0, value) : fallback
  }

  #schedule(open: boolean, delay: number) {
    clearTimeout(this.#timer)
    if (open === this.open) return
    if (!delay) this.request(open, "hover-focus")
    else this.#timer = setTimeout(() => this.request(open, "hover-focus"), delay)
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    if (!this.tooltip) {
      super.syncTrigger(popup, open)
      return
    }
    popup.setAttribute("role", "tooltip")
    const id = ensureId(popup, "tooltip")
    for (const trigger of this.findAll(this.partName("trigger"))) {
      if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
      const ids = (trigger.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(value => value && value !== id)
      if (open) ids.push(id)
      setAttr(trigger, "aria-describedby", ids.join(" ") || null)
    }
  }

  protected closing() {
    if (this.tooltip) lastTooltip = performance.now()
  }

  protected teardown() {
    clearTimeout(this.#timer)
    super.teardown()
  }
}
