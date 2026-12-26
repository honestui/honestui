import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { ChevronRight, Ellipsis as MoreHorizontal } from "honestui/icons"

import { cn } from "@/lib/utils"

const breadcrumbVariants = cva("[font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))]", {
  variants: {
    size: {
      small:
        "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]",
      medium:
        "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)]",
    },
  },
  defaultVariants: {
    size: "medium",
  },
})

interface BreadcrumbProps extends React.ComponentProps<"nav"> {
  size?: VariantProps<typeof breadcrumbVariants>["size"]
}

function Breadcrumb({ className, size, ...props }: BreadcrumbProps) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      className={cn(breadcrumbVariants({ size }), className)}
      {...props}
    />
  )
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "m-0 flex list-none flex-wrap items-center gap-[var(--hui-space-2)] p-0",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("flex min-w-0 max-w-full items-center", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  const defaultProps = {
    "data-slot": "breadcrumb-link",
    className: cn(
      "flex min-h-6 cursor-pointer items-center gap-[var(--hui-space-2)] focus-visible:outline-offset-2 min-w-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)] no-underline outline-none motion-safe:[transition:color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:rounded-[var(--hui-radius-1)] focus-visible:[outline:var(--hui-focus-ring)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]",
      className
    ),
  }

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(defaultProps, props),
  })
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn(
        "flex min-w-0 cursor-default items-center [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] hover:text-[var(--hui-color-foreground-base-primary)]",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn(
        "flex items-center text-[var(--hui-neutral-9)] [&>svg]:size-3 rtl:[&>svg]:rotate-180",
        className
      )}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  label = "More",
  ...props
}: React.ComponentProps<"span"> & {
  /** Read by screen readers in place of the dots. */
  label?: string
}) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      className={cn(
        "flex items-center text-[var(--hui-color-foreground-base-secondary)]",
        className
      )}
      {...props}
    >
      <MoreHorizontal aria-hidden="true" className="size-4" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

function BreadcrumbIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-icon"
      className={cn("flex items-center", className)}
      {...props}
    />
  )
}

function BreadcrumbDropdownTrigger({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button">) {
  const defaultProps = {
    "data-slot": "breadcrumb-dropdown-trigger",
    type: "button" as const,
    className: cn(
      "flex min-h-6 min-w-6 max-w-full cursor-pointer items-center justify-center [overflow-wrap:anywhere] rounded-[var(--hui-radius-1)] border-0 bg-transparent p-0 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--hui-color-background-overlay-hover)] aria-expanded:bg-[var(--hui-color-background-track)] [font-size:inherit] [font-weight:inherit] outline-none motion-safe:[transition:color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:rounded-[var(--hui-radius-1)] data-popup-open:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] [&_svg:not([class*='size-'])]:size-4",
      className
    ),
  }

  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(defaultProps, props),
  })
}

function BreadcrumbDropdownItem({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  const defaultProps = {
    "data-slot": "breadcrumb-dropdown-item",
    className: cn(
      "block w-full cursor-pointer border-0 bg-transparent px-2.5 py-[var(--hui-space-3)] text-start text-[var(--hui-color-foreground-base-primary)] no-underline [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control,16px)] rounded-[var(--hui-radius-popup-item,var(--hui-radius-2))] outline-none hover:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:bg-[var(--hui-color-background-overlay-hover)]",
      className
    ),
  }

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(defaultProps, props),
  })
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbIcon,
  BreadcrumbDropdownTrigger,
  BreadcrumbDropdownItem,
  breadcrumbVariants,
}
