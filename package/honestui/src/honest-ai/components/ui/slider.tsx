"use client"

import * as React from "react"
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "../../lib/utils.js"

type SliderMark = { value: number; label?: React.ReactNode }

// The thumb center is half a thumb from either end of the track. Use its
// logical position to keep wide labels within the track, including in RTL.
const horizontalLabelPosition = [
  "[--slider-dir:1] rtl:[--slider-dir:-1] [--slider-span:calc((100cqi-var(--slider-thumb))*var(--slider-dir))]",
  "[--slider-x:calc(50cqi+(var(--slider-mark)-0.5)*var(--slider-span))]",
  "max-w-[100cqi] truncate translate-x-[clamp(calc(0px-var(--slider-x)),calc(-50%+var(--slider-shift,0)*var(--slider-span)),calc(100cqi-var(--slider-x)-100%))]",
]

function SliderMarks({
  marks,
  min,
  max,
  values,
}: {
  marks: readonly SliderMark[]
  min: number
  max: number
  values: readonly number[]
}) {
  const span = max - min
  return marks.map((mark) => {
    const position = span > 0 ? (mark.value - min) / span : 0
    const filled =
      mark.value <= Math.max(...values) &&
      (values.length < 2 || mark.value >= Math.min(...values))
    return (
      <span
        key={mark.value}
        aria-hidden="true"
        data-slot="slider-mark"
        data-filled={filled || undefined}
        // The thumb stops half its width from each end, and so do the
        // marks, so a mark sits under the center of the thumb.
        style={{ "--slider-mark": position } as React.CSSProperties}
        className="pointer-events-none absolute top-1/2 start-[calc(var(--slider-thumb)/2+var(--slider-mark)*(100%-var(--slider-thumb)))] size-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--hui-neutral-9)] data-filled:bg-white/80 rtl:translate-x-1/2"
      >
        {mark.label != null && (
          <span
            data-slot="slider-mark-label"
            className={cn(
              "absolute top-[calc(100%+var(--hui-space-3)+2px)] left-1/2 text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [unicode-bidi:plaintext]",
              horizontalLabelPosition
            )}
          >
            {mark.label}
          </span>
        )}
      </span>
    )
  })
}

// The track uses logical CSS positions. Base UI uses context for the other
// half of the calculation, including pointer coordinates and arrow keys.
// Keep them together when a surrounding section changes its dir attribute.
function SliderControl({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const initialDirection = useDirection()
  const [direction, setDirection] = React.useState(initialDirection)

  React.useLayoutEffect(() => {
    const control = ref.current
    if (!control) return
    const sync = () => setDirection(getComputedStyle(control).direction === "rtl" ? "rtl" : "ltr")
    const observer = new MutationObserver(sync)
    for (let node = control.parentElement; node; node = node.parentElement) {
      observer.observe(node, { attributeFilter: ["dir"] })
    }
    sync()
    return () => observer.disconnect()
  }, [])

  return (
    <DirectionProvider direction={direction}>
      <SliderPrimitive.Control
        ref={ref}
        data-slot="slider-control"
        className="relative flex items-center data-disabled:pointer-events-none data-disabled:opacity-50 data-[orientation=horizontal]:h-[var(--hui-space-8)] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[var(--hui-space-8)] data-[orientation=vertical]:flex-col"
      >
        {children}
      </SliderPrimitive.Control>
    </DirectionProvider>
  )
}

function Slider({
  className,
  children,
  defaultValue,
  value,
  min = 0,
  max = 100,
  marks,
  showValue = false,
  size = "large",
  getAriaLabel,
  getAriaValueText,
  ...props
}: SliderPrimitive.Root.Props & {
  /**
   * Ticks on a horizontal track, each with an optional label below it. They do
   * not change where the thumb can stop: set `step` for that.
   */
  marks?: readonly SliderMark[]
  /** Shows a value label above horizontal tracks or beside vertical ones. */
  showValue?: boolean | "active"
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

  const vertical = props.orientation === "vertical"
  const ticks = React.useMemo(() => {
    if (vertical || !marks?.length || max <= min) return []
    const seen = new Set<number>()
    return marks.filter(({ value }) => {
      if (!Number.isFinite(value) || value < min || value > max || seen.has(value)) return false
      seen.add(value)
      return true
    })
  }, [marks, min, max, vertical])
  const hasMarkLabels = ticks.some((mark) => mark.label != null)
  const showRange = showValue === true && _values.length > 1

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
          !hasMarkLabels &&
          "data-[orientation=horizontal]:h-[var(--hui-space-8)] data-[orientation=horizontal]:items-center data-[orientation=vertical]:w-[var(--hui-space-8)]",
        // Room for the labels, so what follows does not run into them.
        hasMarkLabels && "pb-[var(--hui-space-5)]",
        className
      )}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      {children}
      <SliderControl>
        <SliderPrimitive.Track
          data-slot="slider-track"
          // The state carries the live values, also when nothing controls them.
          render={
            ticks.length > 0
              ? ({ children, ...trackProps }, state) => (
                  <div {...trackProps}>
                    {children}
                    <SliderMarks marks={ticks} min={min} max={max} values={state.values} />
                  </div>
                )
              : undefined
          }
          className={cn(
            "relative grow shadow-[var(--hui-shadow-track)] rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=horizontal]:@container/slider data-[orientation=vertical]:[container-type:size]",
            size === "large" ? "[--slider-thumb:18px]" : "[--slider-thumb:14px]"
          )}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-indicator"
            className="!absolute shadow-[var(--hui-shadow-fill)] rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis))] data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
          {Array.from({ length: _values.length }, (_, index) => (
            <SliderPrimitive.Thumb
              data-slot="slider-thumb"
              data-size={size}
              index={index}
              key={index}
              aria-label={_values.length === 1 ? props["aria-label"] : undefined}
              getAriaLabel={getAriaLabel}
              getAriaValueText={getAriaValueText}
              className="group/slider-thumb absolute z-1 flex cursor-grab items-center justify-center outline-none after:absolute after:-inset-2 pointer-coarse:after:inset-auto pointer-coarse:after:size-11 after:content-[''] active:cursor-grabbing active:outline-none has-focus-visible:[&_[data-slot=slider-thumb-visual]]:[outline:var(--hui-focus-ring)] has-focus-visible:[&_[data-slot=slider-thumb-visual]]:outline-offset-2 [&_input:focus-visible]:outline-none"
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
              {showValue && (!showRange || index === 0) && (
                <SliderPrimitive.Value
                  aria-hidden="true"
                  data-slot="slider-thumb-label"
                  style={({ values, activeThumbIndex }) => {
                    const span = max - min
                    const inactive = showValue === "active" && activeThumbIndex >= 0 && activeThumbIndex !== index
                    return {
                      "--slider-mark": span > 0 ? (values[index] - min) / span : 0,
                      // Keep a shared range label centered between the two handles.
                      "--slider-shift": showRange && span > 0 ? (values[values.length - 1] - values[0]) / (2 * span) : 0,
                      visibility: inactive ? "hidden" : undefined,
                    } as React.CSSProperties
                  }}
                  className={cn(
                    "pointer-events-none absolute whitespace-nowrap rounded-[var(--hui-radius-1)] [unicode-bidi:plaintext] bg-[var(--hui-color-background-neutral-emphasis)] px-1.5 py-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-emphasis)] tabular-nums [font-weight:var(--hui-font-weight-medium)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
                    // A label above the lower handle can cover the upper one.
                    // On vertical tracks the block axis runs in reverse.
                    vertical
                      ? "end-[calc(100%+var(--hui-space-3))] top-1/2 translate-y-[calc(-50%-var(--slider-shift,0)*(100cqb-var(--slider-thumb)))]"
                      : [
                          "left-1/2",
                          size === "small"
                            ? "top-[calc(-1*var(--hui-space-7))]"
                            : "top-[calc(-1*(var(--hui-space-8)+1px))]",
                          horizontalLabelPosition,
                        ],
                    showValue === "active" && !vertical && "origin-bottom",
                    showValue === "active" &&
                      "opacity-0 motion-safe:scale-95 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] group-hover/slider-thumb:scale-100 group-hover/slider-thumb:opacity-100 group-has-focus-visible/slider-thumb:scale-100 group-has-focus-visible/slider-thumb:opacity-100 group-data-dragging/slider-thumb:scale-100 group-data-dragging/slider-thumb:opacity-100"
                  )}
                >
                  {(formattedValues) => showRange ? formattedValues.join(" – ") : formattedValues[index]}
                </SliderPrimitive.Value>
              )}
            </SliderPrimitive.Thumb>
          ))}
        </SliderPrimitive.Track>
      </SliderControl>
    </SliderPrimitive.Root>
  )
}

function SliderValue({ className, ...props }: SliderPrimitive.Value.Props) {
  return (
    <SliderPrimitive.Value
      data-slot="slider-value"
      className={cn("flex justify-end tabular-nums [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [unicode-bidi:plaintext] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]", className)}
      {...props}
    />
  )
}

export { Slider, SliderValue, type SliderMark }
