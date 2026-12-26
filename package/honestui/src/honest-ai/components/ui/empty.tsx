import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

function Empty({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  /** `sm` fits a table, a popover, or a card. */
  size?: "sm" | "default"
}) {
  return (
    <div
      data-slot="empty"
      data-size={size}
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-[var(--hui-radius-4)] border border-dashed border-[var(--hui-color-border-field)] text-[var(--hui-color-foreground-base-primary)] px-[clamp(1rem,6%,3rem)] py-[clamp(1.5rem,8%,3rem)] text-center text-balance",
        size === "sm" &&
          "gap-3 rounded-[var(--hui-radius-3)] px-4 py-5 [&_[data-slot=empty-media]]:mb-2.5 [&_[data-slot=empty-media][data-variant=icon]]:size-8 [&_[data-slot=empty-media][data-variant=icon]]:rounded-[var(--hui-radius-2)] [&_[data-slot=empty-media][data-variant=icon]_svg:not([class*='size-'])]:size-4 [&_[data-slot=empty-title]]:[font-size:var(--hui-font-size-control,13px)] [&_[data-slot=empty-title]]:[font-weight:var(--hui-font-weight-medium)] [&_[data-slot=empty-title]]:[line-height:var(--hui-line-height-regular)] [&_[data-slot=empty-title]]:[letter-spacing:var(--hui-letter-spacing-control)] [&_[data-slot=empty-description]]:[font-size:var(--hui-font-size-small)] [&_[data-slot=empty-description]]:[line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center text-center",
        className
      )}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-4 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-11 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-panel)] bg-[image:var(--hui-control-sheen-subtle)] text-[var(--hui-color-foreground-base-primary)] inset-ring-1 inset-ring-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-soft)] forced-colors:outline [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("[overflow-wrap:anywhere] text-balance [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:-0.022em] [font-size:var(--hui-font-size-large)] [line-height:var(--hui-line-height-large)]", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "max-w-[38ch] [letter-spacing:var(--hui-letter-spacing-control)] [overflow-wrap:anywhere] text-balance [font-size:var(--hui-font-size-control-sm,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)] [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-[var(--hui-color-foreground-base-primary)] [[data-slot=empty-title]+&]:mt-1",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-3 [overflow-wrap:anywhere] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-balance",
        className
      )}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
}
