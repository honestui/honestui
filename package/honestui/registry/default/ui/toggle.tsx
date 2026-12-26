"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Separator } from "@/registry/default/ui/separator"

const toggleVariants = cva(
  [
    "relative box-border inline-flex h-[var(--toggle-size)] min-w-[var(--toggle-size)] w-auto shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-[var(--toggle-radius)] border-0 bg-transparent px-[var(--toggle-padding)] outline-none",
    "text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,14px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control,16px)]",
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:not-data-disabled:active:scale-[var(--hui-scale-pressed)] motion-safe:active:[transition:var(--hui-transition-pressed)]",
    "not-data-disabled:not-data-pressed:hover:bg-[var(--hui-color-background-overlay-hover)] not-data-disabled:not-data-pressed:hover:text-[var(--hui-color-foreground-base-primary)] not-data-disabled:not-data-pressed:active:bg-[var(--hui-color-background-neutral-secondary)]",
    "data-pressed:bg-[var(--hui-accent-3)] data-pressed:text-[color-mix(in_oklab,var(--hui-accent-11)_88%,var(--hui-accent-12))] not-data-disabled:data-pressed:hover:bg-[var(--hui-accent-4)] forced-colors:data-pressed:outline forced-colors:data-pressed:outline-[Highlight]",
    "data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:data-pressed:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:data-pressed:bg-[var(--hui-color-background-neutral-secondary)]",
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] pointer-coarse:min-h-11 pointer-coarse:min-w-11",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--toggle-icon,16px)]",
  ],
  {
    variants: {
      variant: {
        default: null,
        outline: [
          "bg-[var(--hui-color-background-panel)] inset-ring-1 inset-ring-[var(--hui-color-border-action,var(--hui-color-border-field))] shadow-[var(--hui-shadow-feather)] not-data-disabled:not-data-pressed:hover:inset-ring-[var(--hui-color-border-field-hover)]",
          "data-pressed:inset-ring-[var(--hui-color-border-accent-primary)] data-pressed:shadow-none data-disabled:shadow-none data-disabled:inset-ring-[var(--hui-color-border-base-secondary)]",
        ],
      },
      size: {
        "1": "[--toggle-size:var(--hui-space-4)] [--toggle-padding:0px] [--toggle-radius:3px] [--toggle-icon:12px]",
        "2": "[--toggle-size:var(--hui-space-5)] [--toggle-padding:0px] [--toggle-radius:4px] [--toggle-icon:12px]",
        "3": "[--toggle-size:var(--hui-space-6)] [--toggle-padding:0px] [--toggle-radius:5px] [--toggle-icon:14px]",
        "4": "[--toggle-size:var(--hui-space-7)] [--toggle-padding:0px] [--toggle-radius:var(--hui-radius-1)] [--toggle-icon:14px]",
        sm: "[--toggle-size:var(--hui-control-height-sm,28px)] [--toggle-padding:8px] [--toggle-radius:var(--hui-radius-control-sm,7px)] [--toggle-icon:14px] [font-size:var(--hui-font-size-control-sm,13px)]",
        default: "[--toggle-size:var(--hui-density-control-height,36px)] [--toggle-padding:10px] [--toggle-radius:var(--hui-radius-control,9px)]",
        lg: "[--toggle-size:var(--hui-control-height-lg,44px)] [--toggle-padding:13px] [--toggle-radius:var(--hui-radius-control-lg,11px)] [--toggle-icon:18px] [font-size:var(--hui-font-size-control-lg,15px)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const ToggleGroupContext =
  React.createContext<VariantProps<typeof toggleVariants> | null>(null)

function Toggle({
  className,
  children,
  variant,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)

  const resolvedVariant = context?.variant ?? variant
  const resolvedSize = context?.size ?? size

  return (
    <TogglePrimitive
      data-slot="toggle"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        // In a group the outline belongs to the whole control.
        toggleVariants({ variant: context ? "default" : variant, size: resolvedSize }),
        // The height and corners of the key follow the track's inset.
        context && [
          "h-[calc(var(--toggle-size)-2*var(--toggle-inset))] min-w-[calc(var(--toggle-size)-2*var(--toggle-inset))] rounded-[max(0px,calc(var(--toggle-radius)-var(--toggle-inset)))] px-[max(0px,calc(var(--toggle-padding)-var(--toggle-inset)))] focus-visible:-outline-offset-2",
          "data-pressed:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] data-pressed:shadow-[var(--hui-shadow-segment,var(--hui-shadow-feather))] not-data-disabled:data-pressed:hover:bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] data-disabled:data-pressed:shadow-none",
        ],
        context?.variant === "outline" &&
          "data-pressed:bg-[var(--hui-accent-3)] not-data-disabled:data-pressed:hover:bg-[var(--hui-accent-4)] data-pressed:shadow-none",
        className
      )}
      {...props}
    >
      <span
        data-slot="toggle-content"
        className="flex h-full min-w-0 flex-1 items-center justify-center gap-[inherit] [&>svg]:max-h-full [&>svg]:max-w-full"
      >
        {children}
      </span>
    </TogglePrimitive>
  )
}

function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: ToggleGroupPrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      className={cn(
        "inline-flex w-fit max-w-full items-center gap-0.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] rounded-[var(--hui-radius-control,9px)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] p-[var(--toggle-inset)] shadow-[var(--hui-shadow-track)] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-disabled:cursor-not-allowed",
        "[--toggle-inset:var(--hui-segment-inset,3px)]",
        size === "lg" && "rounded-[var(--hui-radius-control-lg,11px)]",
        size === "sm" && "rounded-[var(--hui-radius-control-sm,7px)] [--toggle-inset:2px]",
        (size === "1" || size === "2" || size === "3" || size === "4") &&
          "rounded-[var(--hui-radius-1)] [--toggle-inset:1px]",
        variant === "outline" &&
          "bg-[var(--hui-color-background-panel)] inset-ring-1 inset-ring-[var(--hui-color-border-action,var(--hui-color-border-field))] shadow-[var(--hui-shadow-feather)] data-disabled:shadow-none",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <Separator
      orientation={orientation}
      // The fainter borders match the group's fill.
      variant="tertiary"
      className={cn(
        orientation === "vertical"
          ? "my-[var(--hui-space-2)] h-auto! self-stretch"
          : "mx-[var(--hui-space-2)] w-auto! self-stretch",
        className
      )}
      {...props}
    />
  )
}

export {
  Toggle,
  ToggleGroup,
  Toggle as ToggleGroupItem,
  ToggleGroupSeparator,
  toggleVariants,
}
