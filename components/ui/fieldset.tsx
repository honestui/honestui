"use client"

import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"

import { cn } from "@/lib/utils"

function Fieldset({ className, ...props }: FieldsetPrimitive.Root.Props) {
  return (
    <FieldsetPrimitive.Root
      data-slot="fieldset"
      className={cn(
        "m-0 flex min-w-0 flex-col gap-[var(--hui-space-5)] border-0 p-0",
        className
      )}
      {...props}
    />
  )
}
function FieldsetLegend({
  className,
  ...props
}: FieldsetPrimitive.Legend.Props) {
  return (
    <FieldsetPrimitive.Legend
      data-slot="fieldset-legend"
      className={cn(
        "m-0 p-0 text-pretty text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-large)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:-0.02em] [line-height:var(--hui-line-height-large)]",
        className
      )}
      {...props}
    />
  )
}

export { Fieldset, FieldsetLegend }
