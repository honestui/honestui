"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

const radioVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer touch-manipulation after:absolute after:-inset-1 after:content-[''] items-center justify-center rounded-[var(--hui-radius-full)] shadow-[var(--hui-shadow-feather)] border border-[var(--hui-color-border-choice,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] outline-none",
    "motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),border-color_var(--hui-duration-fast)_var(--hui-ease-out),box-shadow_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-press)_var(--hui-ease-out)] not-data-disabled:not-data-checked:not-data-invalid:not-aria-invalid:not-data-readonly:hover:border-[var(--hui-neutral-11)] not-data-disabled:not-data-readonly:not-data-checked:hover:bg-[var(--hui-color-background-base-primary-hover)] motion-safe:not-data-disabled:not-data-readonly:active:scale-[var(--hui-scale-pressed-strong)]",
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    "data-checked:border-transparent data-checked:bg-[var(--hui-color-background-accent-emphasis)] data-checked:shadow-[var(--hui-shadow-choice,var(--hui-shadow-key))] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)]",
    "data-readonly:cursor-default data-readonly:bg-[var(--hui-color-background-base-secondary)] data-readonly:data-checked:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-checked:shadow-none",
    "data-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:not-data-checked:bg-[var(--hui-color-background-field-invalid,var(--hui-color-background-base-primary))] data-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
    "aria-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:not-data-checked:bg-[var(--hui-color-background-field-invalid,var(--hui-color-background-base-primary))] aria-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
    "data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-secondary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:shadow-none data-disabled:data-checked:bg-[var(--hui-color-background-neutral-secondary)]",
  ],
  {
    variants: {
      size: {
        large: "size-[var(--hui-space-5)] [--radio-dot:7px]",
        small: "size-3.5 after:-inset-[5px] [--radio-dot:6px]",
      },
    },
    defaultVariants: {
      size: "large",
    },
  }
)

const radioGroupVariants = cva("flex gap-[var(--hui-space-4)]", {
  variants: {
    orientation: {
      vertical: "flex-col",
      horizontal: "flex-row flex-wrap gap-x-[var(--hui-space-6)]",
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

function RadioGroup({
  className,
  orientation,
  ...props
}: RadioGroupPrimitive.Props & VariantProps<typeof radioGroupVariants>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      aria-orientation={orientation ?? "vertical"}
      className={cn(radioGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function Radio({
  className,
  size,
  ...props
}: RadioPrimitive.Root.Props & VariantProps<typeof radioVariants>) {
  return (
    <RadioPrimitive.Root
      data-slot="radio"
      className={cn(
        radioVariants({ size }),
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-indicator"
        className="flex size-full items-center justify-center before:size-(--radio-dot) before:rounded-[var(--hui-radius-full)] before:bg-[var(--hui-color-foreground-accent-emphasis)] data-readonly:before:bg-[var(--hui-color-foreground-base-primary)] data-disabled:before:bg-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-unchecked:hidden motion-safe:before:[transition:scale_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:data-starting-style:before:scale-0"
      />
    </RadioPrimitive.Root>
  )
}

export {
  RadioGroup,
  Radio,
  Radio as RadioGroupItem,
  radioVariants,
  radioGroupVariants,
}
