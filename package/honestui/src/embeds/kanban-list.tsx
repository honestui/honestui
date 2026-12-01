import type { ElementType } from "react"
import { define } from "../elements/core"
import { HuiReactEmbed, type EmbedOptions } from "./embed"
import type { KanbanListItem } from "../../registry/default/ui/kanban-list"

export class HuiKanbanList extends HuiReactEmbed {
  protected readonly catalog = {
    kanban: () => import("../../registry/default/ui/kanban-list").then(module => module.KanbanList),
  }

  get type() { return "kanban" }

  protected async content(component: ElementType, options: EmbedOptions) {
    const { createElement } = await import("./runtime")
    return createElement(component, {
      ...options,
      onItemsChange: (items: KanbanListItem[]) => this.emit("items-change", { items }),
    })
  }
}

define("hui-kanban-list", HuiKanbanList)
