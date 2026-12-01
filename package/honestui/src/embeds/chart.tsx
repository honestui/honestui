import type { ElementType, ReactNode } from "react"
import { define } from "../elements/core"
import { HuiReactEmbed, type EmbedOptions } from "./embed"
import { charts } from "./charts"
import { CircleCheck, Laptop, Monitor, Search, Smartphone, Tablet } from "../icons"

const chartIcons = { CircleCheck, Laptop, Monitor, Search, Smartphone, Tablet }

const chartEvents = {
  onSelectionChange: "chart-selection-change",
  onStageClick: "chart-stage-click",
  onBlockClick: "chart-block-click",
  onDayClick: "chart-day-click",
  onPointClick: "chart-point-click",
  onValueChange: "chart-value-change",
  onCellClick: "chart-cell-click",
  onChange: "chart-range-change",
} as const

type ChartFormatter = (value: unknown, key?: unknown) => unknown

function chartFormatter(formatter: unknown): ChartFormatter | undefined {
  if (!formatter || typeof formatter !== "object") return
  if ("field" in formatter && typeof formatter.field === "string") {
    const field = formatter.field
    return (value: unknown) => value && typeof value === "object" && Object.hasOwn(value, field)
      ? (value as Record<string, unknown>)[field]
      : undefined
  }
  if ("values" in formatter && formatter.values && typeof formatter.values === "object") {
    const values = formatter.values as Record<string, unknown>
    return (value: unknown) => {
      const match = Object.hasOwn(values, String(value)) ? values[String(value)] : undefined
      return typeof match === "string" || typeof match === "number" ? String(match) : String(value ?? "")
    }
  }
  const { type, prefix, suffix, divisor, multiplier, offset, round, digits, grouping, locale, negativeSign } = formatter as Record<string, unknown>
  if (type === "literal" && "value" in formatter && typeof formatter.value === "string") {
    const { value } = formatter
    return () => value
  }
  if (type === "by-key" && "cases" in formatter && Array.isArray(formatter.cases) && "fallback" in formatter) {
    const cases = new Map<unknown, ChartFormatter>()
    for (const entry of formatter.cases) {
      if (!Array.isArray(entry) || (typeof entry[0] !== "string" && typeof entry[0] !== "number")) continue
      const format = chartFormatter(entry[1])
      if (format) cases.set(entry[0], format)
    }
    const fallback = chartFormatter(formatter.fallback)
    return (value, key) => (cases.get(key) ?? fallback)?.(value, key) ?? String(value ?? "")
  }
  if (type === "calendar-day" || type === "date") {
    const { month, weekday } = formatter as Record<string, unknown>
    const day = new Intl.DateTimeFormat(typeof locale === "string" ? locale : undefined, {
      month: month === "long" ? "long" : "short",
      weekday: weekday === "long" || weekday === "short" ? weekday : undefined,
      day: "numeric",
      timeZone: type === "calendar-day" ? "UTC" : undefined,
    })
    return (value) => {
      const date = type === "calendar-day" && typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value
      return date instanceof Date && Number.isFinite(date.getTime()) ? day.format(date) : String(value ?? "")
    }
  }
  if (type === "minutes-seconds") return (value) => typeof value === "number"
    ? `${Math.floor(value / 60)}:${String(Math.round(value % 60)).padStart(2, "0")}`
    : String(value ?? "")
  if (type !== "number") return
  const { positiveSign, zeroSign, compactDigits } = formatter as Record<string, unknown>
  const compact = typeof compactDigits === "number" && Number.isInteger(compactDigits) && compactDigits >= 0 && compactDigits <= 20
    ? new Intl.NumberFormat(typeof locale === "string" ? locale : undefined, {
      notation: "compact",
      maximumFractionDigits: compactDigits,
    })
    : undefined
  return (value: unknown) => {
    if (value === null || value === undefined) return ""
    let label = String(value)
    let sign = ""
    if (typeof value === "number") {
      let number = typeof divisor === "number" && divisor > 0 ? value / divisor : value
      if (typeof multiplier === "number" && Number.isFinite(multiplier)) number *= multiplier
      if (typeof offset === "number" && Number.isFinite(offset)) number += offset
      if (round === true) number = Math.round(number)
      if (typeof negativeSign === "string" && number < 0) {
        sign = negativeSign
        number = Math.abs(number)
      } else if (typeof positiveSign === "string" && number > 0) {
        sign = positiveSign
      } else if (typeof zeroSign === "string" && number === 0) {
        sign = zeroSign
        number = 0
      }
      label = typeof digits === "number" && Number.isInteger(digits) && digits >= 0 && digits <= 100
        ? number.toFixed(digits)
        : compact?.format(number) ?? (grouping === true ? number.toLocaleString(typeof locale === "string" ? locale : undefined) : String(number))
    }
    return sign + String(prefix ?? "") + label + String(suffix ?? "")
  }
}

function decodeFormatters(options: EmbedOptions) {
  for (const [name, formatter] of Object.entries(options)) {
    if (name !== "formatLabel" && name !== "formatter" && !name.endsWith("Formatter")) continue
    const format = chartFormatter(formatter)
    if (format) options[name] = format
  }
}

/** Displays an Honest UI chart from JSON or the options property. The embed bundles its own React runtime. */
export class HuiChart extends HuiReactEmbed {
  protected readonly catalog = charts
  protected readonly defaultHeight = "240px"

  #decodeEvents(props: EmbedOptions, events: unknown) {
    if (!Array.isArray(events)) return
    for (const event of events) {
      if (typeof event !== "string" || !Object.hasOwn(chartEvents, event) || typeof props[event] === "function") continue
      const name = chartEvents[event as keyof typeof chartEvents]
      props[event] = (value: unknown) => this.emit(name, value)
    }
  }

  protected async content(component: ElementType, options: EmbedOptions) {
    const { createElement } = await import("./runtime")
    const { parts, style, className, events, ...props } = options
    decodeFormatters(props)
    if (props.config && typeof props.config === "object") {
      props.config = Object.fromEntries(Object.entries(props.config).map(([key, item]) => {
        const icon = item?.icon
        if (typeof icon !== "string") return [key, item]
        return [key, { ...item, icon: Object.hasOwn(chartIcons, icon) ? chartIcons[icon as keyof typeof chartIcons] : undefined }]
      }))
    }
    this.#decodeEvents(props, events)
    const members = component as unknown as Record<string, ElementType>
    const renderParts = (entries: unknown): ReactNode[] => {
      if (entries === undefined) return []
      if (!Array.isArray(entries)) throw new Error("Chart parts must be an array.")
      return entries.map((entry: unknown, index) => {
        if (!entry || typeof entry !== "object") throw new Error("Each chart part must be an object.")
        const { part, parts: children, events, ...partProps } = entry as EmbedOptions
        const member = typeof part === "string" && Object.hasOwn(members, part) ? members[part] : null
        if (typeof member !== "function") throw new Error(`Unknown part "${part}" for chart "${this.type}".`)
        decodeFormatters(partProps)
        this.#decodeEvents(partProps, events)
        return createElement(member, { ...partProps, key: index }, ...renderParts(children))
      })
    }
    const fill = this.getAttribute("height") === "100%" ? "h-full w-full" : undefined
    const intrinsic = this.getAttribute("data-layout") === "contents"
    return createElement(component, {
      ...props,
      className: [fill, className].filter(Boolean).join(" ") || undefined,
      style: intrinsic ? style : { height: "100%", ...(style as object | undefined) },
    }, ...renderParts(parts))
  }
}

define("hui-chart", HuiChart)

declare global {
  interface HTMLElementTagNameMap {
    "hui-chart": HuiChart
  }
}
