"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "../../lib/utils.js"

function Slider({
  className,
  children,
  defaultValue,
  value,
  min = 0,
  max = 100,
  showValue = false,
  size = "large",
  getAriaLabel,
  getAriaValueText,
  ...props
}: SliderPrimitive.Root.Props & {
  showValue?: boolean
  size?: "small" | "large"
  /** Names each thumb's input; screen readers announce the thumb, not the root. */
  getAriaLabel?: SliderPrimitive.Thumb.Props["getAriaLabel"]
  getAriaValueText?: SliderPrimitive.Thumb.Props["getAriaValueText"]
}) {
  const _values = React.useMemo(() => {
    if (value !== undefined) {
      return Array.isArray(value) ? value : [value]
    }
    if (defaultValue !== undefined) {
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue]
    }
    return [min]
  }, [value, defaultValue, min])

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      // The thumb stops at the ends of the track, so the track lines up with
      // the label and any field above it.
      thumbAlignment="edge"
      data-size={size}
      data-variant={_values.length > 1 ? "range" : "single"}
      className={cn(
        "relative flex touch-none p-0 select-none data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-secondary)] data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-[var(--hui-space-15)] data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-[var(--hui-space-15)]",
        !children &&
          "data-[orientation=horizontal]:h-[var(--hui-space-8)] data-[orientation=horizontal]:items-center data-[orientation=vertical]:w-[var(--hui-space-8)]",
        className
      )}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      {children}
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="relative flex items-center data-disabled:pointer-events-none data-disabled:opacity-50 data-[orientation=horizontal]:h-[var(--hui-space-8)] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[var(--hui-space-8)] data-[orientation=vertical]:flex-col"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-indicator"
            className="!absolute rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-accent-emphasis)] data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
          {Array.from({ length: _values.length }, (_, index) => (
            <SliderPrimitive.Thumb
              data-slot="slider-thumb"
              data-size={size}
              index={index}
              key={index}
              getAriaLabel={getAriaLabel}
              getAriaValueText={getAriaValueText}
              className="group/slider-thumb absolute flex cursor-grab items-center justify-center outline-none after:absolute after:-inset-2 after:content-[''] active:cursor-grabbing active:outline-none has-focus-visible:[&_[data-slot=slider-thumb-visual]]:[outline:var(--hui-focus-ring)] has-focus-visible:[&_[data-slot=slider-thumb-visual]]:outline-offset-2 [&_input:focus-visible]:outline-none"
            >
              <span
                data-slot="slider-thumb-visual"
                className={cn(
                  // A plain white disc: the hairline and the lifted shadow carry
                  // the edge, so it reads on the fill and on the empty track.
                  // A halo in the accent marks it as grabbable on hover and drag.
                  "relative block rounded-[var(--hui-radius-full)] bg-white shadow-[var(--hui-shadow-thumb,var(--hui-shadow-feather))] before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[0_0_0_0px_color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_18%,transparent)] before:content-[''] motion-safe:before:[transition:box-shadow_var(--hui-duration-fast)_var(--hui-ease-out)] group-hover/slider-thumb:before:shadow-[0_0_0_4px_color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_18%,transparent)] group-data-dragging/slider-thumb:before:shadow-[0_0_0_6px_color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_22%,transparent)]",
                  size === "large"
                    ? "size-4.5"
                    : "size-3.5"
                )}
              />
              {showValue && (
                <SliderPrimitive.Value
                  data-slot="slider-thumb-label"
                  className={cn(
                    "absolute top-[calc(-1*(var(--hui-space-8)+1px))] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-emphasis)] px-1.5 py-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-emphasis)] tabular-nums [font-weight:var(--hui-font-weight-medium)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
                    size === "small" && "top-[calc(-1*var(--hui-space-7))]"
                  )}
                >
                  {(formattedValues) => formattedValues[index]}
                </SliderPrimitive.Value>
              )}
            </SliderPrimitive.Thumb>
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

function SliderValue({ className, ...props }: SliderPrimitive.Value.Props) {
  return (
    <SliderPrimitive.Value
      data-slot="slider-value"
      className={cn("flex justify-end tabular-nums text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]", className)}
      {...props}
    />
  )
}

export { Slider, SliderValue }
