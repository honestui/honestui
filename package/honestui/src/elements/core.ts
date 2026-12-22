/**
 * Shared base for the Honest UI custom elements.
 *
 * Every element works on markup it did not create. It never renders a shadow
 * tree: the page (or a framework) owns the children, and the element adds
 * behavior, ARIA, and the state attributes the stylesheet reads. Those state
 * attributes are the ones Base UI sets in the React components (`data-open`,
 * `data-active`, `data-highlighted`), which is why one stylesheet serves both.
 */

// Importing this module on a server must not throw, so the base class falls
// back to an empty class where there is no DOM.
export const HTMLElementBase: typeof HTMLElement =
  typeof HTMLElement === "undefined" ? (class {} as unknown as typeof HTMLElement) : HTMLElement

export const PREFIX = "hui"

type Listener<K extends keyof HTMLElementEventMap> = (event: HTMLElementEventMap[K]) => void

export abstract class HuiElement extends HTMLElementBase {
  #controller: AbortController | null = null
  #observer: MutationObserver | null = null
  #pending = false

  /** Attributes whose change should run `sync()` again. */
  static observedAttributes: string[] = []

  connectedCallback() {
    this.#controller = new AbortController()
    this.setup()
    this.#observer = new MutationObserver((records) => {
      if (records.some((record) => this.shouldSync(record))) this.requestSync()
    })
    this.#observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["data-value", "data-label", "disabled"],
    })
    // Children may not be parsed yet when the element is defined before the
    // parser reaches it, so the first sync waits for a microtask and the
    // observer catches whatever arrives later.
    this.requestSync()
  }

  disconnectedCallback() {
    this.#controller?.abort()
    this.#controller = null
    this.#observer?.disconnect()
    this.#observer = null
    this.teardown()
  }

  attributeChangedCallback(_name: string, before: string | null, after: string | null) {
    if (before !== after && this.isConnected) this.requestSync()
  }

  /** Add listeners here with `listen()`. Runs once per connection. */
  protected setup(): void {}

  /** Undo anything `setup()` did that `listen()` does not undo. */
  protected teardown(): void {}

  /**
   * Bring the DOM in line with the element's state. It runs on connection,
   * when children are added or removed, and when an observed attribute
   * changes, so it must be safe to run any number of times.
   */
  protected abstract sync(): void

  /** Child mutations that should trigger a sync. Structure only, by default. */
  protected shouldSync(record: MutationRecord): boolean {
    return record.target !== this || record.type === "childList"
  }

  /** Run `sync()` once at the end of the current task. */
  requestSync() {
    if (this.#pending) return
    this.#pending = true
    queueMicrotask(() => {
      this.#pending = false
      if (!this.isConnected) return
      try {
        this.sync()
      } finally {
        // The element's own writes must not schedule another sync. Changes a
        // nested element makes afterward still do.
        this.#observer?.takeRecords()
      }
    })
  }

  /** A listener that is removed when the element disconnects. */
  protected listen<K extends keyof HTMLElementEventMap>(
    target: EventTarget,
    type: K,
    listener: Listener<K>,
    options?: AddEventListenerOptions
  ): void
  protected listen(target: EventTarget, type: string, listener: (event: Event) => void, options?: AddEventListenerOptions): void
  protected listen(target: EventTarget, type: string, listener: (event: never) => void, options: AddEventListenerOptions = {}) {
    target.addEventListener(type, listener as EventListener, { ...options, signal: this.#controller?.signal })
  }

  /**
   * The parts of this element with the given name, such as `tabs-trigger` for
   * `.hui-tabs-trigger`. Parts that belong to a nested element of the same
   * kind are left out.
   */
  protected findAll<T extends HTMLElement = HTMLElement>(name: string): T[] {
    const tag = this.localName
    return [...this.querySelectorAll<T>(`.${PREFIX}-${name}`)].filter(
      (element) => element.parentElement?.closest(tag) === this
    )
  }

  protected find<T extends HTMLElement = HTMLElement>(name: string): T | null {
    return this.findAll<T>(name)[0] ?? null
  }

  /** The part of the given name that contains `node`, if it is this element's. */
  protected closestPart<T extends HTMLElement = HTMLElement>(node: EventTarget | null, name: string): T | null {
    if (!(node instanceof Element)) return null
    const match = node.closest<T>(`.${PREFIX}-${name}`)
    return match && match.parentElement?.closest(this.localName) === this ? match : null
  }

  /** Dispatch a bubbling event. Returns false if a listener cancelled it. */
  protected emit<T>(type: string, detail?: T, cancelable = false): boolean {
    return this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable }))
  }

  /** Read a boolean attribute: present and not `"false"`. */
  protected flag(name: string): boolean {
    return this.hasAttribute(name) && this.getAttribute(name) !== "false"
  }
}

/** Register an element once. Safe to call from several bundles. */
export function define(tag: string, constructor: CustomElementConstructor) {
  if (typeof customElements === "undefined" || customElements.get(tag)) return
  customElements.define(tag, constructor)
}

/** Set or remove a presence attribute such as `data-open`. */
export function setFlag(element: Element | null | undefined, name: string, on: boolean) {
  if (!element) return
  if (on) {
    if (!element.hasAttribute(name) || element.getAttribute(name) === "false") element.setAttribute(name, "")
  } else if (element.hasAttribute(name)) element.removeAttribute(name)
}

/** Set an attribute, or remove it when the value is null. Skips no-op writes. */
export function setAttr(element: Element | null | undefined, name: string, value: string | number | null) {
  if (!element) return
  if (value === null) {
    if (element.hasAttribute(name)) element.removeAttribute(name)
  } else if (element.getAttribute(name) !== String(value)) element.setAttribute(name, String(value))
}

/** Set an attribute only if the author has not set it. */
export function defaultAttr(element: Element | null | undefined, name: string, value: string) {
  if (element && !element.hasAttribute(name)) element.setAttribute(name, value)
}

let counter = 0

/** The element's id, creating one if it has none. */
export function ensureId(element: Element, hint = "part"): string {
  if (!element.id) {
    let id: string
    do id = `${PREFIX}-${hint}-${(++counter).toString(36)}`
    while (element.ownerDocument.getElementById(id))
    element.id = id
  }
  return element.id
}

/** Create an element with a part class. */
export function createPart<K extends keyof HTMLElementTagNameMap>(tag: K, name: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag)
  element.className = `${PREFIX}-${name}`
  return element
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable=""], [contenteditable="true"], summary, audio[controls], video[controls]'

/** Elements in `root` that Tab can reach, in document order. */
export function tabbable(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => !element.closest("[inert], [hidden]") && element.getClientRects().length > 0
  )
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Play an entrance. The stylesheet describes the start of the transition under
 * `[data-starting-style]`; holding that attribute for one frame makes the
 * browser animate from it to the resting style.
 */
export function enter(...elements: (Element | null | undefined)[]) {
  const targets = elements.filter((element): element is Element => Boolean(element))
  for (const element of targets) {
    element.removeAttribute("data-ending-style")
    element.setAttribute("data-starting-style", "")
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      for (const element of targets) element.removeAttribute("data-starting-style")
    })
  })
}

/**
 * Play an exit and resolve when it has finished. The stylesheet describes the
 * end of the transition under `[data-ending-style]`.
 */
export async function exit(...elements: (Element | null | undefined)[]): Promise<void> {
  const targets = elements.filter((element): element is Element => Boolean(element))
  for (const element of targets) {
    element.removeAttribute("data-starting-style")
    element.setAttribute("data-ending-style", "")
  }
  await settled(targets)
  for (const element of targets) element.removeAttribute("data-ending-style")
}

/** Resolve when the transitions and animations now running on `elements` end. */
export async function settled(elements: Element[], limit = 700): Promise<void> {
  // Styles apply on the next frame; animations exist only after that.
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  const running = elements.flatMap((element) =>
    typeof element.getAnimations === "function" ? element.getAnimations() : []
  )
  if (!running.length) return
  await Promise.race([
    Promise.allSettled(running.map((animation) => animation.finished)),
    new Promise((resolve) => setTimeout(resolve, limit)),
  ])
}

type Orientation = "horizontal" | "vertical" | "both"

/**
 * The item that an arrow, Home, or End key moves to, or null if the key is
 * not a navigation key. Disabled items are skipped.
 */
export function nextByKey<T extends HTMLElement>(
  event: KeyboardEvent,
  items: T[],
  current: T | null,
  { orientation = "horizontal", loop = true, rtl = false }: { orientation?: Orientation; loop?: boolean; rtl?: boolean } = {}
): T | null {
  const enabled = items.filter((item) => !isDisabled(item))
  if (!enabled.length) return null
  const horizontal = orientation !== "vertical"
  const vertical = orientation !== "horizontal"
  let step = 0
  if (event.key === "Home") return enabled[0]
  if (event.key === "End") return enabled[enabled.length - 1]
  if (horizontal && event.key === "ArrowRight") step = rtl ? -1 : 1
  else if (horizontal && event.key === "ArrowLeft") step = rtl ? 1 : -1
  else if (vertical && event.key === "ArrowDown") step = 1
  else if (vertical && event.key === "ArrowUp") step = -1
  else return null
  const index = current ? enabled.indexOf(current) : -1
  if (index === -1) return step > 0 ? enabled[0] : enabled[enabled.length - 1]
  const next = index + step
  if (next < 0) return loop ? enabled[enabled.length - 1] : enabled[0]
  if (next >= enabled.length) return loop ? enabled[0] : enabled[enabled.length - 1]
  return enabled[next]
}

export function isDisabled(element: Element): boolean {
  return (
    (element as HTMLButtonElement).disabled === true ||
    element.getAttribute("aria-disabled") === "true" ||
    (element.hasAttribute("data-disabled") && element.getAttribute("data-disabled") !== "false")
  )
}

export function isRtl(element: Element): boolean {
  return getComputedStyle(element).direction === "rtl"
}

/**
 * Make one item of a set reachable by Tab and the rest by arrow keys only.
 */
export function roveTabindex(items: HTMLElement[], active: HTMLElement | null) {
  const target = active && !isDisabled(active) ? active : items.find((item) => !isDisabled(item)) ?? null
  for (const item of items) item.tabIndex = item === target ? 0 : -1
}

/**
 * Match items by the characters typed in quick succession, as a native
 * listbox does. Call `handle(event)` from a keydown listener.
 */
export function createTypeahead<T extends HTMLElement>(
  getItems: () => T[],
  onMatch: (item: T) => void,
  labelOf: (item: T) => string = item => item.dataset.label ?? item.textContent ?? "",
) {
  let buffer = ""
  let timer = 0
  return {
    handle(event: KeyboardEvent, current: T | null): boolean {
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false
      if (event.key === " " && !buffer) return false
      const key = event.key.toLowerCase()
      buffer = buffer === key ? key : buffer + key
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        buffer = ""
      }, 500)
      const items = getItems().filter((item) => !isDisabled(item))
      const start = current ? items.indexOf(current) : -1
      // A repeated single letter cycles through the items that start with it.
      const ordered = buffer.length === 1 ? [...items.slice(start + 1), ...items.slice(0, start + 1)] : items
      const match = ordered.find((item) => labelOf(item).trim().toLowerCase().startsWith(buffer))
      if (match) onMatch(match)
      return true
    },
  }
}

/* Layers: the stack of open popups and dialogs. Escape and an outside press
   act on the top one only, as they do in the React components. */

export interface Layer {
  /** Elements that count as inside the layer. */
  contains: () => (Element | null | undefined)[]
  dismiss: (reason: "escape" | "outside") => void
  /** Set to false to keep the layer open on an outside press. */
  outside?: boolean
}

const layers: Layer[] = []
let layersBound = false

function bindLayers() {
  if (layersBound || typeof document === "undefined") return
  layersBound = true
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return
    const top = layers[layers.length - 1]
    if (!top) return
    event.preventDefault()
    top.dismiss("escape")
  })
  document.addEventListener(
    "pointerdown",
    (event) => {
      const top = layers[layers.length - 1]
      if (!top || top.outside === false) return
      const path = event.composedPath()
      const inside = top.contains().some((element) => element && path.includes(element))
      if (!inside) top.dismiss("outside")
    },
    true
  )
}

/** Put a layer on top of the stack. Returns a function that removes it. */
export function pushLayer(layer: Layer): () => void {
  bindLayers()
  layers.push(layer)
  return () => {
    const index = layers.indexOf(layer)
    if (index !== -1) layers.splice(index, 1)
  }
}

let scrollLocks = 0
let restoreScroll: (() => void) | null = null

/** Stop the page behind a modal from scrolling. Returns a release function. */
export function lockScroll(): () => void {
  if (scrollLocks++ === 0) {
    const root = document.documentElement
    const previous = { overflow: root.style.overflow, paddingInlineEnd: root.style.paddingInlineEnd }
    const gutter = window.innerWidth - root.clientWidth
    root.style.overflow = "hidden"
    // Keep the layout from shifting when a classic scrollbar disappears.
    if (gutter > 0) root.style.paddingInlineEnd = `${gutter}px`
    restoreScroll = () => {
      root.style.overflow = previous.overflow
      root.style.paddingInlineEnd = previous.paddingInlineEnd
    }
  }
  let released = false
  return () => {
    if (released) return
    released = true
    if (--scrollLocks === 0) {
      restoreScroll?.()
      restoreScroll = null
    }
  }
}

/** Show an element in the top layer, above every stacking context. */
export function showInTopLayer(element: HTMLElement) {
  if (typeof element.showPopover !== "function") return
  if (!element.hasAttribute("popover")) element.setAttribute("popover", "manual")
  try {
    if (!element.matches(":popover-open")) element.showPopover()
  } catch {
    // Not connected, or already showing.
  }
}

export function hideFromTopLayer(element: HTMLElement) {
  if (typeof element.hidePopover !== "function") return
  try {
    if (element.matches(":popover-open")) element.hidePopover()
  } catch {
    // Already hidden.
  }
}
