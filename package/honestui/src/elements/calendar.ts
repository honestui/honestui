import { HuiElement, createPart, define, isRtl, setAttr } from "./core"
import { icon } from "./icons"

const iso = (date: Date) =>
  [String(date.getFullYear()).padStart(4, "0"), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-")
const parse = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T12:00:00`)
  return Number.isFinite(date.getTime()) && iso(date) === value ? date : null
}
const shiftDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12)
const shiftMonths = (date: Date, months: number) => {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1, 12)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12).getDate()
  first.setDate(Math.min(last, date.getDate()))
  return first
}

/** Month grid with keyboard navigation and single, multiple, or range selection. */
export class HuiCalendar extends HuiElement {
  static observedAttributes = ["value", "month", "mode", "min", "max", "lang", "week-start", "fixed-weeks", "show-outside-days", "name", "disabled"]
  #months: HTMLElement | null = null
  #hidden: HTMLInputElement | null = null
  #initial: string | undefined
  #focusDay = ""
  #key = ""

  get value() { return this.getAttribute("value") ?? "" }
  set value(value) { setAttr(this, "value", value) }
  get month() {
    const month = this.getAttribute("month")
    if (month && parse(`${month}-01`)) return month
    return (this.value.split(",")[0] || iso(new Date())).slice(0, 7)
  }
  set month(value) { setAttr(this, "month", value) }
  get #mode() { return this.getAttribute("mode") ?? "single" }
  get #weekStart() { return ((Number(this.getAttribute("week-start")) || 0) % 7 + 7) % 7 }
  get #selected() { return [...new Set(this.value.split(",").filter(value => parse(value)))].sort() }

  #allowed(day: string) {
    const min = this.getAttribute("min")
    const max = this.getAttribute("max")
    return !this.flag("disabled") && (!min || min <= day) && (!max || day <= max)
  }

  protected setup() {
    if (this.flag("today") && !this.hasAttribute("value")) this.value = iso(new Date())
    this.listen(this, "click", event => {
      const nav = this.closestPart<HTMLButtonElement>(event.target, "calendar-nav-button")
      if (nav) {
        const first = parse(`${this.month}-01`) ?? new Date()
        this.#focusDay = ""
        this.month = iso(shiftMonths(first, Number(nav.dataset.step))).slice(0, 7)
        this.sync()
        this.querySelector<HTMLButtonElement>(`.hui-calendar-nav-button[data-step="${nav.dataset.step}"]`)?.focus()
        return
      }
      const day = this.closestPart(event.target, "calendar-day")?.dataset.day
      if (!day || !this.#allowed(day)) return
      this.#focusDay = day
      const selected = this.#selected
      let values = [day]
      if (this.#mode === "range" && selected.length === 1) values = [selected[0], day].sort()
      if (this.#mode === "multiple") values = selected.includes(day) ? selected.filter(value => value !== day) : [...selected, day].sort()
      this.value = values.join(",")
      this.month = day.slice(0, 7)
      this.sync()
      this.#focus()
      this.emit("change", { value: this.#mode === "single" ? day : values })
    })
    this.listen(this, "keydown", event => {
      const day = this.closestPart(event.target, "calendar-day")?.dataset.day
      const date = day && parse(day)
      if (!date || event.defaultPrevented) return
      const rtl = isRtl(this) ? -1 : 1
      const offset = (date.getDay() - this.#weekStart + 7) % 7
      const days: Record<string, number> = { ArrowLeft: -rtl, ArrowRight: rtl, ArrowUp: -7, ArrowDown: 7, Home: -offset, End: 6 - offset }
      const months = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0
      if (!months && !Object.hasOwn(days, event.key)) return
      event.preventDefault()
      const next = months ? shiftMonths(date, months * (event.shiftKey ? 12 : 1)) : shiftDays(date, days[event.key])
      const key = iso(next)
      if (!this.#allowed(key)) return
      this.#focusDay = key
      this.month = key.slice(0, 7)
      this.sync()
      this.#focus()
    })
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#hidden?.form) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) this.value = this.#initial ?? ""
      })
    })
  }

  #focus() {
    this.querySelector<HTMLButtonElement>(`[data-day="${this.#focusDay}"] .hui-calendar-day-button`)?.focus({ preventScroll: true })
  }

  protected sync() {
    this.#initial ??= this.value
    this.classList.add("hui-calendar")
    setAttr(this, "data-mode", this.#mode)
    if (!this.#hidden) {
      this.#hidden = document.createElement("input")
      this.#hidden.type = "hidden"
      this.append(this.#hidden)
    }
    this.#hidden.name = this.getAttribute("name") ?? ""
    this.#hidden.disabled = this.flag("disabled")
    this.#hidden.value = this.value
    const month = parse(`${this.month}-01`) ?? new Date()
    month.setDate(1)
    const first = shiftDays(month, -((month.getDay() - this.#weekStart + 7) % 7))
    const today = iso(new Date())
    const selected = this.#selected
    const locale = this.lang || undefined
    const key = JSON.stringify([this.month, this.value, this.#mode, this.#weekStart, locale, this.#focusDay,
      this.getAttribute("min"), this.getAttribute("max"), this.getAttribute("show-outside-days"), this.flag("fixed-weeks"), this.flag("disabled")])
    if (key === this.#key) return
    this.#key = key
    const months = createPart("div", "calendar-months")
    const nav = createPart("nav", "calendar-nav")
    nav.setAttribute("aria-label", "Calendar navigation")
    for (const [step, glyph, label] of [[-1, "chevron-left", "Previous month"], [1, "chevron-right", "Next month"]] as const) {
      const button = createPart("button", "calendar-nav-button")
      button.type = "button"
      button.dataset.step = String(step)
      button.setAttribute("aria-label", label)
      button.append(icon(glyph, "calendar-chevron"))
      const candidate = shiftMonths(month, step)
      const end = new Date(candidate.getFullYear(), candidate.getMonth() + 1, 0)
      button.disabled = this.flag("disabled") ||
        (step < 0 ? Boolean(this.getAttribute("min") && iso(end) < this.getAttribute("min")!) :
          Boolean(this.getAttribute("max") && iso(candidate) > this.getAttribute("max")!))
      nav.append(button)
    }
    months.append(nav)
    const panel = createPart("div", "calendar-month")
    const caption = createPart("div", "calendar-month-caption")
    const label = createPart("span", "calendar-caption-label")
    label.textContent = month.toLocaleDateString(locale, { month: "long", year: "numeric" })
    label.setAttribute("role", "status")
    caption.append(label)
    const table = createPart("table", "calendar-month-grid")
    table.setAttribute("role", "grid")
    table.setAttribute("aria-label", label.textContent)
    table.setAttribute("aria-multiselectable", String(this.#mode !== "single"))
    const header = table.createTHead().insertRow()
    for (let index = 0; index < 7; index++) {
      const cell = createPart("th", "calendar-weekday")
      const day = shiftDays(first, index)
      cell.scope = "col"
      const short = day.toLocaleDateString(locale, { weekday: "short" })
      cell.textContent = !locale || locale.startsWith("en") ? short.slice(0, 2) : short
      cell.setAttribute("aria-label", day.toLocaleDateString(locale, { weekday: "long" }))
      header.append(cell)
    }
    const body = table.createTBody()
    const tabStops: HTMLButtonElement[] = []
    for (let row = 0; row < 6; row++) {
      const weekStart = shiftDays(first, row * 7)
      if (!this.flag("fixed-weeks") && row && weekStart.getMonth() !== month.getMonth()) break
      const week = body.insertRow()
      for (let index = 0; index < 7; index++) {
        const date = shiftDays(weekStart, index)
        const day = iso(date)
        const outside = date.getMonth() !== month.getMonth()
        const range = this.#mode === "range" && selected.length > 1
        const active = selected.includes(day) || (range && selected[0] < day && day < selected.at(-1)!)
        const cell = createPart("td", "calendar-day")
        cell.dataset.day = day
        setAttr(cell, "data-outside", outside ? "true" : null)
        setAttr(cell, "data-today", day === today ? "true" : null)
        setAttr(cell, "data-selected", active ? "true" : null)
        setAttr(cell, "data-range-start", range && day === selected[0] ? "true" : null)
        setAttr(cell, "data-range-end", range && day === selected.at(-1) ? "true" : null)
        setAttr(cell, "data-range-middle", range && active && !selected.includes(day) ? "true" : null)
        setAttr(cell, "aria-selected", String(active))
        cell.setAttribute("role", "gridcell")
        week.append(cell)
        if (outside && this.getAttribute("show-outside-days") === "false") continue
        const button = createPart("button", "calendar-day-button")
        button.type = "button"
        button.disabled = !this.#allowed(day)
        setAttr(cell, "data-disabled", button.disabled ? "true" : null)
        setAttr(button, "aria-current", day === today ? "date" : null)
        button.setAttribute("aria-label", date.toLocaleDateString(locale, { dateStyle: "full" }))
        button.tabIndex = -1
        button.textContent = String(date.getDate())
        cell.append(button)
        if (!outside && !button.disabled) tabStops.push(button)
      }
    }
    const target = [this.#focusDay, selected[0], today].map(day => tabStops.find(button => button.parentElement?.dataset.day === day)).find(Boolean) ?? tabStops[0]
    if (target) target.tabIndex = 0
    panel.append(caption, table)
    months.append(panel)
    if (this.#months) this.#months.replaceWith(months)
    else this.prepend(months)
    this.#months = months
  }
}

define("hui-calendar", HuiCalendar)

declare global {
  interface HTMLElementTagNameMap { "hui-calendar": HuiCalendar }
}
