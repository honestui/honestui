"use client"

import * as React from "react"

import {
  ColorPicker,
  formatColor,
  type ModeType,
} from "@/registry/default/ui/color-picker"

const formats = ["hex", "rgb", "hsl", "oklch"] as const

export default function ColorPickerFormats() {
  const [color, setColor] = React.useState("#2E7D5B")
  const [mode, setMode] = React.useState<ModeType>("oklch")

  return (
    <div className="flex max-w-full flex-wrap items-start justify-center gap-8">
      <ColorPicker
        value={color}
        onValueChange={setColor}
        mode={mode}
        onModeChange={setMode}
        className="w-52"
      >
        <ColorPicker.Area className="aspect-[4/3]" />
        <ColorPicker.Hue />
        <ColorPicker.Mode className="w-full" />
      </ColorPicker>
      <dl className="grid w-60 max-w-full gap-3 text-sm [overflow-wrap:anywhere]">
        {formats.map((format) => (
          <div key={format} className="grid gap-0.5">
            <dt className="text-xs text-muted-foreground">
              {format.toUpperCase()}
            </dt>
            <dd className="font-mono text-xs [unicode-bidi:plaintext]">{formatColor(color, format)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
