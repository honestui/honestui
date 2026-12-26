import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

const cardVariants = cva(
  "relative flex min-w-0 flex-col gap-(--card-gap) rounded-[var(--hui-radius-card,var(--hui-radius-2))] py-(--card-inset) [font-size:var(--hui-font-size-regular)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-primary)]",
  {
    variants: {
      variant: {
        default:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-soft)]",
        soft: "bg-[var(--hui-color-background-neutral-primary)]",
        mixed:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)]",
        outline:
          "border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-base-primary)]",
      },
      size: {
        default:
          "[--card-gap:var(--hui-space-6)] [--card-inset:var(--hui-space-7)] [--card-title-line-height:var(--hui-line-height-large)] [--card-title-size:var(--hui-panel-title-size,18px)] [--card-title-spacing:-0.028em]",
        sm: "rounded-[var(--hui-radius-4)] [--card-gap:var(--hui-space-4)] [--card-inset:var(--hui-space-5)] [--card-title-line-height:var(--hui-line-height-regular)] [--card-title-size:var(--hui-font-size-regular)] [--card-title-spacing:-0.018em]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

function Card({ className, variant, size, ...props }: CardProps) {
  return (
    <div
      data-hui=""
      data-slot="card"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      className={cn(cardVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid min-w-0 auto-rows-min items-start gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)] px-[var(--card-inset,var(--hui-space-7))] has-[>[data-slot=card-action]]:grid-cols-[minmax(0,1fr)_auto] [.border-b]:border-b-[length:var(--hui-border-width-surface,1px)] [.border-b]:border-[var(--hui-color-border-base-primary)] [.border-b]:pb-[var(--card-inset,var(--hui-space-7))]",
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
        "min-w-0 text-pretty @max-[16rem]/card-header:col-span-full [overflow-wrap:anywhere] [font-size:var(--card-title-size,var(--hui-panel-title-size,18px))] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:var(--card-title-spacing,-0.028em)] [line-height:var(--card-title-line-height,var(--hui-line-height-large))]",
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
        "min-w-0 @max-[22rem]/card-header:col-span-full [overflow-wrap:anywhere] text-pretty text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)]",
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
        "col-start-2 row-start-1 row-end-3 flex flex-wrap items-center gap-[var(--hui-space-3)] self-start justify-self-end @max-[22rem]/card-header:row-end-auto @max-[16rem]/card-header:col-span-full @max-[16rem]/card-header:row-start-3 @max-[16rem]/card-header:justify-self-start",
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
      className={cn("min-w-0 px-[var(--card-inset,var(--hui-space-7))]", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-[var(--hui-space-3)] px-[var(--card-inset,var(--hui-space-7))] [.border-t]:border-t-[length:var(--hui-border-width-surface,1px)] [.border-t]:border-[var(--hui-color-border-base-primary)] [.border-t]:pt-[var(--card-inset,var(--hui-space-7))]", className)}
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
