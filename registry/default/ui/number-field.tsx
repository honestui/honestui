"use client"

import * as React from "react"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import {
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Label } from "@/registry/default/ui/label"

const NumberFieldContext = React.createContext<{
  fieldId: string
} | null>(null)

function NumberField({
  id,
  className,
  size = "default",
  ...props
}: NumberFieldPrimitive.Root.Props & {
  size?: "sm" | "default" | "lg"
}) {
  const generatedId = React.useId()
  const fieldId = id ?? generatedId

  return (
    <NumberFieldContext.Provider value={{ fieldId }}>
      <NumberFieldPrimitive.Root
        id={fieldId}
        className={cn(
          "group/number-field flex min-w-0 flex-col items-start gap-[var(--hui-field-gap,6px)]",
          size === "sm" && "[--hui-radius-control:var(--hui-radius-control-sm,7px)] [--hui-font-size-control:var(--hui-font-size-control-sm,13px)]",
          size === "lg" && "[--hui-radius-control:var(--hui-radius-control-lg,11px)] [--hui-font-size-control:var(--hui-font-size-control-lg,15px)]",
          className
        )}
        data-slot="number-field"
        data-size={size}
        {...props}
      />
    </NumberFieldContext.Provider>
  )
}

function NumberFieldGroup({
  className,
  ...props
}: NumberFieldPrimitive.Group.Props) {
  return (
    <NumberFieldPrimitive.Group
      className={cn(
        "group/number-field-group relative inline-flex max-w-full items-stretch rounded-[var(--hui-radius-control,var(--hui-radius-2))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] motion-safe:[transition:var(--hui-transition-interactive)] after:pointer-events-none after:absolute after:inset-0 after:z-2 after:rounded-[inherit] after:border after:border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] after:content-[''] motion-safe:after:[transition:border-color_var(--hui-duration-normal)_var(--hui-ease-out)] not-has-[input:is(:focus,:read-only,:disabled,[data-invalid],[aria-invalid=true])]:hover:after:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] has-[input:read-only]:bg-[var(--hui-color-background-base-secondary)] has-[input:disabled]:bg-[var(--hui-color-background-base-secondary)] has-[input:disabled]:after:border-[var(--hui-color-border-base-primary)] has-[input:focus]:outline-2 has-[input:focus]:outline-solid has-[input:focus]:outline-transparent has-[input:focus]:shadow-[var(--hui-focus-ring-field)] has-[input:focus]:after:border-2 has-[input:focus]:after:border-[var(--hui-color-border-accent-emphasis)] has-[input:is([data-invalid],[aria-invalid=true])]:after:border-[var(--hui-color-border-danger-emphasis)] has-[input:is([data-invalid],[aria-invalid=true]):focus]:shadow-[var(--hui-focus-ring-field-danger)] has-[input:is([data-invalid],[aria-invalid=true]):focus]:after:border-[var(--hui-color-border-danger-emphasis-hover)]",
        className
      )}
      data-hui=""
      data-slot="number-field-group"
      {...props}
    />
  )
}

// Paint the smaller key inside the full-size hit target. The value and
// both buttons always share a single focus and validation edge.
const stepButton = cn(
  "relative flex w-[var(--hui-density-control-height,36px)] h-[var(--hui-density-control-height,36px)] group-data-[size=sm]/number-field:size-[var(--hui-control-height-sm,var(--hui-space-8))] group-data-[size=lg]/number-field:size-[var(--hui-control-height-lg,44px)] shrink-0 cursor-pointer touch-manipulation items-center justify-center",
  "isolate rounded-[var(--hui-radius-control,var(--hui-radius-2))] before:pointer-events-none before:absolute before:inset-[4px] before:-z-1 before:rounded-[max(0px,calc(var(--hui-radius-control,9px)-4px))] before:bg-[var(--hui-color-background-track)] motion-safe:before:[transition:var(--hui-transition-interactive)]",
  "bg-transparent p-0 text-[var(--hui-color-foreground-base-primary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] not-disabled:not-data-readonly:hover:before:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:not-data-readonly:active:before:bg-[var(--hui-neutral-6)] disabled:before:bg-transparent data-readonly:before:bg-transparent data-readonly:cursor-default data-readonly:text-[var(--hui-color-foreground-base-tertiary)] focus-visible:z-3 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] disabled:cursor-default disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
)

function NumberFieldDecrement({
  className,
  ...props
}: NumberFieldPrimitive.Decrement.Props) {
  return (
    <NumberFieldPrimitive.Decrement
      className={cn(stepButton, className)}
      data-slot="number-field-decrement"
      {...props}
    >
      <MinusIcon />
    </NumberFieldPrimitive.Decrement>
  )
}

function NumberFieldIncrement({
  className,
  ...props
}: NumberFieldPrimitive.Increment.Props) {
  return (
    <NumberFieldPrimitive.Increment
      className={cn(stepButton, className)}
      data-slot="number-field-increment"
      {...props}
    >
      <PlusIcon />
    </NumberFieldPrimitive.Increment>
  )
}

/** Stacked up and down buttons at the end of the field, like a native number input. */
function NumberFieldSteppers({
  className,
  incrementLabel = "Increase",
  decrementLabel = "Decrease",
  ...props
}: React.ComponentProps<"div"> & {
  incrementLabel?: string
  decrementLabel?: string
}) {
  const stepperClassName =
    "relative flex min-h-0 flex-1 cursor-pointer touch-manipulation items-center justify-center bg-transparent p-0 text-[var(--hui-color-foreground-base-secondary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] not-disabled:not-data-readonly:hover:bg-[var(--hui-color-background-overlay-hover,var(--hui-color-background-base-primary-hover))] not-disabled:not-data-readonly:hover:text-[var(--hui-color-foreground-base-primary)] data-readonly:cursor-default data-readonly:text-[var(--hui-color-foreground-base-tertiary)] not-disabled:not-data-readonly:active:bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] focus-visible:z-3 focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] pointer-coarse:min-h-6 [&>svg]:pointer-events-none [&>svg]:size-3.5 pointer-coarse:[&>svg]:size-4"

  return (
    <div
      data-slot="number-field-steppers"
      className={cn(
        "flex w-7 shrink-0 flex-col divide-y divide-[var(--hui-color-border-overlay,var(--hui-color-border-base-primary))] overflow-hidden rounded-e-[var(--hui-radius-control,var(--hui-radius-2))] border-s border-[var(--hui-color-border-overlay,var(--hui-color-border-base-primary))] pointer-coarse:w-11",
        className
      )}
      {...props}
    >
      <NumberFieldPrimitive.Increment
        aria-label={incrementLabel}
        data-slot="number-field-step-up"
        className={stepperClassName}
      >
        <ChevronUpIcon />
      </NumberFieldPrimitive.Increment>
      <NumberFieldPrimitive.Decrement
        aria-label={decrementLabel}
        data-slot="number-field-step-down"
        className={stepperClassName}
      >
        <ChevronDownIcon />
      </NumberFieldPrimitive.Decrement>
    </div>
  )
}

function NumberFieldInput({
  className,
  ...props
}: NumberFieldPrimitive.Input.Props) {
  return (
    <NumberFieldPrimitive.Input
      className={cn(
        "h-[var(--hui-density-control-height,36px)] group-data-[size=sm]/number-field:h-[var(--hui-control-height-sm,var(--hui-space-8))] group-data-[size=lg]/number-field:h-[var(--hui-control-height-lg,44px)] w-[11.25rem] min-w-0 flex-[1_0_0] bg-transparent px-[var(--hui-space-3)] text-center group-has-data-[slot=number-field-steppers]/number-field-group:text-start pointer-coarse:group-has-data-[slot=number-field-steppers]/number-field-group:min-h-12 text-[var(--hui-color-foreground-base-primary)] tabular-nums outline-none [font-family:var(--hui-font-body)] [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]",
        className
      )}
      data-slot="number-field-input"
      {...props}
    />
  )
}

function NumberFieldScrubArea({
  className,
  label,
  ...props
}: NumberFieldPrimitive.ScrubArea.Props & {
  label: string
}) {
  const context = React.useContext(NumberFieldContext)

  if (!context) {
    throw new Error(
      "NumberFieldScrubArea must be used within a NumberField component for accessibility."
    )
  }

  return (
    <NumberFieldPrimitive.ScrubArea
      className={cn("flex cursor-ew-resize", className)}
      data-slot="number-field-scrub-area"
      {...props}
    >
      <Label htmlFor={context.fieldId} className="cursor-ew-resize">
        {label}
      </Label>
      <NumberFieldPrimitive.ScrubAreaCursor className="drop-shadow-[0_1px_1px_var(--hui-color-overlay-black-a7)] filter">
        <CursorGrowIcon />
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  )
}

function CursorGrowIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      width="26"
      height="14"
      viewBox="0 0 24 14"
      fill="black"
      stroke="white"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M19.5 5.5L6.49737 5.51844V2L1 6.9999L6.5 12L6.49737 8.5L19.5 8.5V12L25 6.9999L19.5 2V5.5Z" />
    </svg>
  )
}

export {
  NumberField,
  NumberFieldScrubArea,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldSteppers,
  NumberFieldGroup,
  NumberFieldInput,
}
