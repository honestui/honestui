"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils.js"

const checkboxVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer touch-manipulation appearance-none items-center justify-center after:absolute after:-inset-1 after:content-[''] rounded-[min(var(--hui-radius-1),5px)] shadow-[var(--hui-shadow-feather)] border border-[var(--hui-color-border-choice,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] outline-none",
    "motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),border-color_var(--hui-duration-fast)_var(--hui-ease-out),box-shadow_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-press)_var(--hui-ease-out)] not-data-disabled:not-data-checked:not-data-indeterminate:not-data-invalid:not-aria-invalid:not-data-readonly:hover:border-[var(--hui-neutral-11)] not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:hover:bg-[var(--hui-color-background-base-primary-hover)] motion-safe:not-data-disabled:not-data-readonly:active:scale-[var(--hui-scale-pressed-strong)]",
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    "data-checked:border-transparent data-checked:bg-[var(--hui-color-background-accent-emphasis)] data-checked:shadow-[var(--hui-shadow-choice,var(--hui-shadow-key))] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)]",
    "data-indeterminate:border-transparent data-indeterminate:bg-[var(--hui-color-background-accent-emphasis)] data-indeterminate:shadow-[var(--hui-shadow-choice,var(--hui-shadow-key))] not-data-disabled:not-data-readonly:data-indeterminate:hover:bg-[var(--hui-color-background-accent-emphasis-hover)]",
    "data-readonly:cursor-default data-readonly:bg-[var(--hui-color-background-base-secondary)] data-readonly:data-checked:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-checked:shadow-none data-readonly:data-indeterminate:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-indeterminate:shadow-none",
    "data-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:not-data-checked:not-data-indeterminate:bg-[var(--hui-color-background-field-invalid,var(--hui-color-background-base-primary))] data-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
    "aria-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:not-data-checked:not-data-indeterminate:bg-[var(--hui-color-background-field-invalid,var(--hui-color-background-base-primary))] aria-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
    "data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-secondary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:shadow-none data-disabled:data-checked:border-[var(--hui-color-border-base-secondary)] data-disabled:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:data-indeterminate:border-[var(--hui-color-border-base-secondary)] data-disabled:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)]",
  ],
  {
    variants: {
      size: {
        large:
          "size-[var(--hui-space-5)] min-h-[var(--hui-space-5)] min-w-[var(--hui-space-5)]",
        small:
          "size-3.5 min-h-3.5 min-w-3.5 after:-inset-[5px] rounded-[min(var(--hui-radius-1),4px)]",
      },
    },
    defaultVariants: {
      size: "large",
    },
  }
)

type CheckboxProps = CheckboxPrimitive.Root.Props &
  VariantProps<typeof checkboxVariants>

function Checkbox({ className, size, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(checkboxVariants({ size }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex size-full items-center justify-center text-[var(--hui-color-foreground-accent-emphasis)] data-readonly:text-[var(--hui-color-foreground-base-primary)] data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:scale-80 data-ending-style:opacity-0 data-starting-style:opacity-0 data-unchecked:opacity-0 [&_svg]:size-full"
        render={(props, state) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 12h12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M5 12.35 9.7 17.05 19 7.5"
                  pathLength={1}
                  // The tick draws itself on, then stays put.
                  className="[stroke-dasharray:1] motion-safe:[transition:stroke-dashoffset_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:in-data-starting-style:[stroke-dashoffset:1]"
                />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

const checkboxGroupVariants = cva(
  "flex flex-col gap-[var(--hui-space-3)]",
  {
    variants: {
      orientation: {
        vertical: "flex-col",
        horizontal: "flex-row flex-wrap",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

type CheckboxGroupProps = Omit<CheckboxGroupPrimitive.Props, "orientation"> &
  VariantProps<typeof checkboxGroupVariants>

function CheckboxGroup({
  className,
  orientation,
  ...props
}: CheckboxGroupProps) {
  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      className={cn(checkboxGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

export { Checkbox, CheckboxGroup, checkboxVariants, checkboxGroupVariants }
