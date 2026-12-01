"use client"

import { Slider } from "@/registry/default/ui/slider"

export default function SliderShowValue() {
  return (
    <Slider
      className="mt-8 w-full max-w-72"
      showValue
      defaultValue={0.4}
      min={0}
      max={1}
      step={0.05}
      format={{ style: "percent" }}
      getAriaLabel={() => "Confidence threshold"}
    />
  )
}
