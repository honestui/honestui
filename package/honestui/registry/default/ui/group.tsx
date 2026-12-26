import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { Separator } from "@/registry/default/ui/separator"

function Group({
  className,
  children,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & {
  /** Stack the items. Use a horizontal `GroupSeparator` between stacked items. */
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <div
      data-slot="group"
      data-orientation={orientation}
      className={cn(
        "isolate inline-flex w-fit max-w-full items-stretch overflow-x-auto overflow-y-hidden [scrollbar-width:none] rounded-[var(--hui-radius-control,var(--hui-radius-2))] border border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-field)] motion-safe:[transition:var(--hui-transition-interactive)] has-[[data-slot=input-control]]:not-focus-within:not-has-[input:is([data-invalid],[aria-invalid=true],[data-disabled],:read-only)]:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] has-[[data-slot=input-control]:focus-within]:border-[var(--hui-color-border-accent-emphasis)] has-[[data-slot=input-control]:focus-within]:shadow-[var(--hui-focus-ring-field)]",
        // An expanded touch target must not cover the adjacent action.
        orientation === "vertical"
          ? "flex-col *:pointer-coarse:after:min-h-auto [&>button:not([aria-label])]:w-auto [&>button:not([aria-label])]:justify-start"
          : "*:pointer-coarse:after:min-w-auto",
        className
      )}
      role="group"
      {...props}
    >
      {children}
    </div>
  )
}

function GroupItem({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const defaultProps = {
    className: cn(
      !render && "[&:where(div)]:inline-flex [&:where(div)]:items-center [&:where(div)]:justify-center [&:where(div)]:bg-[var(--hui-color-background-panel)] [&:where(div)]:px-[var(--hui-density-control-padding-inline,var(--hui-space-4))] [&:where(div)]:py-[var(--hui-density-control-padding-block,var(--hui-space-3))] [&:where(div)]:text-[var(--hui-color-foreground-base-primary)] [&:where(div)]:[font-size:var(--hui-font-size-control,14px)] [&:where(div)]:[line-height:var(--hui-line-height-control,16px)] [&:where(div)]:[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))]",
      "relative min-w-0 self-stretch rounded-none! border-0! shadow-none! focus-visible:z-10 focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] has-focus-visible:z-10 data-[slot=input-control]:bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))]",
      className
    ),
  }
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps(defaultProps, props),
  })
}

function GroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: {
  className?: string
  /** The direction of the line. Use `horizontal` in a vertical group. */
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <Separator
      orientation={orientation}
      className={cn(
        "relative z-20 self-stretch bg-[var(--hui-color-border-base-tertiary)] data-[orientation=vertical]:h-auto!",
        className
      )}
      {...props}
    />
  )
}

export { Group, GroupItem, GroupSeparator }
