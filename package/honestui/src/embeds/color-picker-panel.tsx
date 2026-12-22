import { createElement, type ElementType, type ReactNode } from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { define, isRtl, setAttr } from "../elements/core"
import { HuiReactEmbed, type EmbedOptions } from "./embed"
import { ColorPicker, formatColor, type ModeType } from "../../registry/default/ui/color-picker"

const modes = ["hex", "rgb", "hsl", "oklch"] as const
const parts = {
  Area: ColorPicker.Area,
  Hue: ColorPicker.Hue,
  Alpha: ColorPicker.Alpha,
  Input: ColorPicker.Input,
  Mode: ColorPicker.Mode,
  Swatches: ColorPicker.Swatches,
  EyeDropper: ColorPicker.EyeDropper,
  group: "div",
} satisfies Record<string, ElementType>

function renderParts(entries: unknown): ReactNode {
  if (!Array.isArray(entries)) throw new Error("Color picker parts must be an array.")
  return entries.map((entry: EmbedOptions, index) => {
    const { part, parts: children, ...props } = entry
    if (typeof part !== "string" || !Object.hasOwn(parts, part)) {
      throw new Error(`Unknown color picker part "${part}".`)
    }
    const Part = parts[part as keyof typeof parts] as ElementType
    return createElement(Part, { ...props, key: index }, children === undefined ? undefined : renderParts(children))
  })
}

export class HuiColorPickerPanel extends HuiReactEmbed {
  static observedAttributes = [...HuiReactEmbed.observedAttributes, "value", "dir"]
  protected readonly catalog = { picker: async () => ColorPicker }
  #announced = false
  #lastValue: string | null = null
  #color: string | undefined

  get type() { return "picker" }
  get value() { return this.getAttribute("value") ?? this.#color ?? "" }
  set value(value) { setAttr(this, "value", value) }

  protected async content(component: ElementType, options: EmbedOptions) {
    const { parts: children, ...props } = options
    const value = this.getAttribute("value")
    const initial = typeof props.defaultValue === "string" ? props.defaultValue : "#FFFFFF"
    const mode = modes.find(mode => mode === props.defaultMode) ?? "hex"
    const detail = (color: string, format: ModeType) => ({
      value: color, mode: format,
      formats: Object.fromEntries(modes.map(mode => [mode, formatColor(color, mode)])),
    })
    if (!this.#announced || value !== this.#lastValue) {
      this.#color ??= value ?? initial
      this.#announced = true
      this.#lastValue = value
      this.emit("color-ready", detail(value ?? initial, mode))
    }
    const picker = createElement(component, {
      ...props,
      value: value ?? undefined,
      onValueChange: (color: string, format: ModeType) => {
        this.#color = color
        if (this.hasAttribute("value")) {
          this.#lastValue = color
          this.value = color
        }
        this.emit("color-change", detail(color, format))
      },
    }, renderParts(children ?? [{ part: "Area" }, { part: "Hue" }, { part: "Alpha" }, {
      part: "group", className: "flex items-center gap-[var(--hui-space-3)]",
      parts: [{ part: "Input", copyable: true }, { part: "Mode" }],
    }]))
    return createElement(DirectionProvider, { direction: isRtl(this) ? "rtl" : "ltr" }, picker)
  }
}

define("hui-color-picker-panel", HuiColorPickerPanel)
