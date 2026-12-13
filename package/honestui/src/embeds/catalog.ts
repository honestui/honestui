import type { ElementType, ReactNode } from "react"
import { loaders } from "honestui-catalog-loaders"
import { define } from "../elements/core"
import { HuiReactEmbed, type EmbedCatalog, type EmbedOptions } from "./embed"

export class HuiCatalog extends HuiReactEmbed {
  static observedAttributes = [...HuiReactEmbed.observedAttributes, "props"]
  protected readonly catalog: EmbedCatalog = loaders

  protected readOptions(): unknown {
    const props = this.getAttribute("props")
    return this.options ?? (props ? JSON.parse(props) : super.readOptions())
  }

  protected async content(component: ElementType, options: EmbedOptions): Promise<ReactNode> {
    const { createElement } = await import("./runtime")
    // Allow nested components in children and renderable props without asking
    // the host application to import a second copy of React.
    async function render(type: ElementType, props: EmbedOptions): Promise<ReactNode> {
      const entries = await Promise.all(Object.entries(props).map(async ([key, value]) => [key, await resolve(value)]))
      return createElement(type, Object.fromEntries(entries))
    }
    async function resolve(value: unknown): Promise<unknown> {
      if (Array.isArray(value)) return Promise.all(value.map(resolve))
      if (value && typeof value === "object" && "$hui" in value && typeof value.$hui === "string") {
        if (!Object.hasOwn(loaders, value.$hui)) throw Error("Unknown component " + value.$hui)
        const { $hui, ...props } = value
        return render(await loaders[$hui](), props)
      }
      return value
    }
    return render(component, options)
  }
}

define("hui-catalog", HuiCatalog)

declare global {
  interface HTMLElementTagNameMap {
    "hui-catalog": HuiCatalog
  }
}
