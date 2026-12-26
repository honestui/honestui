"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"

import { cn } from "../../lib/utils.js"

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({
  className,
  ...props
}: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      className={cn(
        !props.render && "inline-flex min-h-6 items-center gap-2 text-start pointer-coarse:min-h-11 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,14px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] not-data-disabled:hover:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]",
        "cursor-pointer rounded-[var(--hui-radius-1)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
        className
      )}
      {...props}
    />
  )
}

function CollapsiblePanel({
  className,
  ...props
}: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-panel"
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden [letter-spacing:var(--hui-letter-spacing-control)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-regular)] [line-height:var(--hui-line-height-regular)] motion-safe:[transition:height_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:h-0 data-starting-style:h-0",
        className
      )}
      {...props}
    />
  )
}

export {
  Collapsible,
  CollapsibleTrigger,
  CollapsiblePanel,
  CollapsiblePanel as CollapsibleContent,
}
