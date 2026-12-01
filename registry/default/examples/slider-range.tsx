"use client"

import { Slider, SliderValue } from "@/registry/default/ui/slider"

export default function SliderRange() {
  return (
    <Slider
      className="w-full max-w-72"
      defaultValue={[120, 340]}
      min={0}
      max={500}
      step={10}
      minStepsBetweenValues={2}
      format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      getAriaLabel={(index) =>
        index === 0 ? "Minimum price" : "Maximum price"
      }
    >
      <div className="mb-2 flex items-center justify-between gap-1">
        <span className="text-sm font-medium">Price</span>
        <SliderValue />
      </div>
    </Slider>
  )
}
