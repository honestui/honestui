import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { X as XIcon } from "honestui/icons"

import { cn } from "../../lib/utils.js"

const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--hui-radius-1)] border-0 px-[7px] py-[var(--hui-space-1)] [font-style:normal] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] tabular-nums outline-none forced-colors:border forced-colors:border-[CanvasText] focus-visible:outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [a&,button&]:cursor-pointer [a&,button&]:hover:underline [a&,button&]:underline-offset-2 [a&,button&]:pointer-coarse:after:absolute [a&,button&]:pointer-coarse:after:size-full [a&,button&]:pointer-coarse:after:min-h-11 [a&,button&]:pointer-coarse:after:min-w-11",
  {
    variants: {
      variant: {
        default:
          "bg-[color-mix(in_oklab,var(--hui-accent-9)_11%,transparent)] text-[color-mix(in_oklab,var(--hui-color-foreground-accent-primary-hover)_88%,var(--hui-accent-12))]",
        destructive:
          "bg-[color-mix(in_oklab,var(--hui-danger-9)_11%,transparent)] text-[var(--hui-color-foreground-danger-primary)]",
        outline:
          "border border-[var(--hui-color-border-action,var(--hui-color-border-base-secondary))] bg-transparent text-[var(--hui-color-foreground-base-primary)]",
        secondary:
          "bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] text-[var(--hui-color-foreground-base-primary)]",
        info: "bg-[color-mix(in_oklab,var(--hui-accent-9)_11%,transparent)] text-[color-mix(in_oklab,var(--hui-color-foreground-accent-primary-hover)_88%,var(--hui-accent-12))]",
        success:
          "bg-[color-mix(in_oklab,var(--hui-success-9)_11%,transparent)] text-[var(--hui-color-foreground-success-primary-hover)]",
        warning:
          "bg-[color-mix(in_oklab,var(--hui-attention-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-attention-11)_70%,var(--hui-attention-12))]",
        error:
          "bg-[color-mix(in_oklab,var(--hui-danger-9)_11%,transparent)] text-[var(--hui-color-foreground-danger-primary)]",
        // Category colors, for tags and labels. They carry no meaning of their
        // own, unlike the status variants above.
        purple: "bg-[color-mix(in_oklab,var(--hui-color-viz-purple-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-purple-11)_82%,var(--hui-color-foreground-base-primary))]",
        iris: "bg-[color-mix(in_oklab,var(--hui-color-viz-iris-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-iris-11)_82%,var(--hui-color-foreground-base-primary))]",
        sky: "bg-[color-mix(in_oklab,var(--hui-color-viz-sky-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-sky-11)_82%,var(--hui-color-foreground-base-primary))]",
        cyan: "bg-[color-mix(in_oklab,var(--hui-color-viz-cyan-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-cyan-11)_82%,var(--hui-color-foreground-base-primary))]",
        grass: "bg-[color-mix(in_oklab,var(--hui-color-viz-grass-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-grass-11)_82%,var(--hui-color-foreground-base-primary))]",
        lime: "bg-[color-mix(in_oklab,var(--hui-color-viz-lime-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-lime-11)_82%,var(--hui-color-foreground-base-primary))]",
        gold: "bg-[color-mix(in_oklab,var(--hui-color-viz-gold-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-gold-11)_82%,var(--hui-color-foreground-base-primary))]",
        pink: "bg-[color-mix(in_oklab,var(--hui-color-viz-pink-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-pink-11)_82%,var(--hui-color-foreground-base-primary))]",
        crimson: "bg-[color-mix(in_oklab,var(--hui-color-viz-crimson-9)_11%,transparent)] text-[color-mix(in_oklch,var(--hui-color-viz-crimson-11)_82%,var(--hui-color-foreground-base-primary))]",
      },
      dot: {
        true: "before:size-[0.5em] before:shrink-0 before:rounded-full before:bg-current forced-colors:before:bg-[CanvasText]",
      },
      size: {
        default:
          "h-[22px] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [&_svg:not([class*='size-'])]:size-[var(--hui-space-4)]",
        sm: "h-[19px] rounded-[max(0px,calc(var(--hui-radius-1)-1px))] gap-1 px-1.5 [font-size:var(--hui-font-size-mini)] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-micro)] [&_svg:not([class*='size-'])]:size-[10px]",
        lg: "h-[var(--hui-space-8)] rounded-[var(--hui-radius-control-sm,7px)] px-2.5 [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-[14px]",
      },
      appearance: {
        soft: "inset-ring-1 inset-ring-[color-mix(in_oklab,currentColor_9%,transparent)]",
        outline: "border border-[color-mix(in_oklch,currentColor_28%,transparent)] bg-transparent",
        plain: "border-0 bg-transparent px-0",
      },
    },
    compoundVariants: [
      {
        appearance: "soft",
        variant: "outline",
        className: "inset-ring-0",
      },
    ],
    defaultVariants: {
      appearance: "soft",
      variant: "default",
      size: "default",
    },
  }
)

interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"]
  appearance?: VariantProps<typeof badgeVariants>["appearance"]
  dot?: boolean
  size?: VariantProps<typeof badgeVariants>["size"]
}

function Badge({ className, variant, appearance, dot, size, render, ...props }: BadgeProps) {
  const defaultProps = {
    "data-slot": "badge",
    className: cn(badgeVariants({ variant, appearance, dot, size, className })),
  }

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  })
}

/** A remove button for the end of a Badge. Name what it removes. */
function BadgeClose({
  className,
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={children == null ? "Remove" : undefined}
      data-slot="badge-close"
      className={cn(
        "relative -me-[3px] inline-grid size-4 shrink-0 cursor-pointer touch-manipulation place-items-center rounded-[calc(var(--hui-radius-1)-1px)] border-0 bg-transparent p-0 text-current opacity-80 outline-none motion-safe:[transition:var(--hui-transition-interactive)] after:absolute after:-inset-1 after:content-[''] not-disabled:hover:bg-[color-mix(in_oklab,currentColor_12%,transparent)] not-disabled:hover:opacity-100 not-disabled:active:bg-[color-mix(in_oklab,currentColor_18%,transparent)] focus-visible:opacity-100 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:after:-inset-y-2 pointer-coarse:after:-start-2 [&_svg]:size-3!",
        className
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </button>
  )
}

export { Badge, BadgeClose, badgeVariants }
