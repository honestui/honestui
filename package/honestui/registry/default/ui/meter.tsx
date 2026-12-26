"use client"

import * as React from "react"
import { Meter as MeterPrimitive } from "@base-ui/react/meter"

import { cn } from "@/lib/utils"

type MeterTone = "accent" | "neutral" | "success" | "warning" | "danger"
type MeterSize = "sm" | "default" | "lg"

const TONE_CLASSES: Record<MeterTone, string | undefined> = {
  accent: undefined,
  neutral: "[--hui-meter-color:var(--hui-color-background-neutral-emphasis)]",
  success: "[--hui-meter-color:var(--hui-color-background-success-indicator,var(--hui-color-background-success-emphasis))]",
  warning: "[--hui-meter-color:var(--hui-color-background-attention-indicator,var(--hui-color-background-attention-emphasis))]",
  danger: "[--hui-meter-color:var(--hui-color-background-danger-emphasis)]",
}

const SIZE_CLASSES: Record<MeterSize, string | undefined> = {
  sm: "[--hui-track-height:4px]",
  default: undefined,
  lg: "[--hui-track-height:10px]",
}

function Meter({
  className,
  children,
  max: maxProp = 100,
  min: minProp = 0,
  style,
  value: valueProp,
  segments: segmentCount,
  size = "default",
  tone = "accent",
  variant = "linear",
  ...props
}: MeterPrimitive.Root.Props & {
  /** Cuts a linear track into this many equal parts, for a score or a quota. */
  segments?: number
  /** Thickness of a linear track. A circular track sizes itself. */
  size?: MeterSize
  /** The color of the filled part. Say what it means in text as well. */
  tone?: MeterTone
  variant?: "linear" | "circular"
}) {
  const min = Number.isFinite(minProp) ? minProp : 0
  const max = Number.isFinite(maxProp) && maxProp > min ? maxProp : min + 1
  const value = Number.isFinite(valueProp) ? Math.min(max, Math.max(min, valueProp)) : min
  const percentage = ((value - min) / (max - min)) * 100
  const segments = variant === "linear" && segmentCount && segmentCount > 1 && Number.isSafeInteger(segmentCount)
    ? segmentCount
    : undefined

  return (
    <MeterPrimitive.Root
      data-slot="meter"
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      data-segments={segments}
      className={cn(
        "group/meter flex w-full min-w-0 flex-col gap-[var(--hui-space-3)]",
        // Direct labels and values share one line above a linear track.
        // A custom header or a circular indicator keeps its own layout.
        variant === "linear" &&
          "has-[>[data-slot=meter-label]]:grid has-[>[data-slot=meter-label]]:grid-cols-[minmax(0,1fr)_auto] has-[>[data-slot=meter-label]]:items-baseline has-[>[data-slot=meter-label]]:[&>[data-slot=meter-track]]:col-span-full has-[>[data-slot=meter-label]]:[&>[data-slot=meter-track]]:order-last",
        variant === "circular" &&
          "relative items-center justify-center",
        TONE_CLASSES[tone],
        variant === "linear" && SIZE_CLASSES[size],
        className
      )}
      max={max}
      min={min}
      style={(state) =>
        ({
          ...(typeof style === "function" ? style(state) : style),
          "--hui-meter-percentage": percentage,
          ...(segments ? { "--hui-meter-segments": segments } : undefined),
        }) as React.CSSProperties
      }
      value={value}
      {...props}
    >
      {children ? (
        children
      ) : variant === "circular" ? (
        <>
          <MeterCircularTrack />
          <MeterValue />
        </>
      ) : (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </MeterPrimitive.Root>
  )
}

function MeterLabel({ className, ...props }: MeterPrimitive.Label.Props) {
  return (
    <MeterPrimitive.Label
      data-slot="meter-label"
      className={cn(
        "min-w-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] [font-family:var(--hui-font-body)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function MeterTrack({ className, ...props }: MeterPrimitive.Track.Props) {
  return (
    <MeterPrimitive.Track
      data-slot="meter-track"
      className={cn(
        "relative block h-[var(--hui-track-height,6px)] w-full overflow-clip shadow-[var(--hui-shadow-track)] rounded-[var(--hui-radius-full)] bg-[var(--hui-meter-track-color,var(--hui-color-background-track,var(--hui-color-background-neutral-secondary)))] forced-colors:bg-[Canvas] forced-colors:outline forced-colors:outline-[CanvasText]",
        // The gaps are cut out with a mask, so they show whatever is behind.
        "group-data-[segments]/meter:rounded-[2px] group-data-[segments]/meter:[mask:linear-gradient(to_right,#000_calc(100%-min(3px,20%)),transparent_0)_0_0/calc((100%+min(3px,20%/var(--hui-meter-segments)))/var(--hui-meter-segments))_100%] rtl:group-data-[segments]/meter:[mask:linear-gradient(to_left,#000_calc(100%-min(3px,20%)),transparent_0)_100%_0/calc((100%+min(3px,20%/var(--hui-meter-segments)))/var(--hui-meter-segments))_100%] group-data-[segments]/meter:[&>[data-slot=meter-indicator]]:rounded-none",
        className
      )}
      {...props}
    />
  )
}

function MeterIndicator({
  className,
  style,
  ...props
}: MeterPrimitive.Indicator.Props) {
  return (
    <MeterPrimitive.Indicator
      data-slot="meter-indicator"
      className={cn(
        "h-full rounded-[inherit] shadow-[var(--hui-shadow-fill)] bg-[var(--hui-meter-color,var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis)))] forced-colors:bg-[Highlight] [transform:translateX(calc((var(--hui-meter-percentage,0)-100)*1%))] rtl:[transform:translateX(calc((100-var(--hui-meter-percentage,0))*1%))] motion-safe:[transition:transform_var(--hui-duration-moderate)_var(--hui-ease-out)]",
        className
      )}
      style={(state) => ({
        ...(typeof style === "function" ? style(state) : style),
        width: "100%",
      })}
      {...props}
    />
  )
}

function MeterValue({ className, ...props }: MeterPrimitive.Value.Props) {
  return (
    <MeterPrimitive.Value
      data-slot="meter-value"
      className={cn(
        "shrink-0 text-end text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-family:var(--hui-font-body)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)] group-data-[variant=circular]/meter:absolute group-data-[variant=circular]/meter:top-1/2 group-data-[variant=circular]/meter:left-1/2 group-data-[variant=circular]/meter:-translate-x-1/2 group-data-[variant=circular]/meter:-translate-y-1/2 group-data-[variant=circular]/meter:whitespace-nowrap group-data-[variant=circular]/meter:text-center group-data-[variant=circular]/meter:[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))]",
        className
      )}
      {...props}
    />
  )
}

function MeterCircularTrack({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      data-slot="meter-circular-track"
      viewBox="0 0 72 72"
      className={cn(
        "aspect-square h-[var(--hui-meter-size)] w-[var(--hui-meter-size)] -rotate-90 [--hui-meter-size:var(--hui-space-14)] [--hui-meter-track-size:6px]",
        className
      )}
      {...props}
    >
      <circle
        cx="36"
        cy="36"
        data-slot="meter-circular-track-circle"
        r="32"
        className="fill-none stroke-[var(--hui-meter-track-color,var(--hui-color-background-track,var(--hui-color-background-neutral-secondary)))] forced-colors:stroke-[GrayText] [stroke-width:var(--hui-meter-track-size)]"
      />
      <circle
        cx="36"
        cy="36"
        data-slot="meter-circular-indicator-circle"
        pathLength="100"
        r="32"
        strokeDasharray="100"
        className="fill-none stroke-[var(--hui-meter-color,var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis)))] forced-colors:stroke-[Highlight] [stroke-dashoffset:calc(100-var(--hui-meter-percentage,0))] [stroke-linecap:round] [stroke-opacity:min(1,var(--hui-meter-percentage,0))] [stroke-width:var(--hui-meter-track-size)] motion-safe:[transition:stroke-dashoffset_var(--hui-duration-moderate)_var(--hui-ease-out)]"
      />
    </svg>
  )
}

export {
  Meter,
  MeterLabel,
  MeterTrack,
  MeterIndicator,
  MeterValue,
  MeterCircularTrack,
  type MeterSize,
  type MeterTone,
}
