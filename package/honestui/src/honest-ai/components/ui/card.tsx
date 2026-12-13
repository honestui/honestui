import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

const cardVariants = cva(
  "relative flex min-w-0 flex-col gap-[var(--hui-space-6)] rounded-[var(--hui-radius-card,var(--hui-radius-2))] py-[var(--hui-space-7)] [font-size:var(--hui-font-size-regular)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-primary)]",
  {
    variants: {
      variant: {
        default:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-soft)]",
        soft: "shadow-[inset_0_0_0_1px_var(--hui-alpha-a1)] bg-[var(--hui-color-background-neutral-primary)]",
        mixed:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)]",
        outline:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-base-primary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

function Card({ className, variant, ...props }: CardProps) {
  return (
    <div
      data-hui=""
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant, className }))}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)] px-[var(--hui-space-7)] has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] [.border-b]:border-b-[length:var(--hui-border-width-surface,1px)] [.border-b]:border-[var(--hui-color-border-base-primary)] [.border-b]:pb-[var(--hui-space-7)]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "min-w-0 text-pretty @max-[16rem]/card-header:col-span-full [overflow-wrap:anywhere] [font-size:var(--hui-panel-title-size,18px)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:-0.028em] [line-height:var(--hui-line-height-large)]",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "min-w-0 @max-[16rem]/card-header:col-span-full [overflow-wrap:anywhere] text-pretty text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control-sm,13px)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]",
        className
      )}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 flex flex-wrap items-center gap-[var(--hui-space-3)] self-start justify-self-end @max-[16rem]/card-header:col-span-full @max-[16rem]/card-header:row-start-3 @max-[16rem]/card-header:mt-2 @max-[16rem]/card-header:justify-self-start",
        className
      )}
      {...props}
    />
  )
}

function CardPanel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-[var(--hui-space-7)]", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-[var(--hui-space-3)] px-[var(--hui-space-7)] [.border-t]:border-t-[length:var(--hui-border-width-surface,1px)] [.border-t]:border-[var(--hui-color-border-base-primary)] [.border-t]:pt-[var(--hui-space-7)]", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardPanel,
  CardPanel as CardContent,
}
