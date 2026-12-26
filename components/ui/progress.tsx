"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"

// Base UI writes the value as value/100, whatever the range. Without a
// `format`, the text is the position between min and max, like Meter's.
const ProgressTextContext = React.createContext<string | undefined>(undefined)

type ProgressTone = "accent" | "neutral" | "success" | "warning" | "danger"
type ProgressSize = "sm" | "default" | "lg"

const TONE_CLASSES: Record<ProgressTone, string | undefined> = {
  accent: undefined,
  neutral: "[--hui-progress-color:var(--hui-color-background-neutral-emphasis)]",
  success: "[--hui-progress-color:var(--hui-color-background-success-indicator,var(--hui-color-background-success-emphasis))]",
  warning: "[--hui-progress-color:var(--hui-color-background-attention-indicator,var(--hui-color-background-attention-emphasis))]",
  danger: "[--hui-progress-color:var(--hui-color-background-danger-emphasis)]",
}

const SIZE_CLASSES: Record<ProgressSize, string | undefined> = {
  sm: "[--hui-track-height:4px]",
  default: undefined,
  lg: "[--hui-track-height:10px]",
}

function Progress({
  className,
  children,
  getAriaValueText,
  max: maxProp = 100,
  min: minProp = 0,
  style,
  value: valueProp,
  size = "default",
  tone = "accent",
  variant = "linear",
  ...props
}: ProgressPrimitive.Root.Props & {
  /** Thickness of a linear track. A circular track sizes itself. */
  size?: ProgressSize
  /** The color of the filled part. Say what it means in text as well. */
  tone?: ProgressTone
  variant?: "linear" | "circular"
}) {
  const min = Number.isFinite(minProp) ? minProp : 0
  const max = Number.isFinite(maxProp) && maxProp > min ? maxProp : min + 1
  const value = valueProp !== null && Number.isFinite(valueProp)
    ? Math.min(max, Math.max(min, valueProp))
    : null
  const percentage = value === null ? 0 : ((value - min) / (max - min)) * 100
  const text =
    value === null || props.format
      ? undefined
      : new Intl.NumberFormat(props.locale, { style: "percent" }).format(
          percentage / 100
        )

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      className={cn(
        "group/progress flex w-full min-w-0 flex-col gap-[var(--hui-space-3)]",
        // Direct labels and values share one line above a linear track.
        // A custom header or a circular indicator keeps its own layout.
        variant === "linear" &&
          "has-[>[data-slot=progress-label]]:grid has-[>[data-slot=progress-label]]:grid-cols-[minmax(0,1fr)_auto] has-[>[data-slot=progress-label]]:items-baseline has-[>[data-slot=progress-label]]:[&>[data-slot=progress-track]]:col-span-full has-[>[data-slot=progress-label]]:[&>[data-slot=progress-track]]:order-last",
        variant === "circular" && "relative items-center justify-center",
        TONE_CLASSES[tone],
        variant === "linear" && SIZE_CLASSES[size],
        className
      )}
      max={max}
      min={min}
      style={(state) =>
        ({
          ...(typeof style === "function" ? style(state) : style),
          "--hui-progress-percentage": percentage,
        }) as React.CSSProperties & { "--hui-progress-percentage": number }
      }
      value={value}
      getAriaValueText={(formatted, current) =>
        getAriaValueText
          ? getAriaValueText(text ?? formatted, current)
          : current == null
            ? "indeterminate progress"
            : (text ?? formatted ?? "")
      }
      {...props}
    >
      <ProgressTextContext.Provider value={text}>
        {children ? (
          children
        ) : variant === "circular" ? (
          <>
            <ProgressCircularTrack />
            <ProgressValue />
          </>
        ) : (
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        )}
      </ProgressTextContext.Provider>
    </ProgressPrimitive.Root>
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={cn(
        "min-w-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] [font-family:var(--hui-font-body)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      className={cn(
        "relative block h-[var(--hui-track-height,6px)] w-full overflow-clip shadow-[var(--hui-shadow-track)] rounded-[var(--hui-radius-full)] bg-[var(--hui-progress-track-color,var(--hui-color-background-track,var(--hui-color-background-neutral-secondary)))] forced-colors:bg-[Canvas] forced-colors:outline forced-colors:outline-[CanvasText]",
        className
      )}
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  style,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn(
        "h-full rounded-[inherit] shadow-[var(--hui-shadow-fill)] bg-[var(--hui-progress-color,var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis)))] forced-colors:bg-[Highlight] [transform:translateX(calc((var(--hui-progress-percentage,0)-100)*1%))] rtl:[transform:translateX(calc((100-var(--hui-progress-percentage,0))*1%))] data-indeterminate:origin-center data-indeterminate:opacity-60 data-indeterminate:[transform:none] data-indeterminate:[clip-path:inset(0_30%_round_999px)] motion-safe:data-indeterminate:[clip-path:none] motion-safe:[transition:transform_var(--hui-duration-moderate)_var(--hui-ease-out)] motion-safe:data-indeterminate:origin-left rtl:motion-safe:data-indeterminate:origin-right rtl:motion-safe:data-indeterminate:[animation-direction:reverse] motion-safe:data-indeterminate:opacity-100 motion-safe:data-indeterminate:[animation:progress-indeterminate-sweep_1.2s_var(--hui-ease-in-out)_infinite] motion-safe:data-indeterminate:[transition:none]",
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

function ProgressValue({
  className,
  children,
  ...props
}: ProgressPrimitive.Value.Props) {
  const text = React.useContext(ProgressTextContext)

  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={cn(
        "shrink-0 text-end text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-family:var(--hui-font-body)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)] group-data-[variant=circular]/progress:absolute group-data-[variant=circular]/progress:top-1/2 group-data-[variant=circular]/progress:left-1/2 group-data-[variant=circular]/progress:-translate-x-1/2 group-data-[variant=circular]/progress:-translate-y-1/2 group-data-[variant=circular]/progress:whitespace-nowrap group-data-[variant=circular]/progress:text-center group-data-[variant=circular]/progress:[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))]",
        className
      )}
      {...props}
    >
      {(formatted, value) =>
        children
          ? children(text ?? formatted, value)
          : value == null
            ? null
            : (text ?? formatted)
      }
    </ProgressPrimitive.Value>
  )
}

function ProgressCircularTrack({
  className,
  ...props
}: React.ComponentProps<"svg">) {
  // Same construction as Meter: a fixed radius with pathLength 100, so the
  // percentage maps straight onto the dash offset at any rendered size.
  return (
    <svg
      aria-hidden="true"
      data-slot="progress-circular-track"
      viewBox="0 0 72 72"
      className={cn(
        "aspect-square h-[var(--hui-progress-size)] w-[var(--hui-progress-size)] -rotate-90 [--hui-progress-size:var(--hui-space-14)] [--hui-progress-track-size:6px] motion-safe:group-data-[indeterminate]/progress:[animation:progress-indeterminate-rotate_1.2s_linear_infinite]",
        className
      )}
      {...props}
    >
      <circle
        cx="36"
        cy="36"
        data-slot="progress-circular-track-circle"
        r="32"
        className="fill-none stroke-[var(--hui-progress-track-color,var(--hui-color-background-track,var(--hui-color-background-neutral-secondary)))] forced-colors:stroke-[GrayText] [stroke-width:var(--hui-progress-track-size)]"
      />
      <circle
        cx="36"
        cy="36"
        data-slot="progress-circular-indicator-circle"
        pathLength="100"
        r="32"
        strokeDasharray="100"
        className="fill-none stroke-[var(--hui-progress-color,var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis)))] forced-colors:stroke-[Highlight] [stroke-dashoffset:calc(100-var(--hui-progress-percentage,0))] [stroke-linecap:round] [stroke-opacity:min(1,var(--hui-progress-percentage,0))] [stroke-width:var(--hui-progress-track-size)] group-data-[indeterminate]/progress:[stroke-opacity:1] group-data-[indeterminate]/progress:opacity-60 group-data-[indeterminate]/progress:[stroke-dashoffset:75] motion-safe:[transition:stroke-dashoffset_var(--hui-duration-moderate)_var(--hui-ease-out)] motion-safe:group-data-[indeterminate]/progress:opacity-100"
      />
    </svg>
  )
}


export {
  Progress,
  ProgressLabel,
  ProgressTrack,
  ProgressIndicator,
  ProgressValue,
  ProgressCircularTrack,
  type ProgressSize,
  type ProgressTone,
}
