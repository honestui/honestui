"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { ColorPicker } from "@/registry/default/ui/color-picker"
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

const presets = [
  { label: "Cobalt", value: "#3E63DD" },
  { label: "Forest", value: "#2E7D5B" },
  { label: "Rust", value: "#C2410C" },
  { label: "Plum", value: "#86198F" },
]

export default function ColorPickerPopover() {
  const id = React.useId()
  const [color, setColor] = React.useState("#3E63DD")

  return (
    <div className="grid gap-1.5">
      <span id={`${id}-label`} className="text-sm font-medium">
        Brand color
      </span>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              id={id}
              aria-labelledby={`${id}-label ${id}`}
              variant="outline"
              className="w-44 justify-start"
            />
          }
        >
          <span
            aria-hidden="true"
            className="size-4 rounded-full border forced-color-adjust-none"
            style={{ backgroundColor: color }}
          />
          <span dir="ltr" className="font-mono text-xs">{color}</span>
        </PopoverTrigger>
        <PopoverPopup
          align="start"
          aria-label="Choose a brand color"
          className="w-60"
        >
          <ColorPicker value={color} onValueChange={setColor}>
            <ColorPicker.Area className="aspect-[4/3]" />
            <ColorPicker.Hue />
            <ColorPicker.Input copyable />
            <ColorPicker.Swatches colors={presets} aria-label="Brand colors" />
          </ColorPicker>
        </PopoverPopup>
      </Popover>
    </div>
  )
}
