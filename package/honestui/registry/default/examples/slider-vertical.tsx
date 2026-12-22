"use client"

import { Slider } from "@/registry/default/ui/slider"

const bands = [
  { name: "Bass", value: 70 },
  { name: "Mid", value: 45 },
  { name: "Treble", value: 60 },
]

export default function SliderVertical() {
  return (
    <div className="flex gap-8">
      {bands.map((band) => (
        <div key={band.name} className="grid justify-items-center gap-3">
          <div className="h-40">
            <Slider
              orientation="vertical"
              showValue="active"
              defaultValue={band.value}
              getAriaLabel={() => band.name}
            />
          </div>
          <span className="text-sm text-muted-foreground">{band.name}</span>
        </div>
      ))}
    </div>
  )
}
