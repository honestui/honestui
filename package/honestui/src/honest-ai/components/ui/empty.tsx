import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-[var(--hui-radius-4)] border-[0.5px] border-dashed border-[var(--hui-color-border-base-tertiary)] px-[clamp(1rem,6%,3rem)] py-[clamp(1.5rem,8%,3rem)] text-center text-balance",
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
        icon: "size-10 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] text-[var(--hui-color-foreground-base-primary)] [&_svg:not([class*='size-'])]:size-5",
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
      className={cn("[overflow-wrap:anywhere] text-balance [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--hui-letter-spacing-large)] [font-size:var(--hui-font-size-large)] [line-height:var(--hui-line-height-large)]", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "max-w-[42ch] [overflow-wrap:anywhere] text-pretty [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)] [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-[var(--hui-color-foreground-base-primary)] [[data-slot=empty-title]+&]:mt-1",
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
