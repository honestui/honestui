import type { ElementType } from "react"
import { define, setAttr } from "../elements/core"
import { HuiReactEmbed, type EmbedOptions } from "./embed"
import { shaders } from "./shaders"

const WRAPPERS = new Set([
  "ai-glow-border", "ascii", "chromatic-image", "contour-lines", "dissolve",
  "dither-wave", "dot-grid", "dotted-globe", "fluted-glass", "guilloche",
  "halftone", "iridescent-foil", "iso-blocks", "line-waves", "liquid-glass",
  "magnet-field", "perspective-grid", "pixelate", "pulsing-border",
  "reaction-diffusion", "ripple", "shimmer-text", "signal-grid", "silk",
  "truchet",
])

function attributeValue(value: string): unknown {
  if (value === "") return true
  if (/^(?:true|false|-?\d|\[|\{)/.test(value)) {
    try { return JSON.parse(value) } catch { /* Keep CSS values such as 1rem. */ }
  }
  return value
}

/** Displays an Honest UI shader from attributes, JSON, or options. It loads its own React runtime. */
export class HuiShader extends HuiReactEmbed {
  static observedAttributes = [...HuiReactEmbed.observedAttributes, "name", "paused"]
  protected readonly catalog = shaders
  #attributes: MutationObserver | null = null

  get type() { return this.getAttribute("name") ?? super.type }
  set type(value) { setAttr(this, "name", value) }
  get props() { return this.options }
  set props(value) { this.options = value }

  protected setup() {
    this.#attributes = new MutationObserver(records => {
      if (records.some(record => record.attributeName && this.#isOption(record.attributeName))) this.requestSync()
    })
    this.#attributes.observe(this, { attributes: true })
  }

  protected teardown() {
    this.#attributes?.disconnect()
    super.teardown()
  }

  #isOption(name: string) {
    return !["class", "id", "style", "name", "type", "height", "role", "slot", "hidden"].includes(name) &&
      !name.startsWith("aria-") && !name.startsWith("data-")
  }

  protected readOptions() {
    const options = super.readOptions()
    if (!options || typeof options !== "object" || Array.isArray(options)) return options
    const attributes = Object.fromEntries([...this.attributes].filter(attribute => this.#isOption(attribute.name)).map(attribute => [
      (attribute.name === "shader-height" ? "height" : attribute.name).replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      // Empty alt text marks a decorative image, so it stays a string.
      /(?:^|-)alt$/.test(attribute.name) ? attribute.value : attributeValue(attribute.value),
    ]))
    return { ...attributes, ...options }
  }

  protected async content(component: ElementType, options: EmbedOptions) {
    const { createElement } = await import("./runtime")
    if (!WRAPPERS.has(this.type) || options.children !== undefined) return createElement(component, options)
    const { ShaderContent, hasShaderContent } = await import("./shader-content")
    if (!hasShaderContent(this)) return createElement(component, options)
    return createElement(component, options, createElement(ShaderContent, { host: this }))
  }
}

define("hui-shader", HuiShader)

declare global {
  interface HTMLElementTagNameMap {
    "hui-shader": HuiShader
  }
}
