"use client"

import { Slider } from "@/registry/default/ui/slider"

export default function SliderSizes() {
  return (
    <div className="grid w-full max-w-64 gap-4 text-sm">
      <div>
        <span className="text-muted-foreground">Large (default)</span>
        <Slider defaultValue={60} getAriaLabel={() => "Large slider"} />
      </div>
      <div>
        <span className="text-muted-foreground">Small</span>
        <Slider
          size="small"
          defaultValue={40}
          getAriaLabel={() => "Small slider"}
        />
      </div>
    </div>
  )
}
