"use client"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import { Slider, SliderValue } from "@/registry/default/ui/slider"

export default function SliderDemo() {
  return (
    <Field className="w-full max-w-64">
      <Slider defaultValue={72}>
        <div className="mb-2 flex items-center justify-between gap-1">
          <FieldLabel>Opacity</FieldLabel>
          <SliderValue>{(formatted) => `${formatted[0]}%`}</SliderValue>
        </div>
      </Slider>
    </Field>
  )
}
