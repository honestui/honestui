"use client"

import { useState } from "react"

import { Field, FieldLabel } from "@/registry/default/ui/field"
import { Slider, SliderValue } from "@/registry/default/ui/slider"

export default function SliderDemo() {
  const [opacity, setOpacity] = useState(72)
  return (
    <Field className="w-full max-w-xs gap-4">
      <div
        aria-hidden="true"
        className="relative h-28 overflow-hidden rounded-xl bg-[repeating-conic-gradient(var(--hui-neutral-4)_0_25%,var(--hui-neutral-2)_0_50%)] bg-size-[20px_20px]"
      >
        <div className="absolute inset-y-3 start-[18%] w-[42%] rounded-full bg-[var(--hui-accent-9)]" />
        <div
          data-opacity-preview=""
          style={{ opacity: opacity / 100 }}
          className="absolute inset-y-3 end-[18%] w-[42%] rounded-full bg-[var(--hui-color-viz-cyan-9)]"
        />
      </div>
      <Slider
        value={opacity}
        onValueChange={(value) =>
          setOpacity(typeof value === "number" ? value : value[0])
        }
      >
        <div className="mb-2 flex items-center justify-between gap-1">
          <FieldLabel>Opacity</FieldLabel>
          <SliderValue className="rounded-md bg-[var(--hui-neutral-3)] px-2 py-1">
            {(formatted) => `${formatted[0]}%`}
          </SliderValue>
        </div>
      </Slider>
    </Field>
  )
}
