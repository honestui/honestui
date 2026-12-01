"use client"

import { Slider, SliderValue } from "@/registry/default/ui/slider"

export default function SliderDisabled() {
  return (
    <div className="grid w-full max-w-64 gap-2">
      <Slider
        defaultValue={320}
        min={64}
        max={320}
        step={32}
        disabled
        getAriaLabel={() => "Bitrate"}
      >
        <div className="mb-2 flex items-center justify-between gap-1">
          <span className="text-sm font-medium">Bitrate</span>
          <SliderValue>{(formatted) => `${formatted[0]} kbps`}</SliderValue>
        </div>
      </Slider>
      <p className="text-sm text-muted-foreground">
        Set by your organization.
      </p>
    </div>
  )
}
