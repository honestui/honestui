"use client"

import * as React from "react"

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"
import { Slider } from "@/registry/default/ui/slider"

export default function SliderWithNumberField() {
  const [width, setWidth] = React.useState(320)

  return (
    <div className="@container grid w-full max-w-sm grid-cols-1 gap-2">
      <span className="text-sm font-medium">Panel width</span>
      <div className="flex items-center gap-4 @max-[16rem]:flex-col">
        <Slider
          className="min-w-0 @min-[16rem]:flex-1"
          value={width}
          min={200}
          max={600}
          getAriaLabel={() => "Panel width"}
          onValueChange={(value) => setWidth(value as number)}
        />
        <NumberField
          className="shrink-0"
          value={width}
          min={200}
          max={600}
          onValueChange={(value) => setWidth(value ?? 200)}
        >
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput className="w-16" aria-label="Panel width in pixels" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </div>
    </div>
  )
}
