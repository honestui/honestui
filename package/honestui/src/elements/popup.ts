import {
  HuiElement,
  createPart,
  defaultAttr,
  ensureId,
  enter,
  exit,
  pushLayer,
  setAttr,
  setFlag,
} from "./core"
import { readPlacement, track, type Align, type PositionOptions, type Side } from "./position"

/**
 * Shared behavior for popups that hang off an anchor: Popover, Tooltip,
 * Preview Card, Menu, Select, and the rest. A subclass names its parts and
 * decides what opens and closes it.
 *
 * The popup lives inside a positioner. The element creates the positioner
 * when the markup leaves it out, shows it in the top layer, and keeps it
 * placed next to the anchor.
 */
export abstract class HuiPopupElement extends HuiElement {
  static observedAttributes = ["open", "side", "align", "side-offset", "align-offset"]

  /** Part prefix, such as `popover` for `.hui-popover-positioner`. */
  protected abstract readonly family: string
  /** Name of the popup part after the prefix: `content` or `popup`. */
  protected readonly popupPart: string = "content"
  protected readonly placement: { side: Side; align: Align; sideOffset: number; alignOffset?: number } = {
    side: "bottom",
    align: "center",
    sideOffset: 6,
  }
  /** Whether Escape and a press outside close the popup. */
  protected readonly dismissible: boolean = true

  #shown = false
  #tracker: ReturnType<typeof track> | null = null
  #popLayer: (() => void) | null = null
  #finishExit: (() => void) | null = null

  get open(): boolean {
    return this.flag("open")
  }

  set open(next: boolean) {
    setFlag(this, "open", next)
  }

  show() {
    this.open = true
  }

  close() {
    this.open = false
  }

  protected partName(part: string) {
    return `${this.family}-${part}`
  }

  protected get popup(): HTMLElement | null {
    return this.find(this.partName(this.popupPart))
  }

  protected get positioner(): HTMLElement | null {
    return this.find(this.partName("positioner"))
  }

  protected get trigger(): HTMLElement | null {
    return this.find(this.partName("trigger"))
  }

  /** What the popup is placed against: an explicit anchor part, or the trigger. */
  protected get anchor(): Element | null {
    return this.find(this.partName("anchor")) ?? this.trigger
  }

  /** Ask to open or close. A listener can cancel `before-toggle`. */
  protected request(open: boolean, reason: string): boolean {
    if (open === this.open) return true
    if (!this.emit("before-toggle", { open, reason }, true)) return false
    this.open = open
    return true
  }

  protected teardown() {
    this.#finishExit?.()
    this.#tracker?.stop()
    this.#tracker = null
    this.#popLayer?.()
    this.#popLayer = null
    this.#shown = false
  }

  /** Options for the positioner. Override to add an arrow or a point. */
  protected positionOptions(): PositionOptions {
    return { ...readPlacement(this, this.placement), reflect: [this.popup, this.find(this.partName("arrow"))], arrow: this.find(this.partName("arrow")) }
  }

  /** Elements a press may land on without closing the popup. */
  protected insideElements(): (Element | null | undefined)[] {
    return [this.positioner, this.trigger, this.find(this.partName("anchor"))]
  }

  /** Create the positioner when the markup leaves it out. */
  protected structure(): { popup: HTMLElement; positioner: HTMLElement } | null {
    const popup = this.popup
    if (!popup) return null
    let positioner = this.positioner
    if (!positioner) {
      positioner = createPart("div", this.partName("positioner"))
      positioner.setAttribute("role", "presentation")
      popup.before(positioner)
      positioner.append(popup)
    }
    return { popup, positioner }
  }

  /** ARIA and state on the trigger. Override for a different relationship. */
  protected syncTrigger(popup: HTMLElement, open: boolean, reportExpansion = true) {
    for (const trigger of this.findAll(this.partName("trigger"))) {
      if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
      if (reportExpansion) setAttr(trigger, "aria-expanded", String(open))
      setAttr(trigger, "aria-controls", open ? ensureId(popup, this.partName(this.popupPart)) : null)
      setFlag(trigger, "data-popup-open", open)
    }
  }

  protected sync() {
    const parts = this.structure()
    if (!parts) return
    const { popup, positioner } = parts
    const open = this.open
    this.syncTrigger(popup, open)
    if (!this.#shown && !open && !this.#finishExit) {
      // Closed and at rest.
      positioner.hidden = true
      setFlag(positioner, "data-open", false)
      setFlag(popup, "data-open", false)
    }
    if (open && !this.#shown) this.#show(popup, positioner)
    else if (!open && this.#shown) void this.#hide(popup, positioner)
    else if (open) this.#trackAnchor(positioner)
  }

  #show(popup: HTMLElement, positioner: HTMLElement) {
    this.#shown = true
    this.#finishExit?.()
    positioner.hidden = false
    for (const element of [positioner, popup]) {
      setFlag(element, "data-open", true)
      setFlag(element, "data-closed", false)
    }
    this.#trackAnchor(positioner)
    if (this.dismissible) {
      this.#popLayer = pushLayer({
        contains: () => this.insideElements(),
        dismiss: (reason) => this.request(false, reason),
      })
    }
    enter(popup)
    this.opened(popup)
    this.emit("toggle", { open: true })
  }

  #trackAnchor(positioner: HTMLElement) {
    if (this.#tracker) this.#tracker.setAnchor(this.anchor)
    else this.#tracker = track(this.anchor, positioner, () => this.positionOptions())
  }

  async #hide(popup: HTMLElement, positioner: HTMLElement) {
    this.#shown = false
    this.#popLayer?.()
    this.#popLayer = null
    this.closing(popup)
    // Tab can otherwise move from the trigger back into a fading search field.
    const wasInert = positioner.inert
    positioner.inert = true
    const finish = () => {
      positioner.inert = wasInert
      this.#finishExit = null
    }
    this.#finishExit = finish
    await exit(popup)
    // Reopened while the exit was running.
    if (this.#finishExit !== finish) return
    finish()
    this.#tracker?.stop()
    this.#tracker = null
    for (const element of [positioner, popup]) {
      setFlag(element, "data-open", false)
      setFlag(element, "data-closed", true)
    }
    positioner.hidden = true
    this.emit("toggle", { open: false })
  }

  /** Runs right after the popup is shown. Move focus here if needed. */
  protected opened(popup: HTMLElement): void { void popup }

  /** Runs as the popup starts to close. Return focus here if needed. */
  protected closing(popup: HTMLElement): void { void popup }
}
