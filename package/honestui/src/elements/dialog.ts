import {
  HuiElement,
  createPart,
  defaultAttr,
  define,
  ensureId,
  enter,
  exit,
  hideFromTopLayer,
  lockScroll,
  setAttr,
  setFlag,
  showInTopLayer,
  tabbable,
} from "./core"
import { icon } from "./icons"

/**
 * Shared behavior for the components that open over the page: Dialog, Alert
 * Dialog, Sheet, and Drawer. Each one is this class with a different part
 * prefix and a few switches.
 *
 * The popup is shown inside a native `<dialog class="hui-layer">`, which puts
 * it in the top layer, makes the rest of the page inert, and returns focus to
 * the trigger when it closes. The element builds the layer, the backdrop, and
 * the close button when the markup leaves them out, so the shortest markup is
 * a trigger and a popup.
 */
export abstract class HuiModalElement extends HuiElement {
  static observedAttributes = ["open", "modal"]

  /** Part prefix, such as `dialog` for `.hui-dialog-popup`. */
  protected abstract readonly family: string
  /** ARIA role of the popup. */
  protected readonly popupRole: "dialog" | "alertdialog" = "dialog"
  /** Whether the popup sits inside a `-viewport` wrapper. */
  protected readonly hasViewport: boolean = true
  /** Whether the popup's content sits inside a `-scroll-viewport` wrapper. */
  protected readonly hasScrollViewport: boolean = true
  /** Whether a press outside the popup closes it. */
  protected readonly closesOnOutsidePress: boolean = true

  protected get defaultDismissButton(): boolean { return true }

  #shown = false
  #releaseEdges: (() => void) | null = null
  #releaseScroll: (() => void) | null = null
  #closing: Promise<void> | null = null

  get open(): boolean {
    return this.flag("open")
  }

  set open(next: boolean) {
    setFlag(this, "open", next)
  }

  /** Whether the page behind is blocked. Set `modal="false"` to leave it usable. */
  get modal(): boolean {
    return this.getAttribute("modal") !== "false"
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

  protected get layer(): HTMLDialogElement | null {
    return [...this.querySelectorAll<HTMLDialogElement>("dialog.hui-layer")].find(
      (layer) => layer.parentElement?.closest(this.localName) === this
    ) ?? null
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      if (this.closestPart(event.target, this.partName("trigger"))) {
        this.request(!this.open, "trigger")
        return
      }
      if (this.closestPart(event.target, this.partName("close")) || this.closestPart(event.target, this.partName("dismiss"))) {
        this.request(false, "close")
        return
      }
      // The layer covers the viewport, so a press that lands on it, or on the
      // backdrop or viewport wrapper, is a press outside the popup.
      const layer = this.layer
      const target = event.target
      if (!layer || !(target instanceof Element) || !this.closesOnOutsidePress || this.flag("disable-pointer-dismissal")) return
      const outside =
        target === layer ||
        target === this.find(this.partName("backdrop")) ||
        target === this.find(this.partName("viewport"))
      if (outside) this.request(false, "outside")
    })
    // Escape fires `cancel` on a modal dialog. Close through the element so
    // the exit transition runs.
    // `cancel` and `close` do not bubble, so they are caught on the way down.
    this.listen(
      this,
      "cancel",
      (event) => {
        if (event.target !== this.layer) return
        event.preventDefault()
        this.request(false, "escape")
      },
      { capture: true }
    )
    // The layer can close without the element asking, as when a
    // <form method="dialog"> inside it is submitted.
    this.listen(
      this,
      "close",
      (event) => {
        if (event.target === this.layer && this.open) this.open = false
      },
      { capture: true }
    )
    this.listen(this, "keydown", (event) => {
      if (event.key !== "Escape" || this.modal || !this.open || event.defaultPrevented) return
      event.preventDefault()
      this.request(false, "escape")
    })
    // A dialog opened inside this one dims and scales this one's popup.
    this.listen(this, "toggle" as keyof HTMLElementEventMap, (event) => {
      if (event.target !== this) this.requestSync()
    })
  }

  protected teardown() {
    this.#closing = null
    this.#releaseScroll?.()
    this.#releaseScroll = null
    this.#releaseEdges?.()
    this.#shown = false
  }

  protected request(open: boolean, reason: string) {
    if (!this.emit("before-toggle", { open, reason }, true)) return
    this.open = open
  }

  /** Create the parts the markup leaves out. */
  protected structure() {
    const popup = this.find(this.partName("popup"))
    if (!popup) return null

    let layer = this.layer
    if (!layer) {
      layer = document.createElement("dialog")
      layer.className = "hui-layer"
      const first = this.find(this.partName("backdrop")) ?? this.find(this.partName("viewport")) ?? popup
      first.before(layer)
    }
    let backdrop = this.find(this.partName("backdrop"))
    if (!backdrop && this.getAttribute("backdrop") !== "false") {
      backdrop = createPart("div", this.partName("backdrop"))
      backdrop.setAttribute("role", "presentation")
    }
    if (backdrop && backdrop.parentElement !== layer) layer.prepend(backdrop)

    if (this.hasViewport) {
      let viewport = this.find(this.partName("viewport"))
      if (!viewport) {
        viewport = createPart("div", this.partName("viewport"))
        popup.before(viewport)
        viewport.append(popup)
      }
      if (viewport.parentElement !== layer) layer.append(viewport)
    } else if (popup.parentElement !== layer) layer.append(popup)

    if (this.hasScrollViewport && !this.find(this.partName("scroll-viewport"))) {
      const scroll = createPart("div", this.partName("scroll-viewport"))
      scroll.append(...[...popup.childNodes].filter((node) => !(node instanceof Element && node.classList.contains(`hui-${this.partName("dismiss")}`))))
      popup.prepend(scroll)
    }

    if (!this.find(this.partName("dismiss")) && (this.hasAttribute("dismiss-button") ? this.flag("dismiss-button") : this.defaultDismissButton)) {
      const dismiss = createPart("button", this.partName("dismiss"))
      dismiss.type = "button"
      const label = createPart("span", this.partName("dismiss-label"))
      label.textContent = this.getAttribute("dismiss-label") ?? "Close"
      dismiss.append(icon("x"), label)
      popup.append(dismiss)
    }
    return { popup, layer, backdrop }
  }

  protected sync() {
    const parts = this.structure()
    if (!parts) return
    const { popup, layer, backdrop } = parts
    const open = this.open
    setFlag(layer, "data-nonmodal", !this.modal)

    // The native <dialog> is the dialog for assistive technology, so the name
    // and description go on it and the popup stays a plain box.
    setAttr(layer, "role", this.popupRole === "alertdialog" ? "alertdialog" : null)
    defaultAttr(popup, "tabindex", "-1")
    setFlag(popup, "data-close-button", Boolean(this.find(this.partName("dismiss"))))
    const title = this.find(this.partName("title"))
    const description = this.find(this.partName("description"))
    if (title) setAttr(layer, "aria-labelledby", ensureId(title, this.partName("title")))
    if (description) setAttr(layer, "aria-describedby", ensureId(description, this.partName("description")))

    for (const trigger of this.findAll(this.partName("trigger"))) {
      if (trigger instanceof HTMLButtonElement) defaultAttr(trigger, "type", "button")
      setAttr(trigger, "aria-haspopup", "dialog")
      setAttr(trigger, "aria-expanded", String(open))
      setFlag(trigger, "data-popup-open", open)
    }
    for (const close of [...this.findAll(this.partName("close")), ...this.findAll(this.partName("dismiss"))]) {
      if (close instanceof HTMLButtonElement) defaultAttr(close, "type", "button")
    }

    const parent = this.parentElement?.closest(":is(hui-dialog, hui-alert-dialog, hui-drawer, hui-sheet)[open]")
    setFlag(popup, "data-nested", Boolean(parent))
    setFlag(backdrop, "data-nested", Boolean(parent))
    const nested = [...popup.querySelectorAll<HTMLElement>("[open]")].filter(
      (element) => element instanceof HuiModalElement
    ).length
    popup.style.setProperty(`--nested-${this.family === "drawer" ? "drawers" : "dialogs"}`, String(nested))
    setFlag(popup, `data-nested-${this.family === "drawer" ? "drawer" : "dialog"}-open`, nested > 0)

    if (open && !this.#shown) this.#show(layer, popup, backdrop)
    else if (!open && this.#shown) void this.#hide(layer, popup, backdrop)
  }

  /** The pinned header and footer show a hairline only while content is under them. */
  #watchEdges() {
    const viewport = this.find(this.partName("scroll-viewport"))
    if (!viewport) return
    const mark = () => {
      setFlag(viewport, "data-scrolled", viewport.scrollTop > 0)
      setFlag(viewport, "data-more-below", viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop > 1)
    }
    const header = viewport.querySelector<HTMLElement>(`.hui-${this.partName("header")}:not(.sr-only)`)
    const footer = viewport.querySelector<HTMLElement>(`.hui-${this.partName("footer")}`)
    // Leave space for at least one field and its focus ring between pinned bars.
    const measure = () => {
      const top = header?.offsetHeight ?? 0
      const bottom = footer?.offsetHeight ?? 0
      const available = viewport.clientHeight - top
      setFlag(header, "data-unpinned", available < 64)
      setFlag(footer, "data-unpinned", available - bottom < 64)
      viewport.style.scrollPaddingTop = `${(available >= 64 ? top : 0) + 4}px`
      viewport.style.scrollPaddingBottom = `${(available - bottom >= 64 ? bottom : 0) + 4}px`
      mark()
    }
    const reveal = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return
      if (header?.contains(target) && !header.hasAttribute("data-unpinned")) return
      if (footer?.contains(target) && !footer.hasAttribute("data-unpinned")) return
      target.scrollIntoView({ block: "nearest" })
    }
    const resize = new ResizeObserver(measure)
    for (const child of [viewport, ...viewport.children, header, footer]) if (child) resize.observe(child)
    viewport.addEventListener("scroll", mark, { passive: true })
    viewport.addEventListener("focusin", reveal)
    measure()
    this.#releaseEdges = () => {
      resize.disconnect()
      viewport.removeEventListener("scroll", mark)
      viewport.removeEventListener("focusin", reveal)
      this.#releaseEdges = null
    }
  }

  #show(layer: HTMLDialogElement, popup: HTMLElement, backdrop: HTMLElement | null) {
    this.#shown = true
    this.#closing = null
    for (const element of [popup, backdrop]) {
      setFlag(element, "data-open", true)
      setFlag(element, "data-closed", false)
    }
    if (this.modal) {
      if (!layer.open) layer.showModal()
      this.#releaseScroll ??= lockScroll()
    } else {
      showInTopLayer(layer)
    }
    const focused = this.ownerDocument.activeElement
    if (focused === popup || focused === layer) {
      tabbable(popup).find(element => element.tabIndex >= 0)?.focus({ preventScroll: true })
    }
    this.#releaseEdges?.()
    this.#watchEdges()
    enter(popup, backdrop)
    this.emit("toggle", { open: true })
  }

  async #hide(layer: HTMLDialogElement, popup: HTMLElement, backdrop: HTMLElement | null) {
    this.#shown = false
    const closing = exit(popup, backdrop)
    this.#closing = closing
    await closing
    // Reopened while the exit was running.
    if (this.#closing !== closing) return
    for (const element of [popup, backdrop]) {
      setFlag(element, "data-open", false)
      setFlag(element, "data-closed", true)
    }
    // A modal layer returns focus on its own.
    if (!this.modal && layer.contains(this.ownerDocument.activeElement)) {
      this.find(this.partName("trigger"))?.focus({ preventScroll: true })
    }
    if (layer.open) layer.close()
    hideFromTopLayer(layer)
    this.#releaseScroll?.()
    this.#releaseScroll = null
    this.#releaseEdges?.()
    this.emit("toggle", { open: false })
  }
}

/**
 * `<hui-dialog>`: a window over the page that holds focus until it closes.
 *
 * ```html
 * <hui-dialog>
 *   <button class="hui-button hui-dialog-trigger">Delete project</button>
 *   <div class="hui-dialog-popup">
 *     <div class="hui-dialog-header">
 *       <h2 class="hui-dialog-title">Delete project</h2>
 *       <p class="hui-dialog-description">This removes the project and its history.</p>
 *     </div>
 *     <div class="hui-dialog-body">...</div>
 *     <div class="hui-dialog-footer">
 *       <button class="hui-button hui-dialog-close" data-variant="ghost">Cancel</button>
 *     </div>
 *   </div>
 * </hui-dialog>
 * ```
 *
 * Attributes: `open`, `dismiss-button="false"` to leave out the close button,
 * `dismiss-label` for its accessible name. Fires `before-toggle` (cancelable)
 * and `toggle`, both with `event.detail.open`.
 */
export class HuiDialog extends HuiModalElement {
  protected readonly family = "dialog"
}

define("hui-dialog", HuiDialog)

declare global {
  interface HTMLElementTagNameMap {
    "hui-dialog": HuiDialog
  }
}
