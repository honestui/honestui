import type { ElementType, ReactNode } from "react"
import { HuiElement, setAttr } from "../elements/core"
import type { mountEmbed } from "./runtime"

export type EmbedOptions = Record<string, unknown>
export type EmbedCatalog = Record<string, () => Promise<ElementType>>

export abstract class HuiReactEmbed extends HuiElement {
  static observedAttributes = ["type", "height"]
  protected abstract readonly catalog: EmbedCatalog
  protected readonly defaultHeight: string = ""
  protected abstract content(component: ElementType, options: EmbedOptions): Promise<ReactNode>
  #mount: HTMLDivElement | null = null
  #root: ReturnType<typeof mountEmbed> | null = null
  #options: EmbedOptions | null = null
  #revision = 0
  #definition: HTMLScriptElement | null = null
  #definitionObserver: MutationObserver | null = null

  get type() { return this.getAttribute("type") ?? "" }
  set type(value) { setAttr(this, "type", value) }
  get options() { return this.#options }
  set options(value) {
    this.#options = value
    this.requestSync()
  }

  protected shouldSync(record: MutationRecord) {
    return record.type === "childList" && record.target === this
  }

  protected teardown() {
    this.#revision++
    this.#root?.unmount()
    this.#root = null
    this.#definitionObserver?.disconnect()
    this.#definition = null
  }

  protected sync() {
    if (!this.#mount) {
      this.#mount = document.createElement("div")
      this.#mount.className = "hui-embed-mount"
      this.append(this.#mount)
    }
    const definition = [...this.children].find((child): child is HTMLScriptElement =>
      child instanceof HTMLScriptElement && child.type === "application/json") ?? null
    if (definition !== this.#definition) {
      this.#definitionObserver?.disconnect()
      this.#definition = definition
      if (definition) {
        this.#definitionObserver ??= new MutationObserver(() => this.requestSync())
        this.#definitionObserver.observe(definition, { characterData: true, childList: true, subtree: true })
      }
    }
    const height = this.getAttribute("height") ?? this.defaultHeight
    if (height) this.#mount.style.height = /^\d+(\.\d+)?$/.test(height) ? `${height}px` : height
    else this.#mount.style.removeProperty("height")
    void this.#render(++this.#revision, this.#mount)
  }

  protected readOptions(): unknown {
    return this.#options ?? JSON.parse(this.#definition?.textContent || "{}")
  }

  async #render(revision: number, mount: HTMLElement) {
    try {
      const loader = Object.hasOwn(this.catalog, this.type) ? this.catalog[this.type] : null
      if (!loader) throw new Error(`Unknown ${this.localName} type "${this.type}". Available: ${Object.keys(this.catalog).join(", ")}.`)
      const options = this.readOptions()
      if (!options || typeof options !== "object" || Array.isArray(options)) throw new Error("Embed options must be an object.")
      const [component, { mountEmbed }] = await Promise.all([loader(), import("./runtime")])
      if (revision !== this.#revision) return
      const content = await this.content(component, options as EmbedOptions)
      if (revision !== this.#revision) return
      this.#root ??= mountEmbed(mount)
      this.#root.render(content, error => this.#error(error))
    } catch (error) {
      if (revision !== this.#revision) return
      this.#root?.render(null, () => {})
      this.#error(error)
    }
  }

  #error(error: unknown) {
    const message = error instanceof Error ? error.message : String(error)
    this.emit("embed-error", { message })
  }
}
