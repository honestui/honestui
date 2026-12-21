import * as React from "react"

import { cn } from "../../lib/utils.js"

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-flex min-w-0 items-center [overflow-wrap:anywhere] has-[:is([role=checkbox],[role=radio],[role=switch]):not([data-disabled])]:cursor-pointer gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)] has-[:disabled]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] peer-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]",
        className
      )}
      {...props}
    />
  )
}

export { Label }
