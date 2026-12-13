import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--hui-radius-1)] border-0 px-[7px] py-[var(--hui-space-1)] [font-style:normal] [font-weight:var(--hui-font-weight-medium)] tabular-nums outline-none forced-colors:border forced-colors:border-[CanvasText] focus-visible:outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [a&,button&]:cursor-pointer [a&,button&]:hover:underline [a&,button&]:underline-offset-2 [a&,button&]:pointer-coarse:after:absolute [a&,button&]:pointer-coarse:after:size-full [a&,button&]:pointer-coarse:after:min-h-11 [a&,button&]:pointer-coarse:after:min-w-11",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]",
        destructive:
          "bg-[var(--hui-danger-3)] text-[var(--hui-color-foreground-danger-primary)]",
        outline:
          "border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-transparent text-[var(--hui-color-foreground-base-primary)]",
        secondary:
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
        info: "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]",
        success:
          "bg-[var(--hui-color-background-success-primary)] text-[var(--hui-color-foreground-success-primary-hover)]",
        warning:
          "bg-[var(--hui-color-background-attention-primary)] text-[color-mix(in_oklch,var(--hui-attention-11)_70%,var(--hui-attention-12))]",
        error:
          "bg-[var(--hui-danger-3)] text-[var(--hui-color-foreground-danger-primary)]",
      },
      appearance: {
        soft: "",
        outline: "border border-[color-mix(in_oklch,currentColor_28%,transparent)] bg-transparent",
        plain: "border-0 bg-transparent px-0",
      },
      dot: {
        true: "before:size-[0.5em] before:shadow-[0_0_0_2px_color-mix(in_oklch,currentColor_10%,transparent)] before:shrink-0 before:rounded-full before:bg-current forced-colors:before:bg-[CanvasText]",
      },
      size: {
        default:
          "h-[22px] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [&_svg:not([class*='size-'])]:size-[var(--hui-space-4)]",
        sm: "h-[19px] gap-1 px-1.5 [font-size:var(--hui-font-size-mini)] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-micro)] [&_svg:not([class*='size-'])]:size-[10px]",
        lg: "h-[var(--hui-space-8)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-[14px]",
      },
    },
    compoundVariants: [
      {
        variant: ["default", "info", "secondary", "success", "warning", "error", "destructive"],
        appearance: "soft",
        className: "shadow-[inset_0_0_0_1px_color-mix(in_oklch,currentColor_13%,transparent)]",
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

export { Badge, badgeVariants }
