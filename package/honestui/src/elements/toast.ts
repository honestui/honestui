import { HuiElement, createPart, define, enter, exit, setAttr, setFlag } from "./core"
import { icon } from "./icons"

export type ToastType = "success" | "error" | "warning" | "info" | "loading"
export interface ToastOptions {
  title: string
  description?: string
  type?: ToastType
  duration?: number
  action?: { label: string; onClick: () => void }
}

type Notice = {
  root: HTMLElement
  duration: number
  started: number
  timer?: ReturnType<typeof setTimeout>
  closing?: boolean
}

export class HuiToastViewport extends HuiElement {
  static observedAttributes = ["position"]
  #notices = new Set<Notice>()
  #pausedByHover = false
  #pausedByFocus = false
  #drag: { root: HTMLElement; id: number; start: number; offset: number } | null = null

  get position() { return this.getAttribute("position") ?? "bottom-right" }
  set position(value) { setAttr(this, "position", value) }

  protected setup() {
    this.listen(this, "pointerenter", () => {
      this.#pausedByHover = true
      this.#updateTimers()
    })
    this.listen(this, "pointerleave", () => {
      this.#pausedByHover = false
      this.#updateTimers()
    })
    this.listen(this, "focusin", () => {
      this.#pausedByFocus = true
      this.#updateTimers()
    })
    this.listen(this, "focusout", event => {
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return
      this.#pausedByFocus = false
      this.#updateTimers()
    })
    this.listen(this, "pointerdown", event => {
      const root = this.closestPart(event.target, "toast-root")
      if (!root || event.button !== 0 || event.target instanceof Element && event.target.closest("button")) return
      this.#drag = { root, id: event.pointerId, start: event.clientX, offset: 0 }
      root.setPointerCapture(event.pointerId)
      setFlag(root, "data-swiping", true)
    })
    this.listen(this, "pointermove", event => {
      const drag = this.#drag
      if (!drag || drag.id !== event.pointerId) return
      drag.offset = event.clientX - drag.start
      drag.root.style.setProperty("--toast-swipe-movement-x", `${drag.offset}px`)
    })
    const finish = (event: PointerEvent) => {
      const drag = this.#drag
      if (!drag || drag.id !== event.pointerId) return
      this.#drag = null
      setFlag(drag.root, "data-swiping", false)
      drag.root.style.setProperty("--toast-swipe-movement-x", "0px")
      const notice = [...this.#notices].find(entry => entry.root === drag.root)
      if (notice && event.type === "pointerup" && Math.abs(drag.offset) > 70) void this.#dismiss(notice)
    }
    this.listen(this, "pointerup", finish)
    this.listen(this, "pointercancel", finish)
    this.#updateTimers()
  }

  protected teardown() {
    this.#pausedByHover = this.#pausedByFocus = false
    for (const notice of this.#notices) this.#pause(notice)
  }

  add(options: ToastOptions) {
    const root = createPart("div", "toast-root")
    const content = createPart("div", "toast-content")
    const main = createPart("div", "toast-main")
    const header = createPart("div", "toast-header")
    const title = createPart("h2", "toast-title")
    const actions = createPart("div", "toast-actions")
    const close = createPart("button", "toast-close")
    close.type = "button"
    close.setAttribute("aria-label", "Dismiss notification")
    close.append(icon("x"))
    title.textContent = options.title
    setAttr(root, "data-type", options.type ?? null)
    setAttr(title, "data-type", options.type ?? null)
    setAttr(close, "data-type", options.type ?? null)
    root.style.setProperty("--toast-swipe-movement-x", "0px")
    root.style.setProperty("--toast-swipe-movement-y", "0px")
    const notice: Notice = { root, duration: Math.max(0, options.duration ?? 5000), started: 0 }
    close.addEventListener("click", () => void this.#dismiss(notice))
    if (options.action) {
      const action = createPart("button", "toast-action")
      action.type = "button"
      action.textContent = options.action.label
      action.addEventListener("click", options.action.onClick)
      actions.append(action)
    }
    actions.append(close)
    header.append(title, actions)
    main.append(header)
    if (options.description) {
      const description = createPart("p", "toast-description")
      description.textContent = options.description
      main.append(description)
    }
    content.append(main)
    root.append(content)
    this.#notices.add(notice)
    this.prepend(root)
    this.sync()
    enter(root)
    this.#updateTimers()
    return { dismiss: () => this.#dismiss(notice) }
  }

  #pause(notice: Notice) {
    if (notice.timer === undefined) return
    clearTimeout(notice.timer)
    notice.timer = undefined
    notice.duration = Math.max(1, notice.duration - (performance.now() - notice.started))
  }

  #updateTimers() {
    const paused = this.#pausedByHover || this.#pausedByFocus
    setFlag(this, "data-expanded", paused)
    for (const notice of this.#notices) {
      if (paused) this.#pause(notice)
      else if (!notice.timer && notice.duration && !notice.closing) {
        notice.started = performance.now()
        notice.timer = setTimeout(() => void this.#dismiss(notice), notice.duration)
      }
    }
    this.requestSync()
  }

  async #dismiss(notice: Notice) {
    if (notice.closing) return
    notice.closing = true
    this.#pause(notice)
    await exit(notice.root)
    this.#notices.delete(notice)
    notice.root.remove()
    this.requestSync()
  }

  protected sync() {
    this.classList.add("hui-toast-viewport")
    setAttr(this, "role", "region")
    setAttr(this, "aria-live", "polite")
    if (!this.hasAttribute("aria-label")) this.setAttribute("aria-label", "Notifications")
    setAttr(this, "data-position", this.position)
    let offset = 0
    for (const [index, root] of this.findAll("toast-root").entries()) {
      const expanded = this.#pausedByHover || this.#pausedByFocus
      setAttr(root, "data-position", this.position)
      setFlag(root, "data-expanded", expanded)
      setFlag(root.querySelector(".hui-toast-content"), "data-behind", index > 0 && !expanded)
      root.style.setProperty("--toast-index", String(index))
      root.style.setProperty("--toast-height", `${root.offsetHeight}px`)
      root.style.setProperty("--toast-offset-y", `${offset}px`)
      offset += root.offsetHeight + 8
    }
  }
}

function add(options: ToastOptions) {
  let viewport = document.querySelector("hui-toast-viewport")
  if (!viewport) {
    viewport = document.createElement("hui-toast-viewport")
    document.body.append(viewport)
  }
  return viewport.add(options)
}

export const toast = Object.assign(add, {
  success: (title: string, options?: Omit<ToastOptions, "type" | "title">) => add({ ...options, title, type: "success" }),
  error: (title: string, options?: Omit<ToastOptions, "type" | "title">) => add({ ...options, title, type: "error" }),
  info: (title: string, options?: Omit<ToastOptions, "type" | "title">) => add({ ...options, title, type: "info" }),
  warning: (title: string, options?: Omit<ToastOptions, "type" | "title">) => add({ ...options, title, type: "warning" }),
  async promise<T>(promise: Promise<T>, messages: { loading: string; success: string; error: string }) {
    const loading = add({ title: messages.loading, type: "loading", duration: 0 })
    try {
      const result = await promise
      toast.success(messages.success)
      return result
    } catch (error) {
      toast.error(messages.error)
      throw error
    } finally {
      void loading.dismiss()
    }
  },
})

define("hui-toast-viewport", HuiToastViewport)

declare global {
  interface HTMLElementTagNameMap { "hui-toast-viewport": HuiToastViewport }
}
