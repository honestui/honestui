"use client"

import * as React from "react"

import { Slider, SliderValue } from "@/registry/default/ui/slider"

export default function SliderCommit() {
  const [saved, setSaved] = React.useState(30)

  return (
    <div className="grid w-full max-w-64 gap-3">
      <Slider
        defaultValue={30}
        min={5}
        max={60}
        step={5}
        getAriaLabel={() => "Session length in minutes"}
        onValueCommitted={(value) => setSaved(value as number)}
      >
        <div className="mb-2 flex items-center justify-between gap-1">
          <span className="text-sm font-medium">Session length</span>
          <SliderValue>{(formatted) => `${formatted[0]} min`}</SliderValue>
        </div>
      </Slider>
      <p className="text-sm text-muted-foreground" role="status">
        Saved: {saved} minutes
      </p>
    </div>
  )
}
