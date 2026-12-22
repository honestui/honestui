import { HuiElement, createPart, defaultAttr, define, isRtl, setAttr, setFlag } from "./core"

export class HuiSlider extends HuiElement {
  static observedAttributes = [
    "name", "min", "max", "step", "value", "multiple", "orientation", "disabled", "size", "aria-label", "aria-labelledby",
    "format", "locale", "thumb-labels", "show-value", "min-steps-between-values", "marks",
  ]
  #initial: string | undefined
  #initialValues: number[] | undefined
  #drag: { id: number; index: number } | null = null
  #badges = new WeakSet<Element>()

  get #vertical() { return this.getAttribute("orientation") === "vertical" }
  get #min() { return this.#number("min", 0) }
  get #max() {
    const max = this.#number("max", 100)
    return max > this.#min ? max : this.#min + 1
  }
  get #step() {
    const step = this.#number("step", 1)
    return step > 0 ? step : 1
  }
  get #inputs() { return this.findAll<HTMLInputElement>("slider-input") }
  get #track() { return this.find("slider-track") }

  get value(): number | number[] {
    const values = (this.getAttribute("value") ?? "").split(",").map(Number)
    const first = this.#clamp(values[0])
    return this.flag("multiple") ? [first, this.#clamp(values[1] ?? this.#max)].sort((a, b) => a - b) : first
  }

  set value(value) { setAttr(this, "value", Array.isArray(value) ? value.join(",") : value) }

  get #values() { return [this.value].flat() }

  #number(attribute: string, fallback: number) {
    const value = Number(this.getAttribute(attribute) ?? fallback)
    return Number.isFinite(value) ? value : fallback
  }

  #clamp(value: number) {
    return Number.isFinite(value) ? Math.min(this.#max, Math.max(this.#min, value)) : this.#min
  }

  #percent(value: number) { return (value - this.#min) / (this.#max - this.#min) * 100 }

  /** Where the thumb's centre sits. The thumb stays inside the track at both ends. */
  #position(percent: number) {
    return `calc(${percent}% + var(--hui-slider-thumb-size, 18px) * ${(50 - percent) / 100})`
  }

  #format() {
    try {
      const format = JSON.parse(this.getAttribute("format") ?? "{}")
      return new Intl.NumberFormat(this.getAttribute("locale") ?? undefined, format)
    } catch {
      return new Intl.NumberFormat()
    }
  }

  #thumbLabels(): string[] {
    try {
      const parsed: unknown = JSON.parse(this.getAttribute("thumb-labels") ?? "[]")
      return Array.isArray(parsed) ? parsed.filter((label): label is string => typeof label === "string") : []
    } catch {
      return []
    }
  }

  #marks(): { value: number; label?: string }[] {
    try {
      const parsed: unknown = JSON.parse(this.getAttribute("marks") ?? "[]")
      if (!Array.isArray(parsed)) return []
      const seen = new Set<number>()
      return parsed.filter(mark => {
        const value = mark?.value
        if (!Number.isFinite(value) || value < this.#min || value > this.#max || seen.has(value)) return false
        seen.add(value)
        return true
      })
    } catch {
      return []
    }
  }

  #drawMarks(track: HTMLElement, values: number[]) {
    const marks = this.#vertical ? [] : this.#marks()
    setFlag(this, "data-marks", marks.some(mark => mark.label != null))
    const drawn = this.findAll("slider-mark")
    for (const extra of drawn.slice(marks.length)) extra.remove()
    for (const [index, mark] of marks.entries()) {
      let part = drawn[index]
      if (!part) {
        part = createPart("span", "slider-mark")
        part.setAttribute("aria-hidden", "true")
        track.append(part)
      }
      part.style.setProperty("--slider-mark", String(this.#percent(mark.value) / 100))
      setAttr(part, "data-size", this.getAttribute("size"))
      const filled = mark.value <= Math.max(...values) && (values.length < 2 || mark.value >= Math.min(...values))
      setFlag(part, "data-filled", filled)
      let label = part.querySelector(".hui-slider-mark-label")
      if (mark.label == null) label?.remove()
      else {
        if (!label) {
          label = createPart("span", "slider-mark-label")
          part.append(label)
        }
        if (label.textContent !== String(mark.label)) label.textContent = String(mark.label)
      }
    }
  }

  protected setup() {
    this.listen(this, "input", event => {
      const inputs = this.#inputs
      const index = inputs.indexOf(event.target as HTMLInputElement)
      if (index < 0) return
      event.stopPropagation()
      this.#update(index, inputs[index].valueAsNumber)
    })
    this.listen(this, "change", event => {
      if (!this.#inputs.includes(event.target as HTMLInputElement)) return
      event.stopPropagation()
      this.emit("change", { value: this.value })
    })
    this.listen(this, "pointerdown", event => {
      const track = this.#track
      if (this.flag("disabled") || event.button !== 0 || !event.isPrimary || !track || !this.closestPart(event.target, "slider-control")) return
      event.preventDefault()
      const value = this.#pointerValue(event, track)
      const index = this.#values.reduce((best, entry, current, values) => Math.abs(entry - value) < Math.abs(values[best] - value) ? current : best, 0)
      this.#drag = { id: event.pointerId, index }
      this.#showDrag(index)
      track.setPointerCapture(event.pointerId)
      this.#inputs[index]?.focus({ preventScroll: true })
      this.#update(index, value)
    })
    this.listen(this, "pointermove", event => {
      const track = this.#track
      if (!track || this.#drag?.id !== event.pointerId) return
      this.#update(this.#drag.index, this.#pointerValue(event, track))
    })
    const finish = (event: PointerEvent) => {
      if (this.#drag?.id !== event.pointerId) return
      this.#drag = null
      this.#showDrag(-1)
      this.emit("change", { value: this.value })
    }
    this.listen(this, "pointerup", finish)
    this.listen(this, "pointercancel", finish)
    this.listen(this, "lostpointercapture", finish)
    this.listen(this.ownerDocument, "reset", event => {
      if (event.target !== this.#inputs[0]?.form) return
      queueMicrotask(() => {
        if (!event.defaultPrevented) setAttr(this, "value", this.#initial ?? null)
      })
    })
  }

  protected teardown() {
    this.#drag = null
    this.#showDrag(-1)
  }

  #showDrag(active: number) {
    for (const [index, thumb] of this.findAll("slider-thumb").entries()) {
      setFlag(thumb, "data-dragging", index === active)
      if (this.getAttribute("show-value") !== "active") continue
      const label = thumb.querySelector<HTMLElement>(".hui-slider-thumb-label")
      if (label) label.style.visibility = active >= 0 && index !== active ? "hidden" : ""
    }
  }

  #pointerValue(event: PointerEvent, track: HTMLElement) {
    const rect = track.getBoundingClientRect()
    const visual = track.querySelector(".hui-slider-thumb-visual")?.getBoundingClientRect()
    const thumb = (this.#vertical ? visual?.height : visual?.width) ?? 0
    const distance = this.#vertical ? rect.bottom - event.clientY
      : isRtl(this) ? rect.right - event.clientX : event.clientX - rect.left
    const length = (this.#vertical ? rect.height : rect.width) - thumb
    if (length <= 0) return this.#values[0]
    const ratio = (distance - thumb / 2) / length
    return this.#min + ratio * (this.#max - this.#min)
  }

  #update(index: number, value: number) {
    const values = this.#values
    const step = this.#step
    const rounded = Number((this.#min + Math.round((value - this.#min) / step) * step).toPrecision(12))
    const gap = Math.max(0, this.#number("min-steps-between-values", 0)) * step
    const minimum = index ? values[index - 1] + gap : this.#min
    const maximum = index < values.length - 1 ? values[index + 1] - gap : this.#max
    const clamped = minimum <= maximum ? Number(Math.min(maximum, Math.max(minimum, this.#clamp(rounded))).toPrecision(12)) : values[index]
    if (values[index] === clamped) {
      const input = this.#inputs[index]
      if (input && input.valueAsNumber !== clamped) input.value = String(clamped)
      return
    }
    values[index] = clamped
    this.value = this.flag("multiple") ? values : values[0]
    this.sync()
    this.emit("input", { value: this.value })
  }

  protected sync() {
    this.#initial ??= this.getAttribute("value") ?? ""
    this.#initialValues ??= this.#values
    this.classList.add("hui-slider")
    setAttr(this, "role", "group")
    setAttr(this, "data-size", this.getAttribute("size"))
    const orientation = this.#vertical ? "vertical" : "horizontal"
    let control = this.find("slider-control")
    if (!control) {
      control = createPart("div", "slider-control")
      this.append(control)
    }
    setFlag(this, "data-children", [...this.children].some(child => child !== control))
    let track = this.#track
    if (!track) {
      track = createPart("div", "slider-track")
      control.append(track)
    }
    let indicator = this.find("slider-indicator")
    if (!indicator) {
      indicator = createPart("div", "slider-indicator")
      track.append(indicator)
    }
    const values = this.#values
    const format = this.#format()
    const labels = this.#thumbLabels()
    const output = this.find("slider-value")
    if (output?.dataset.format) {
      const suffix = output.dataset.formatSuffix ??
        (output.dataset.format === "percent" ? "%" : output.dataset.format === "minutes" ? " min" : "")
      const label = values.map(value => format.format(value) + suffix).join(" – ")
      if (output.textContent !== label) output.textContent = label
    }
    setAttr(this, "data-variant", values.length === 2 ? "range" : "single")
    const start = values.length === 2 ? this.#percent(values[0]) : 0
    const end = this.#percent(values.at(-1)!)
    const range = values.length === 2
    indicator.style.setProperty("--hui-slider-start", range ? this.#position(start) : "0%")
    indicator.style.setProperty("--hui-slider-length", range
      ? `calc(${end - start}% - var(--hui-slider-thumb-size, 18px) * ${(end - start) / 100})`
      : this.#position(end))
    for (const part of [this, control, track, indicator]) {
      setAttr(part, "data-orientation", orientation)
      setFlag(part, "data-disabled", this.flag("disabled"))
    }
    this.#drawMarks(track, values)
    setAttr(this, "data-show-value", this.getAttribute("show-value") === "active" ? "active" : null)
    const showRange = range && this.getAttribute("show-value") !== "active"
    const gap = Math.max(0, this.#number("min-steps-between-values", 0)) * this.#step
    const thumbs = this.findAll("slider-thumb")
    for (const [index, value] of values.entries()) {
      const thumb = thumbs[index] ?? createPart("div", "slider-thumb")
      if (!thumb.parentElement) track.append(thumb)
      thumb.hidden = false
      setAttr(thumb, "data-index", index)
      setAttr(thumb, "data-orientation", orientation)
      setAttr(thumb, "data-size", this.getAttribute("size"))
      thumb.style.setProperty("--hui-slider-position", this.#position(this.#percent(value)))
      if (!thumb.querySelector(".hui-slider-thumb-visual")) thumb.append(createPart("span", "slider-thumb-visual"))
      let badge = thumb.querySelector<HTMLElement>(".hui-slider-thumb-label")
      if (this.flag("show-value") && (!showRange || index === 0)) {
        if (!badge) {
          badge = createPart("span", "slider-thumb-label")
          badge.setAttribute("aria-hidden", "true")
          this.#badges.add(badge)
          thumb.append(badge)
        }
        badge.style.setProperty("--slider-mark", String(this.#percent(value) / 100))
        badge.style.setProperty("--slider-shift", String(showRange ? (end - start) / 200 : 0))
        const text = showRange ? values.map(entry => format.format(entry)).join(" – ") : format.format(value)
        if (badge.textContent !== text) badge.textContent = text
      } else if (badge && this.#badges.has(badge)) badge.remove()
      let input = thumb.querySelector<HTMLInputElement>("input")
      if (!input) {
        input = createPart("input", "slider-input")
        thumb.append(input)
      }
      input.classList.add("hui-slider-input", "hui-check-native")
      input.type = "range"
      input.min = String(index ? Number((values[index - 1] + gap).toPrecision(12)) : this.#min)
      input.max = String(index < values.length - 1 ? Number((values[index + 1] - gap).toPrecision(12)) : this.#max)
      input.step = String(this.#step)
      input.name = this.getAttribute("name") ?? ""
      input.disabled = this.flag("disabled")
      input.defaultValue = String(this.#initialValues[index] ?? value)
      input.value = String(value)
      setAttr(input, "aria-orientation", orientation)
      const labeled = Boolean(input.labels?.length) || (index === 0 && Boolean(this.closest("hui-field")?.querySelector(".hui-field-label")))
      const label = values.length === 1 ? this.getAttribute("aria-label") ?? "Value" : index ? "Maximum value" : "Minimum value"
      if (labels[index] || (this.hasAttribute("aria-label") && values.length === 1)) setAttr(input, "aria-label", labels[index] ?? label)
      else if (!labeled || values.length > 1) defaultAttr(input, "aria-label", label)
      if (!range && this.hasAttribute("aria-labelledby")) setAttr(input, "aria-labelledby", this.getAttribute("aria-labelledby"))
      if (this.hasAttribute("format")) setAttr(input, "aria-valuetext", format.format(value))
    }
    for (const thumb of thumbs.slice(values.length)) {
      thumb.hidden = true
      const input = thumb.querySelector("input")
      if (input) input.disabled = true
    }
  }
}

define("hui-slider", HuiSlider)

declare global {
  interface HTMLElementTagNameMap { "hui-slider": HuiSlider }
}
