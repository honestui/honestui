import { HuiElement, createPart, defaultAttr, define, prefersReducedMotion, setAttr, setFlag } from "./core"
import { icon, type IconName } from "./icons"

const LABELS = {
  status: "Slide {position} of {count}",
  slide: "{position} of {count}",
  dot: "Go to slide {position}",
  previous: "Previous slide",
  next: "Next slide",
  play: "Play slideshow",
  pause: "Pause slideshow",
}

function fill(template: string, position: number, count: number) {
  return template.replaceAll("{position}", String(position)).replaceAll("{count}", String(count))
}

/**
 * `<hui-carousel>`: slides that page with native scroll snapping.
 *
 * ```html
 * <hui-carousel aria-label="Featured templates">
 *   <div class="hui-carousel-content">
 *     <div class="hui-carousel-item">Invoice</div>
 *     <div class="hui-carousel-item">Receipt</div>
 *     <div class="hui-carousel-item">Quote</div>
 *   </div>
 *   <button class="hui-carousel-previous"></button>
 *   <button class="hui-carousel-next"></button>
 *   <div class="hui-carousel-dots"></div>
 * </hui-carousel>
 * ```
 *
 * The buttons and the dots are optional. Leave them empty and the element
 * fills in the icons, the dots, and their names. Touch, trackpad, and wheel
 * scroll the slides without a script; the element adds the buttons, the arrow
 * keys, and the announcement of the new position.
 *
 * Attributes: `index` (the active slide, from 0), `orientation` (`horizontal`
 * or `vertical`), `loop`, and `autoplay` (milliseconds with a play/pause
 * button). For translation use `previous-label`, `next-label`, `play-label`, `pause-label`,
 * `status-label`, `slide-label`, and `dot-label`, where `{position}` and
 * `{count}` stand for the numbers. Give the element an `aria-label`. Fires
 * `change` when the active slide changes, with its position in
 * `event.detail.index`.
 */
export class HuiCarousel extends HuiElement {
  static observedAttributes = [
    "index",
    "orientation",
    "loop",
    "autoplay",
    "play-label",
    "pause-label",
    "previous-label",
    "next-label",
    "status-label",
    "slide-label",
    "dot-label",
  ]

  #resize: ResizeObserver | null = null
  #frame = 0
  #playChoice: boolean | null = null
  #playing = false
  #hovered = false
  #visible = false
  #playback: AbortController | null = null
  #timer = 0
  #interval = 0
  #index = 0
  #previousIndex = 0
  // The `index` the element wrote itself, to tell it from one that was asked for.
  #written: string | null = null
  #edges = { atStart: true, atEnd: true }
  #measured = false
  // Set while a script moves the carousel, so that move fires no event.
  #quiet = false
  #quietTimer = 0
  #icons = new WeakMap<Element, IconName>()
  #names = new WeakMap<Element, string>()

  /** Position of the slide at the start edge, from 0. */
  get index(): number {
    return this.#index
  }

  set index(next: number) {
    setAttr(this, "index", next)
  }

  /** Number of slides. */
  get count(): number {
    return this.findAll("carousel-item").length
  }

  get orientation(): "horizontal" | "vertical" {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal"
  }

  set orientation(next: "horizontal" | "vertical") {
    setAttr(this, "orientation", next)
  }

  get loop(): boolean {
    return this.flag("loop")
  }

  set loop(next: boolean) {
    setFlag(this, "loop", next)
  }

  /** Scroll to the slide before the active one, or to the last one from the first with `loop`. */
  previous() {
    if (this.loop && this.#edges.atStart) this.#scrollToIndex(this.count - 1)
    else this.#scrollToIndex(this.#previousIndex)
  }

  /** Scroll to the slide after the active one, or to the first one from the last with `loop`. */
  next() {
    if (this.loop && this.#edges.atEnd) this.#scrollToIndex(0)
    else this.#scrollToIndex(this.#index + 1)
  }

  /** Scroll to the slide at `index`. */
  goTo(index: number) {
    this.#scrollToIndex(index)
  }

  protected setup() {
    this.listen(this, "click", (event) => {
      if (this.closestPart(event.target, "carousel-play-pause")) {
        this.#playChoice = !this.#playing
        if (this.#playChoice && !this.loop && this.#edges.atEnd) this.goTo(0)
        this.#updatePlayback()
      } else if (this.closestPart(event.target, "carousel-previous")) this.#byUser(() => this.previous())
      else if (this.closestPart(event.target, "carousel-next")) this.#byUser(() => this.next())
      else {
        const dot = this.closestPart(event.target, "carousel-dot")
        if (dot) this.#byUser(() => this.#scrollToIndex(this.findAll("carousel-dot").indexOf(dot)))
      }
    })
    this.listen(this, "keydown", (event) => {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || !(event.target instanceof Element)) return
      // Typing in a field inside a slide keeps its own arrow keys, and a
      // carousel inside a slide handles its own.
      if (event.target instanceof HTMLElement && event.target.isContentEditable) return
      if (event.target.closest("input, textarea, select, [role='slider'], [role='tablist'], [role='radiogroup'], [role='listbox'], [role='combobox'], [role='spinbutton'], [role='grid']")) return
      if (event.target.closest(this.localName) !== this) return
      const vertical = this.orientation === "vertical"
      const rtl = !vertical && getComputedStyle(this).direction === "rtl"
      const previousKey = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
      const nextKey = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault()
        this.#byUser(() => this.#scrollToIndex(event.key === "Home" ? 0 : this.count - 1))
        return
      }
      if (event.key !== previousKey && event.key !== nextKey) return
      event.preventDefault()
      this.#byUser(() => (event.key === previousKey ? this.previous() : this.next()))
    })
    // `scroll` does not bubble, so it is caught on the way down.
    this.listen(
      this,
      "scroll",
      (event) => {
        if (event.target === this.find("carousel-content")) this.#schedule()
      },
      { capture: true, passive: true }
    )
    // A swipe, a wheel, or a drag of the page's own scrollbar is the user's.
    for (const type of ["pointerdown", "wheel", "touchstart"] as const) {
      this.listen(this, type, () => this.#byUser(), { passive: true })
    }
    if (typeof ResizeObserver === "function") this.#resize = new ResizeObserver(() => this.#schedule())
  }

  protected teardown() {
    cancelAnimationFrame(this.#frame)
    this.#frame = 0
    clearTimeout(this.#quietTimer)
    this.#resize?.disconnect()
    this.#resize = null
    this.#measured = false
    this.#playback?.abort()
    this.#playback = null
    clearTimeout(this.#timer)
    this.#timer = 0
  }

  // Add observers only for carousels that actually rotate. Hover and
  // visibility are temporary holds, while keyboard entry is a lasting stop.
  #observePlayback() {
    const { signal } = this.#playback = new AbortController()
    this.#hovered = this.matches(":hover")
    this.#visible = typeof IntersectionObserver === "undefined"
    const update = () => this.#updatePlayback()
    if (!this.#visible) {
      const observer = new IntersectionObserver(([entry]) => {
        if (signal.aborted) return
        this.#visible = entry.isIntersecting
        update()
      })
      observer.observe(this)
      signal.addEventListener("abort", () => observer.disconnect())
    }
    this.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return
      this.#hovered = true
      update()
    }, { signal })
    this.addEventListener("pointerleave", () => {
      this.#hovered = false
      update()
    }, { signal })
    this.addEventListener("focusin", event => {
      if (event.target instanceof Element && event.target.matches(":focus-visible")) {
        this.#playChoice = false
        update()
      }
    }, { signal })
    this.ownerDocument.addEventListener("visibilitychange", update, { signal })
    this.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").addEventListener("change", update, { signal })
  }

  #updatePlayback(reset = false) {
    const controls = this.findAll<HTMLButtonElement>("carousel-play-pause")
    const delay = Number(this.getAttribute("autoplay"))
    const enabled = controls.length > 0 && Number.isFinite(delay) && delay > 0
    if (enabled && !this.#playback) this.#observePlayback()
    if (!enabled && this.#playback) {
      this.#playback.abort()
      this.#playback = null
      this.#playChoice = null
    }
    const canMove = !this.#edges.atStart || !this.#edges.atEnd
    this.#playing = enabled && canMove && (this.loop || !this.#edges.atEnd) &&
      (this.#playChoice ?? !prefersReducedMotion())
    const running = this.#playing && this.#visible && !this.#hovered && !this.ownerDocument.hidden
    for (const button of controls) {
      defaultAttr(button, "type", "button")
      const disabled = !enabled || !canMove
      if (button.disabled !== disabled) button.disabled = disabled
      const name = this.#playing ? "pause" : "play"
      this.#name(button, this.#label(name))
      this.#drawIcon(button, name, "play-pause")
    }
    setAttr(this.find("carousel-status"), "aria-live", running ? "off" : "polite")
    if (reset || !running || delay !== this.#interval) {
      clearTimeout(this.#timer)
      this.#timer = 0
    }
    this.#interval = delay
    if (running && !this.#timer) {
      this.#timer = window.setTimeout(() => {
        this.#timer = 0
        this.next()
      }, delay)
    }
  }

  #label(name: keyof typeof LABELS, position = 0, count = 0) {
    return fill(this.getAttribute(`${name}-label`) ?? LABELS[name], position, count)
  }

  #byUser(action?: () => void) {
    clearTimeout(this.#quietTimer)
    this.#quiet = false
    action?.()
  }

  #schedule() {
    if (!this.#frame) this.#frame = requestAnimationFrame(() => this.#measure())
  }

  #scrollToIndex(target: number, behavior?: ScrollBehavior) {
    const viewport = this.find("carousel-content")
    const items = this.findAll("carousel-item")
    if (!viewport || !items.length || !Number.isFinite(target)) return
    const item = items[Math.max(0, Math.min(items.length - 1, Math.trunc(target)))]
    const box = viewport.getBoundingClientRect()
    const rect = item.getBoundingClientRect()
    const smooth = behavior ?? (prefersReducedMotion() ? "auto" : "smooth")
    if (this.orientation === "vertical") viewport.scrollBy({ top: rect.top - box.top, behavior: smooth })
    else {
      const rtl = getComputedStyle(viewport).direction === "rtl"
      viewport.scrollBy({ left: rtl ? rect.right - box.right : rect.left - box.left, behavior: smooth })
    }
  }

  /**
   * Read the scroll position. The active slide is the one whose start edge is
   * closest to the viewport's start edge, which also works for several slides
   * per view and for RTL, where `scrollLeft` is negative.
   */
  #measure() {
    this.#frame = 0
    const viewport = this.find("carousel-content")
    if (!viewport) return
    const items = this.findAll("carousel-item")
    const vertical = this.orientation === "vertical"
    const rtl = !vertical && getComputedStyle(viewport).direction === "rtl"
    const scroll = vertical ? viewport.scrollTop : Math.abs(viewport.scrollLeft)
    const max = vertical ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth
    this.#edges = { atStart: scroll <= 1, atEnd: scroll >= max - 1 }

    this.#previousIndex = 0
    let index = 0
    if (items.length) {
      const box = viewport.getBoundingClientRect()
      let closest = Infinity
      for (const [position, item] of items.entries()) {
        const rect = item.getBoundingClientRect()
        const offset = vertical
          ? rect.top - box.top
          : rtl
            ? box.right - rect.right
            : rect.left - box.left
        if (offset < -1) this.#previousIndex = position
        const distance = Math.abs(offset)
        if (distance < closest) {
          closest = distance
          index = position
        }
      }
      // At the end edge the last slide may never reach the start edge when
      // several slides share the view, so the last one counts as active.
      if (scroll >= max - 1 && max > 0) index = items.length - 1
    }

    const first = !this.#measured
    this.#measured = true
    const changed = index !== this.#index
    this.#index = index
    if (!first || this.hasAttribute("index")) {
      this.#written = String(index)
      setAttr(this, "index", index)
    }
    this.#updatePlayback(changed)
    this.#paint(items)
    if (changed && !first && !this.#quiet) this.emit("change", { index })
  }

  /** Write everything that follows from the active slide and the edges. */
  #paint(items: HTMLElement[]) {
    const count = items.length
    const loop = this.loop
    for (const button of this.findAll<HTMLButtonElement>("carousel-previous")) {
      button.disabled = loop ? this.#edges.atStart && this.#edges.atEnd : this.#edges.atStart
    }
    for (const button of this.findAll<HTMLButtonElement>("carousel-next")) {
      button.disabled = loop ? this.#edges.atStart && this.#edges.atEnd : this.#edges.atEnd
    }
    for (const [position, dot] of this.findAll("carousel-dot").entries()) {
      const active = position === this.#index
      setFlag(dot, "data-active", active)
      setAttr(dot, "aria-current", active ? "true" : null)
    }
    const status = this.find("carousel-status")
    const text = count ? this.#label("status", this.#index + 1, count) : ""
    if (status && status.textContent !== text) status.textContent = text
  }

  /** Give a part a name, unless the page has given it one of its own. */
  #name(element: Element, label: string) {
    const current = element.getAttribute("aria-label")
    if (current !== null && current !== this.#names.get(element)) return
    this.#names.set(element, label)
    setAttr(element, "aria-label", label)
  }

  #button(button: HTMLElement, part: "previous" | "next", vertical: boolean) {
    if (button instanceof HTMLButtonElement) defaultAttr(button, "type", "button")
    this.#name(button, this.#label(part))
    const name: IconName = vertical
      ? part === "previous"
        ? "chevron-up"
        : "chevron-down"
      : part === "previous"
        ? "chevron-left"
        : "chevron-right"
    this.#drawIcon(button, name, part)
  }

  #drawIcon(button: HTMLElement, name: IconName, part: string) {
    const drawn = [...button.children].find((child) => this.#icons.has(child))
    // Keep custom button content. Only replace icons added by the element.
    if (drawn ? this.#icons.get(drawn) !== name : !button.childNodes.length) {
      const next = icon(name, `carousel-${part}-icon`)
      this.#icons.set(next, name)
      if (drawn) drawn.replaceWith(next)
      else button.append(next)
    }
  }

  protected sync() {
    const viewport = this.find("carousel-content")
    const items = this.findAll("carousel-item")
    const orientation = this.orientation
    const vertical = orientation === "vertical"
    const count = items.length

    setAttr(this, "role", "region")
    setAttr(this, "aria-roledescription", "carousel")
    setAttr(this, "data-orientation", orientation)
    setAttr(viewport, "data-orientation", orientation)
    if (viewport && !viewport.hasAttribute("tabindex")) viewport.tabIndex = 0

    for (const [position, item] of items.entries()) {
      setAttr(item, "role", "group")
      setAttr(item, "aria-roledescription", "slide")
      this.#name(item, this.#label("slide", position + 1, count))
    }
    for (const button of this.findAll("carousel-previous")) this.#button(button, "previous", vertical)
    for (const button of this.findAll("carousel-next")) this.#button(button, "next", vertical)

    // One dot per slide. Dots the page wrote are kept; the rest are added or
    // taken off the end.
    for (const group of this.findAll("carousel-dots")) {
      const dots = [...group.querySelectorAll<HTMLElement>(":scope > .hui-carousel-dot")]
      for (const extra of dots.slice(count)) extra.remove()
      for (let position = dots.length; position < count; position++) group.append(createPart("button", "carousel-dot"))
    }
    for (const [position, dot] of this.findAll("carousel-dot").entries()) {
      if (dot instanceof HTMLButtonElement) defaultAttr(dot, "type", "button")
      this.#name(dot, this.#label("dot", position + 1, count))
      if (!dot.querySelector(".hui-carousel-dot-indicator")) {
        const indicator = createPart("span", "carousel-dot-indicator")
        indicator.setAttribute("aria-hidden", "true")
        dot.append(indicator)
      }
    }

    // The status announces the new position after a button, key, or swipe
    // moves the carousel. It is polite, so it waits for the user to pause.
    let status = this.find("carousel-status")
    if (!status) {
      status = createPart("span", "carousel-status")
      this.append(status)
    }
    setAttr(status, "aria-atomic", "true")

    if (viewport && this.#resize) {
      this.#resize.disconnect()
      this.#resize.observe(viewport)
      for (const item of items) this.#resize.observe(item)
    }

    const first = !this.#measured
    // Measuring writes the attribute, so read the request first.
    const asked = this.getAttribute("index")
    const wanted = asked === null || asked === this.#written ? NaN : Number(asked)
    cancelAnimationFrame(this.#frame)
    this.#measure()
    // An `index` the page or a script set, as opposed to one read from the
    // scroll position, is a request to go there. The first one does not animate.
    if (Number.isInteger(wanted) && wanted !== this.#index && wanted >= 0 && wanted < count) {
      this.#quiet = true
      clearTimeout(this.#quietTimer)
      this.#quietTimer = window.setTimeout(() => {
        this.#quiet = false
      }, 1000)
      this.#scrollToIndex(wanted, first ? "instant" : undefined)
    }
  }
}

define("hui-carousel", HuiCarousel)

declare global {
  interface HTMLElementTagNameMap {
    "hui-carousel": HuiCarousel
  }
}
