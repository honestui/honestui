import { ColorPicker } from "@/registry/default/ui/color-picker"

import { fixture } from "../fixture"

export default fixture({
  name: "color-picker",
  parts: {
    "[data-slot=color-picker-alpha] [data-slot=color-picker-slider-track]": "color-picker-alpha-track",
    "[data-slot=color-picker-copy] > svg": "color-picker-copy-icon",
    // The field is an Input and the format picker a Select trigger. Their
    // inner elements keep those components' slots, so they are named here.
    "[data-slot=color-picker-input-wrapper] > [data-slot=input-control]": "color-picker-input-control",
    "[data-slot=color-picker-mode] > [data-slot=select-trigger-content]": "color-picker-mode-trigger-content",
    "[data-slot=color-picker-mode] [data-slot=select-value]": "color-picker-mode-value",
    "[data-slot=color-picker-mode] > [data-slot=select-trigger-icon]": "color-picker-mode-icon",
  },
  axes: {
    mode: ["hex", "hsl", "rgb", "oklch"],
    copyable: { values: [false, true], on: "color-picker-input-wrapper" },
  },
  render: ({ mode, copyable }) => (
    <ColorPicker defaultValue="#3B82F6" mode={mode as never}>
      <ColorPicker.Area />
      <ColorPicker.Hue />
      <ColorPicker.Alpha />
      <ColorPicker.Input copyable={copyable as boolean} />
      <ColorPicker.Mode />
    </ColorPicker>
  ),
})
