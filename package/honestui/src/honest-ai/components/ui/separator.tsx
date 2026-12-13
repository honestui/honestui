import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "../../lib/utils.js"

function Separator({
  className,
  orientation = "horizontal",
  size = "full",
  variant = "primary",
  ...props
}: SeparatorPrimitive.Props & {
  size?: "small" | "half" | "full"
  variant?: "primary" | "secondary" | "tertiary"
}) {
  // A vertical line fills its row even when the row has no set height, where
  // `h-full` is zero, unless the caller sizes it.
  const sized =
    typeof className === "string" &&
    /(?:^|[\s:])(?:h|min-h|size)-/.test(className)

  return (
    <SeparatorPrimitive
      data-slot="separator"
      data-size={size}
      data-variant={variant}
      orientation={orientation}
      aria-hidden={props.role === "presentation" || props.role === "none" ? true : undefined}
      className={cn(
        "m-0 shrink-0 cursor-default border-0",
        variant === "primary" &&
          "bg-[var(--hui-color-border-base-primary)]",
        variant === "secondary" &&
          "bg-[var(--hui-color-border-base-secondary)]",
        variant === "tertiary" &&
          "bg-[var(--hui-color-border-base-tertiary)]",
        size === "small" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-[var(--hui-space-6)] data-[orientation=vertical]:h-[var(--hui-space-6)] data-[orientation=vertical]:w-[0.5px]",
        size === "half" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-1/2 data-[orientation=vertical]:h-1/2 data-[orientation=vertical]:w-[0.5px]",
        size === "full" &&
          "data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-[0.5px]",
        size === "full" &&
          orientation === "vertical" &&
          (sized ? "h-full" : "min-h-full self-stretch"),
        className
      )}
      {...props}
    />
  )
}

export { Separator }
