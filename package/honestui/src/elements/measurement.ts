import { HuiElement, createPart, define, ensureId, setAttr, setFlag } from "./core"

abstract class HuiMeasurement extends HuiElement {
  static observedAttributes = ["min", "max", "value", "variant", "value-text", "value-label", "format", "locale", "lang", "data-segments"]
  protected abstract readonly family: "progress" | "meter"

  #ring() {
    const scope = "http://www.w3.org/2000/svg"
    const ring = document.createElementNS(scope, "svg")
    ring.classList.add(`hui-${this.family}-circular-track`)
    ring.setAttribute("aria-hidden", "true")
    ring.setAttribute("viewBox", "0 0 72 72")
    for (const layer of ["track", "indicator"]) {
      const circle = document.createElementNS(scope, "circle")
      circle.classList.add(`hui-${this.family}-circular-${layer}-circle`)
      for (const name of ["cx", "cy"]) circle.setAttribute(name, "36")
      circle.setAttribute("r", "32")
      if (layer === "indicator") {
        circle.setAttribute("pathLength", "100")
        circle.setAttribute("stroke-dasharray", "100")
      }
      ring.append(circle)
    }
    this.append(ring)
    return ring
  }

  get value(): number | null {
    const value = this.getAttribute("value")
    return value !== null && Number.isFinite(Number(value)) ? Number(value) : null
  }

  set value(value) { setAttr(this, "value", value) }

  #format(value: number, ratio: number) {
    const locale = this.getAttribute("locale") || this.lang || undefined
    const format = this.getAttribute("format")
    try {
      if (format) return new Intl.NumberFormat(locale, JSON.parse(format)).format(value)
      return new Intl.NumberFormat(locale, { style: "percent" }).format(ratio)
    } catch {
      return new Intl.NumberFormat(undefined, { style: "percent" }).format(ratio)
    }
  }

  protected sync() {
    const lower = Number(this.getAttribute("min") ?? 0)
    const upper = Number(this.getAttribute("max") ?? 100)
    const min = Number.isFinite(lower) ? lower : 0
    const max = Number.isFinite(upper) && upper > min ? upper : min + 1
    const value = this.value === null && this.family === "progress" ? null : Math.min(max, Math.max(min, this.value ?? min))
    const percentage = value === null ? 0 : (value - min) * 100 / (max - min)
    const label = this.find(`${this.family}-label`)
    this.classList.add(`hui-${this.family}`)
    setAttr(this, "role", this.family === "progress" ? "progressbar" : "meter")
    setAttr(this, "aria-valuemin", min)
    setAttr(this, "aria-valuemax", max)
    setAttr(this, "aria-valuenow", value)
    if (label) setAttr(this, "aria-labelledby", ensureId(label, `${this.family}-label`))
    const circular = this.getAttribute("variant") === "circular"
    setAttr(this, "data-variant", circular ? "circular" : "linear")
    const text = value === null ? "" : this.#format(value, percentage / 100)
    setAttr(this, "aria-valuetext", this.getAttribute("value-label") ?? (value === null ? "indeterminate progress" : text))
    this.style.setProperty(`--hui-${this.family}-percentage`, String(percentage))
    if (this.family === "meter") {
      const segments = Number(this.dataset.segments)
      if (Number.isSafeInteger(segments) && segments > 1) {
        this.style.setProperty("--hui-meter-segments", String(segments))
      } else {
        this.style.removeProperty("--hui-meter-segments")
        this.removeAttribute("data-segments")
      }
    }

    let track = this.find(`${this.family}-track`)
    if (!track && !circular) {
      track = createPart("div", `${this.family}-track`)
      this.append(track)
    }
    let indicator = this.find(`${this.family}-indicator`)
    if (!indicator && track) {
      indicator = createPart("div", `${this.family}-indicator`)
      track.append(indicator)
    }
    let ring = this.querySelector<SVGSVGElement>(`.hui-${this.family}-circular-track`)
    if (circular && !ring) ring = this.#ring()
    setFlag(ring, "hidden", !circular)
    if (track) track.hidden = circular
    let output = this.find(`${this.family}-value`)
    if (!output && circular) {
      output = createPart("span", `${this.family}-value`)
      this.append(output)
    }
    if (output) {
      const outputText = this.getAttribute("value-text") ?? output.dataset.valueText ?? text
      if (output.textContent !== outputText) output.textContent = outputText
      output.setAttribute("aria-hidden", "true")
    }
    if (this.family === "progress") {
      for (const part of [this, track, indicator, label, output]) {
        setFlag(part, "data-indeterminate", value === null)
        setFlag(part, "data-progressing", value !== null && value < max)
        setFlag(part, "data-complete", value === max)
      }
    }
  }
}

export class HuiProgress extends HuiMeasurement { protected readonly family = "progress" }
export class HuiMeter extends HuiMeasurement { protected readonly family = "meter" }

define("hui-progress", HuiProgress)
define("hui-meter", HuiMeter)

declare global {
  interface HTMLElementTagNameMap {
    "hui-progress": HuiProgress
    "hui-meter": HuiMeter
  }
}
