"use client"

import { ColorPicker } from "@/registry/default/ui/color-picker"

export default function ColorPickerCompact() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-10">
      <div className="grid w-48 gap-3">
        <p className="text-sm font-medium">Color and value</p>
        <ColorPicker defaultValue="#C2410C">
          <ColorPicker.Area className="aspect-[4/3]" />
          <ColorPicker.Hue />
          <ColorPicker.Input />
        </ColorPicker>
      </div>
      <div className="grid w-48 gap-3">
        <p className="text-sm font-medium">Hue and value</p>
        <ColorPicker defaultValue="#0F766E">
          <ColorPicker.Hue />
          <ColorPicker.Input />
        </ColorPicker>
      </div>
    </div>
  )
}
