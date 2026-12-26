import * as React from "react"

import { cn } from "../../lib/utils.js"

function Label({
  className,
  required,
  ...props
}: React.ComponentProps<"label"> & {
  /**
   * Adds a red asterisk. It is only a visual mark, so set `required` on the
   * control too.
   */
  required?: boolean
}) {
  return (
    <label
      data-slot="label"
      data-required={required || undefined}
      className={cn(
        // Keep the minimum in a normal utility. A caller's taller row should
        // still win against the more specific touch selector.
        "min-h-[var(--label-touch-height,auto)] pointer-coarse:has-[:is([role=checkbox],[role=radio],[role=switch])]:[--label-touch-height:var(--hui-density-touch-target,44px)]",
        "inline-flex min-w-0 items-center [overflow-wrap:anywhere] has-[:is([role=checkbox],[role=radio],[role=switch]):not([data-disabled])]:cursor-pointer gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)] has-[:disabled]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] peer-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-required:after:-ms-[calc(var(--hui-space-3)-3px)] data-required:after:text-[var(--hui-color-foreground-danger-primary)] data-required:after:[content:'*'_/_'']",
        className
      )}
      {...props}
    />
  )
}

export { Label }
