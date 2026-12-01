import { createElement, useState, type ElementType } from "react"
import { define } from "../elements/core"
import { HuiReactEmbed, type EmbedOptions } from "./embed"

function resolveDates(value: unknown): unknown {
  if (value instanceof Date) return value
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number)
    return new Date(year, month - 1, day)
  }
  if (Array.isArray(value)) return value.map(resolveDates)
  if (value && typeof value === "object") {
    if ("daysFromToday" in value || "monthsFromToday" in value) {
      const relative = value as { daysFromToday?: number; monthsFromToday?: number }
      const today = new Date()
      return new Date(today.getFullYear(), today.getMonth() + (relative.monthsFromToday ?? 0), today.getDate() + (relative.daysFromToday ?? 0))
    }
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, resolveDates(entry)]))
  }
  return value
}

function CalendarSurface({ component, options, select }: {
  component: ElementType
  options: EmbedOptions
  select: (value: unknown) => void
}) {
  const { defaultSelected, selected, disabled, hidden, today, month, defaultMonth, startMonth, endMonth, footer, ...props } = options
  const [selection, setSelection] = useState(() => resolveDates(defaultSelected))
  const value = selected === undefined ? selection : resolveDates(selected)
  return createElement(component, {
    ...props,
    disabled: resolveDates(disabled),
    hidden: resolveDates(hidden),
    today: resolveDates(today),
    month: resolveDates(month),
    defaultMonth: resolveDates(defaultMonth),
    startMonth: resolveDates(startMonth),
    endMonth: resolveDates(endMonth),
    selected: value,
    footer: typeof footer === "function" ? footer(value) : footer,
    onSelect(value: unknown) {
      setSelection(value)
      select(value)
    },
  })
}

export class HuiCalendarPicker extends HuiReactEmbed {
  protected readonly catalog = {
    calendar: () => import("../../registry/default/ui/calendar").then(module => module.Calendar),
  }

  get type() { return "calendar" }

  protected async content(component: ElementType, options: EmbedOptions) {
    return createElement(CalendarSurface, {
      component,
      options,
      select: value => this.emit("calendar-select", { value }),
    })
  }
}

define("hui-calendar-picker", HuiCalendarPicker)

declare global {
  interface HTMLElementTagNameMap {
    "hui-calendar-picker": HuiCalendarPicker
  }
}
