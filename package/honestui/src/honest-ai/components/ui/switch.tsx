"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "../../lib/utils.js"

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group/switch inline-flex h-[20px] w-[34px] shrink-0 cursor-pointer touch-manipulation items-center rounded-[var(--hui-radius-full)] relative after:absolute after:-inset-x-1 after:-inset-y-0.5 after:content-[''] bg-[var(--hui-neutral-8)] p-[2px] not-data-disabled:not-data-readonly:not-data-checked:hover:bg-[var(--hui-neutral-9)] outline-none motion-safe:[transition:background-color_var(--hui-duration-normal)_var(--hui-ease-out)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-checked:bg-[var(--hui-color-background-accent-emphasis)] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] data-disabled:cursor-not-allowed data-disabled:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:data-checked:bg-[var(--hui-color-background-neutral-tertiary)] data-readonly:cursor-default",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-[16px] rounded-[var(--hui-radius-full)] bg-white data-checked:bg-[var(--hui-color-foreground-accent-emphasis)] shadow-[var(--hui-shadow-thumb,var(--hui-shadow-feather))] motion-safe:[transition:translate_var(--hui-duration-normal)_var(--hui-ease-out),width_var(--hui-duration-press)_var(--hui-ease-out),background-color_var(--hui-duration-normal)_var(--hui-ease-out)] group-not-data-disabled/switch:group-not-data-readonly/switch:group-active/switch:w-[18px] data-checked:translate-x-[14px] rtl:data-checked:-translate-x-[14px] group-not-data-disabled/switch:group-not-data-readonly/switch:data-checked:group-active/switch:translate-x-[12px] rtl:group-not-data-disabled/switch:group-not-data-readonly/switch:data-checked:group-active/switch:-translate-x-[12px] data-unchecked:translate-x-0 group-data-disabled/switch:bg-[var(--hui-color-background-base-primary)] group-data-disabled/switch:shadow-none"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
