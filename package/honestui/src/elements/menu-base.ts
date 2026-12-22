import { createTypeahead, defaultAttr, ensureId, isDisabled, isRtl, nextByKey, setAttr, setFlag } from "./core"
import { HuiPopupElement } from "./popup"
import type { Align, PositionOptions, Side } from "./position"

const MENU_TAGS = "hui-menu,hui-dropdown-menu,hui-context-menu,hui-menubar-menu,hui-menu-submenu"

export abstract class HuiMenuBase extends HuiPopupElement {
  protected readonly context: boolean = false
  protected readonly submenu: boolean = false
  protected readonly itemFamily?: string
  protected readonly placement: { side: Side; align: Align; sideOffset: number; alignOffset?: number } =
    { side: "bottom", align: "start", sideOffset: 6 }
  #point: { x: number; y: number } | null = null
  #press: { x: number; y: number; timer: number } | null = null
  #typeahead = createTypeahead(() => this.#items, item => this.#highlight(item, true))
  #current: HTMLElement | null = null
  #pointerHighlight = false
  #openingKey: "ArrowDown" | "ArrowUp" | null = "ArrowDown"
  #restoreFocus = true
  #hoverTimer: ReturnType<typeof setTimeout> | undefined
  #hoverOpened = 0

  protected findAll<T extends HTMLElement = HTMLElement>(name: string) {
    return super.findAll<T>(name).filter(part => part.closest(MENU_TAGS) === this)
  }

  /** Keys that open the menu from its trigger, besides Enter and Space. */
  protected get openKeys(): string[] { return ["ArrowDown", "ArrowUp"] }

  get #itemPrefix() { return this.itemFamily ?? this.family }

  get #items() { return this.#allItems.filter(item => !item.closest("[hidden]")) }

  get #allItems() {
    const selector = ["item", "link-item", "checkbox-item", "radio-item", "sub-trigger", "subtrigger"]
      .map(part => `.hui-${this.#itemPrefix}-${part}`).join(",")
    return [...(this.popup?.querySelectorAll<HTMLElement>(selector) ?? [])]
      .filter(item => item.closest(MENU_TAGS) === this ||
        item.closest("hui-menu-submenu")?.parentElement?.closest(MENU_TAGS) === this &&
          item.matches(".hui-menu-sub-trigger,.hui-dropdown-menu-sub-trigger,.hui-context-menu-subtrigger"))
  }

  get #search() {
    return this.find<HTMLInputElement>(this.partName("search-input"))
  }

  protected setup() {
    this.listen(this, "select", event => {
      if (event.target instanceof Element && event.target !== this && event.target.closest(MENU_TAGS) !== this &&
          event.target.matches("hui-menu-submenu")) {
        // Wait for cancellation and link default handling before closing the ancestors.
        queueMicrotask(() => {
          const item = (event as CustomEvent<{ item: HTMLElement }>).detail?.item
          if (!event.defaultPrevented && item && this.#closesMenu(item)) this.request(false, "select")
        })
      }
    })
    if (this.context) this.#setupContextTrigger()
    else if (!this.submenu) this.#setupHover()
    // Focus can enter an item directly, without an arrow key or a pointer move.
    this.listen(this, "focusin", event => {
      if (!this.open || this.#search) return
      const item = this.#item(event.target)
      if (item && item !== this.#current) this.#highlight(isDisabled(item) ? null : item, false)
    })
    this.listen(this, "pointermove", event => {
      const item = this.#item(event.target)
      if (item && !isDisabled(item) && (item !== this.#current || !this.#pointerHighlight)) {
        this.#highlight(item, false, true)
      }
    })
    this.listen(this, "pointerout", event => {
      const item = this.#current
      if (!this.#pointerHighlight || !item || !(event.target instanceof Node) || !item.contains(event.target)) return
      if (!(event.relatedTarget instanceof Node) || !item.contains(event.relatedTarget)) this.#highlight(null, false)
    })
    this.listen(this, "click", (event) => {
      const trigger = this.closestPart(event.target, this.partName("trigger"))
      if (!this.context && trigger && !isDisabled(trigger)) {
        if (!this.open) this.#openingKey = event.detail === 0 ? "ArrowDown" : null
        this.#restoreFocus = true
        // A click that lands just after hovering opened the menu keeps it open.
        if (this.open && performance.now() - this.#hoverOpened < 500) return
        this.request(!this.open, "trigger")
        return
      }
      const item = this.#item(event.target)
      if (item && !isDisabled(item)) this.#select(item, event)
    })
    this.listen(this, "keydown", (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (!this.submenu && this.closestPart(event.target, this.partName("trigger"))) {
        const opens = this.context ? event.key === "ContextMenu" || (event.shiftKey && event.key === "F10") : this.openKeys.includes(event.key)
        if (!opens) return
        event.preventDefault()
        this.#point = null
        this.#openingKey = event.key === "ArrowUp" ? "ArrowUp" : "ArrowDown"
        this.#restoreFocus = true
        this.request(true, "keyboard")
        return
      }
      if (!this.open || !(event.target instanceof Element) || (event.target.closest(MENU_TAGS) !== this && !this.#item(event.target)) || !this.popup?.contains(event.target)) return

      if (event.key === "Tab") {
        this.#restoreFocus = false
        this.request(false, "tab")
        return
      }
      const search = event.target === this.#search
      // Leaving a hovered row clears its highlight but can leave keyboard focus on a row.
      if (!search && !this.#current) {
        const item = this.#item(event.target)
        if (item && !isDisabled(item)) this.#highlight(item, false)
      }
      const next = !search || !["Home", "End"].includes(event.key)
        ? nextByKey(event, this.#items, this.#current, { orientation: "vertical", rtl: isRtl(this) })
        : null
      if (next) {
        event.preventDefault()
        this.#highlight(next, !search)
      } else if ((event.key === " " && !search || event.key === "Enter") && this.#current) {
        event.preventDefault()
        this.#current.click()
      } else if (!search) {
        this.#typeahead.handle(event, this.#current)
      }
    })
    this.listen(this, "input", (event) => {
      if (event.target === this.#search) this.#filter()
    })
  }

  protected teardown() {
    this.#cancelPress()
    clearTimeout(this.#hoverTimer)
    super.teardown()
  }

  #cancelPress() {
    if (!this.#press) return
    window.clearTimeout(this.#press.timer)
    this.#press = null
  }

  #openAt(x: number, y: number) {
    this.#point = { x, y }
    this.#openingKey = this.#search ? "ArrowDown" : null
    this.#restoreFocus = true
    this.request(true, "contextmenu")
    this.requestSync()
  }

  #setupHover() {
    this.listen(this, "pointerover", event => {
      if (event.pointerType === "touch" || !this.flag("open-on-hover")) return
      clearTimeout(this.#hoverTimer)
      const trigger = this.closestPart(event.target, this.partName("trigger"))
      if (!trigger || this.open || isDisabled(trigger)) return
      this.#hoverTimer = setTimeout(() => {
        if (this.open) return
        this.#openingKey = null
        this.#restoreFocus = true
        this.#hoverOpened = performance.now()
        this.request(true, "hover")
      }, 100)
    })
    this.listen(this, "pointerout", event => {
      if (event.pointerType === "touch" || !this.flag("open-on-hover")) return
      if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return
      clearTimeout(this.#hoverTimer)
      this.#hoverTimer = setTimeout(() => this.request(false, "hover"), 180)
    })
  }

  #setupContextTrigger() {
    this.listen(this, "contextmenu", event => {
      if (!this.closestPart(event.target, this.partName("trigger"))) return
      event.preventDefault()
      this.#cancelPress()
      this.#openAt(event.clientX, event.clientY)
    })
    this.listen(this, "touchstart", event => {
      this.#cancelPress()
      if (event.touches.length !== 1 || !this.closestPart(event.target, this.partName("trigger"))) return
      const { clientX: x, clientY: y } = event.touches[0]
      const timer = window.setTimeout(() => {
        this.#press = null
        this.#openAt(x, y)
      }, 500)
      this.#press = { x, y, timer }
    }, { passive: true })
    this.listen(this, "touchmove", event => {
      const press = this.#press
      if (!press) return
      const touch = event.touches[0]
      if (event.touches.length !== 1 || Math.abs(touch.clientX - press.x) > 10 || Math.abs(touch.clientY - press.y) > 10) this.#cancelPress()
    }, { passive: true })
    this.listen(this, "touchend", () => this.#cancelPress())
    this.listen(this, "touchcancel", () => this.#cancelPress())
  }

  #item(target: EventTarget | null) {
    return target instanceof Element ? this.#items.find(item => item.contains(target)) : null
  }

  #filter() {
    const search = this.#search
    if (!search) return
    const items = this.#allItems
    const query = search.value.trim().toLocaleLowerCase()
    for (const item of items) {
      const value = item.getAttribute("data-value") ?? item.textContent ?? ""
      item.hidden = !value.toLocaleLowerCase().includes(query)
    }
    this.#syncEmpty()
    this.#highlight(this.open ? this.#items.find(item => !isDisabled(item)) ?? null : null, false)
    if (this.open) this.requestSync()
  }

  #syncEmpty() {
    const empty = this.find(this.partName("empty-state"))
    if (!empty) return
    empty.hidden = this.#allItems.some(item => !item.hidden)
    setFlag(empty, "data-empty", !empty.hidden)
  }

  #highlight(item: HTMLElement | null, focus: boolean, pointer = false) {
    this.#current = item
    this.#pointerHighlight = pointer
    for (const candidate of this.#allItems) {
      setFlag(candidate, "data-highlighted", candidate === item)
      if (this.#search) setAttr(candidate, "aria-selected", String(candidate === item))
      candidate.tabIndex = candidate === item && !this.#search ? 0 : -1
    }
    setAttr(this.#search, "aria-activedescendant", item ? ensureId(item, "menu-item") : null)
    if (focus) item?.focus({ preventScroll: true })
    item?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  #select(item: HTMLElement, event: Event) {
    const value = item.getAttribute("data-value") ?? item.textContent?.trim() ?? ""
    if (item.matches(".hui-menu-sub-trigger,.hui-dropdown-menu-sub-trigger,.hui-context-menu-subtrigger")) return
    if (!this.emit("select", { value, item }, true)) {
      event.preventDefault()
      return
    }
    const role = item.getAttribute("role")
    if (role === "menuitemcheckbox") {
      const checked = !item.hasAttribute("data-checked")
      setFlag(item, "data-checked", checked)
      this.emit("change", { value, checked })
    }
    if (role === "menuitemradio") {
      const group = item.closest(`.hui-${this.#itemPrefix}-radio-group`)
      for (const radio of group?.querySelectorAll('[role="menuitemradio"]') ?? [item]) setFlag(radio, "data-checked", radio === item)
      this.emit("change", { value })
    }
    this.requestSync()
    if (this.#closesMenu(item)) this.request(false, "select")
  }

  /** Checkbox and radio items keep the menu open unless told otherwise. */
  #closesMenu(item: HTMLElement) {
    const closes = item.getAttribute("close-on-click")
    return closes === null ? !/checkbox|radio/.test(item.getAttribute("role") ?? "") : closes !== "false"
  }

  protected positionOptions(): PositionOptions {
    return { ...super.positionOptions(), ...(this.#point ? { point: this.#point } : {}) }
  }

  protected syncTrigger(popup: HTMLElement, open: boolean) {
    // A context menu may be attached to an ordinary surface. Generic
    // elements cannot expose aria-expanded like menu buttons do.
    super.syncTrigger(popup, open, !this.context)
    const search = this.#search
    const list = search ? this.find(this.partName("search-list")) : null
    setAttr(this.trigger, "aria-haspopup", search ? "dialog" : "menu")
    setAttr(popup, "role", search ? "dialog" : "menu")
    if (search && list) {
      defaultAttr(popup, "aria-label", search.getAttribute("aria-label") ?? "Search menu items")
      setAttr(search, "role", "combobox")
      setAttr(search, "aria-autocomplete", "list")
      setAttr(search, "aria-expanded", String(open))
      setAttr(search, "aria-controls", ensureId(list, "menu-search-list"))
      setAttr(list, "role", "listbox")
    }
    this.#syncEmpty()
    defaultAttr(popup, "tabindex", "-1")
    for (const item of this.#allItems) {
      const checkbox = item.classList.contains(`hui-${this.#itemPrefix}-checkbox-item`)
      const radio = item.classList.contains(`hui-${this.#itemPrefix}-radio-item`)
      setAttr(item, "role", search ? "option" : checkbox ? "menuitemcheckbox" : radio ? "menuitemradio" : "menuitem")
      if (item instanceof HTMLButtonElement) defaultAttr(item, "type", "button")
      if (checkbox || radio) {
        const checked = item.hasAttribute("data-checked")
        setAttr(item, "aria-checked", String(checked))
        setFlag(item, "data-unchecked", !checked)
      }
      if (isDisabled(item)) setAttr(item, "aria-disabled", "true")
      item.tabIndex = item === this.#current && open && !this.#search ? 0 : -1
    }
  }

  protected opened(popup: HTMLElement) {
    const enabled = this.#items.filter(item => !isDisabled(item))
    const key = this.#openingKey
    this.#openingKey = "ArrowDown"
    const item = key ? key === "ArrowUp" ? enabled.at(-1) : enabled[0] : null
    requestAnimationFrame(() => {
      if (!this.open) return
      this.#highlight(item ?? null, !this.#search)
      if (this.#search) this.#search.focus({ preventScroll: true })
      else if (!item) popup.focus({ preventScroll: true })
    })
  }

  protected closing(popup: HTMLElement) {
    if (this.#restoreFocus && popup.contains(this.ownerDocument.activeElement)) this.trigger?.focus({ preventScroll: true })
    for (const menu of popup.querySelectorAll("hui-menu-submenu[open]")) menu.removeAttribute("open")
    this.#current = null
    this.#pointerHighlight = false
    if (this.#search) this.#search.value = ""
    this.#filter()

  }
}
