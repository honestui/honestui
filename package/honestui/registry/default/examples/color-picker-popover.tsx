"use client"

import * as React from "react"

import { Check } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"
import { ColorPicker } from "@/registry/default/ui/color-picker"
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

const presets = [
  { name: "Cobalt", value: "#3E63DD" },
  { name: "Forest", value: "#2E7D5B" },
  { name: "Rust", value: "#C2410C" },
  { name: "Plum", value: "#86198F" },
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
            className="size-4 rounded-full border"
            style={{ backgroundColor: color }}
          />
          <span className="font-mono text-xs">{color}</span>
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
          </ColorPicker>
          <div className="mt-3 flex gap-2">
            {presets.map((preset) => (
              <button
                key={preset.value}
                type="button"
                aria-label={preset.name}
                aria-pressed={preset.value === color}
                onClick={() => setColor(preset.value)}
                className="grid size-7 cursor-pointer place-items-center rounded-full border outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
                style={{ backgroundColor: preset.value }}
              >
                {preset.value === color && <Check aria-hidden className="size-4 text-white" />}
              </button>
            ))}
          </div>
        </PopoverPopup>
      </Popover>
    </div>
  )
}
