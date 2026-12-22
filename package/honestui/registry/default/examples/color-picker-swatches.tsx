"use client"

import { ColorPicker } from "@/registry/default/ui/color-picker"

const brandColors = [
  { value: "#E5484D", label: "Red" },
  { value: "#F76B15", label: "Orange" },
  { value: "#FFC53D", label: "Amber" },
  { value: "#30A46C", label: "Green" },
  { value: "#0090FF", label: "Blue" },
  { value: "#8E4EC6", label: "Purple" },
  { value: "#1C2024", label: "Ink" },
]

export default function ColorPickerSwatchesDemo() {
  return (
    <ColorPicker defaultValue="#0090FF" className="max-w-72">
      <ColorPicker.Swatches aria-label="Brand colors" colors={brandColors} className="justify-between" />
      <ColorPicker.Area className="h-36" />
      <ColorPicker.Hue />
      <div className="flex gap-2">
        <ColorPicker.EyeDropper />
        <ColorPicker.Input copyable />
      </div>
    </ColorPicker>
  )
}
