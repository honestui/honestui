"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "../../lib/utils.js"

type SwitchSize = "sm" | "default" | "lg"

// Each size keeps a 2px inset around the thumb. While pressed, the thumb
// stretches 2-3px toward the side it is about to move to.
const TRACK_SIZES: Record<SwitchSize, string> = {
  sm: "h-[16px] w-[28px] [--switch-thumb:12px] [--switch-rail:24px] [--switch-stretch:2px] [&_svg]:size-2",
  default: "h-[20px] w-[34px] [--switch-thumb:16px] [--switch-rail:30px] [--switch-stretch:2px] [&_svg]:size-2.5",
  lg: "h-[24px] w-[42px] [--switch-thumb:20px] [--switch-rail:38px] [--switch-stretch:3px] [&_svg]:size-3",
}

function Switch({
  className,
  size = "default",
  thumbIcon,
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: SwitchSize
  /**
   * An icon inside the thumb, such as a sun and moon for the theme. To swap it
   * with the state, pass both and hide one with `group-data-checked/switch:`.
   */
  thumbIcon?: React.ReactNode
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "group/switch relative inline-flex shrink-0 cursor-pointer touch-manipulation items-center rounded-[var(--hui-radius-full)] p-[2px] outline-none after:absolute after:-inset-x-1 after:h-full after:min-h-6 after:content-['']",
        "bg-[var(--hui-neutral-9)] shadow-[var(--hui-shadow-rail)] data-disabled:shadow-none not-data-disabled:not-data-readonly:not-data-checked:hover:bg-[var(--hui-neutral-10)] data-checked:bg-[var(--hui-color-background-accent-emphasis)] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] motion-safe:[transition:background-color_var(--hui-duration-normal)_var(--hui-ease-out)]",
        "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-invalid:[outline:1px_solid_var(--hui-color-border-danger-emphasis)] aria-invalid:[outline:1px_solid_var(--hui-color-border-danger-emphasis)] data-invalid:outline-offset-2 aria-invalid:outline-offset-2 data-invalid:focus-visible:[outline:var(--hui-focus-ring)] aria-invalid:focus-visible:[outline:var(--hui-focus-ring)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] aria-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] data-disabled:cursor-not-allowed data-disabled:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:data-checked:bg-[var(--hui-color-background-neutral-tertiary)] data-readonly:cursor-default",
        TRACK_SIZES[size],
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        aria-hidden="true"
        className={cn(
          "pointer-events-none block size-(--switch-thumb) shrink-0 rounded-[var(--hui-radius-full)] bg-white shadow-[var(--hui-shadow-thumb,var(--hui-shadow-feather))] data-checked:bg-[var(--hui-color-foreground-accent-emphasis)] group-data-disabled/switch:bg-[var(--hui-color-background-base-primary)] group-data-disabled/switch:shadow-none",
          // The percentage follows the actual thumb width during a press.
          "data-checked:translate-x-[calc(var(--switch-rail)-100%)] rtl:data-checked:translate-x-[calc(100%-var(--switch-rail))] data-unchecked:translate-x-0 group-not-data-disabled/switch:group-not-data-readonly/switch:group-active/switch:w-[calc(var(--switch-thumb)+var(--switch-stretch))]",
          "motion-safe:[transition:translate_var(--hui-duration-normal)_var(--hui-ease-out),width_var(--hui-duration-press)_var(--hui-ease-out),background-color_var(--hui-duration-normal)_var(--hui-ease-out)]",
          // The off thumb stays white in both themes. Keep its icon dark enough.
          thumbIcon != null &&
            "inline-flex items-center justify-center text-[var(--hui-neutral-10)] data-checked:text-[var(--hui-color-background-accent-emphasis)] group-data-disabled/switch:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:shrink-0",
        )}
      >
        {thumbIcon}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}

export { Switch, type SwitchSize }
