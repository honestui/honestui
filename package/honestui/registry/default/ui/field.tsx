"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

import { cn } from "@/lib/utils"

// Set while the Field's own `invalid` prop is on, so FieldError can show.
const FieldInvalidContext = React.createContext(false)

type FieldOrientation = "vertical" | "horizontal" | "responsive"

// Beside its control, the label and description share the first column and
// everything else takes the second. Small controls sit at the end of the row.
const HORIZONTAL_FIELD =
  "grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] items-start gap-x-6 gap-y-1 [&>*]:col-start-2 [&>:is([data-slot=field-label],[data-slot=field-description])]:col-start-1 [&>:not([data-slot=field-label],[data-slot=field-description],[data-slot=field-error],[data-slot=field-helper-slot])]:row-start-1 [&:has(>[data-slot=field-description])>:not([data-slot=field-label],[data-slot=field-description],[data-slot=field-error],[data-slot=field-helper-slot])]:row-end-3 [&>[data-slot=field-label]]:min-h-[var(--hui-density-control-height,36px)] [&:has(>[data-slot=field-description])>[data-slot=field-label]]:min-h-0 has-[>:is([data-slot=switch],[data-slot=checkbox])]:grid-cols-[minmax(0,1fr)_auto] [&>:is([data-slot=switch],[data-slot=checkbox])]:self-center"

// The same classes behind a container query. Written out, because Tailwind only
// finds class names that appear whole in the source.
const RESPONSIVE_FIELD =
  "@lg/field-group:grid @lg/field-group:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @lg/field-group:items-start @lg/field-group:gap-x-6 @lg/field-group:gap-y-1 @lg/field-group:[&>*]:col-start-2 @lg/field-group:[&>:is([data-slot=field-label],[data-slot=field-description])]:col-start-1 @lg/field-group:[&>:not([data-slot=field-label],[data-slot=field-description],[data-slot=field-error],[data-slot=field-helper-slot])]:row-start-1 @lg/field-group:[&:has(>[data-slot=field-description])>:not([data-slot=field-label],[data-slot=field-description],[data-slot=field-error],[data-slot=field-helper-slot])]:row-end-3 @lg/field-group:[&>[data-slot=field-label]]:min-h-[var(--hui-density-control-height,36px)] @lg/field-group:[&:has(>[data-slot=field-description])>[data-slot=field-label]]:min-h-0 @lg/field-group:has-[>:is([data-slot=switch],[data-slot=checkbox])]:grid-cols-[minmax(0,1fr)_auto] @lg/field-group:[&>:is([data-slot=switch],[data-slot=checkbox])]:self-center"

function Field({
  className,
  actionsRef,
  onInvalidCapture,
  orientation = "vertical",
  ...props
}: FieldPrimitive.Root.Props & {
  /**
   * `horizontal` puts the label beside the control, as in settings.
   * `responsive` does so once the parent `FieldGroup` is wide enough.
   */
  orientation?: FieldOrientation
}) {
  const ownActionsRef = React.useRef<FieldPrimitive.Root.Actions | null>(null)
  const actions = actionsRef ?? ownActionsRef

  return (
    <FieldInvalidContext.Provider value={!!props.invalid && !props.disabled}>
      <FieldPrimitive.Root
        data-slot="field"
        data-orientation={orientation}
        actionsRef={actions}
        // The browser fires `invalid` on the control when it stops a submit.
        // Checking the field then shows FieldError in a plain form too.
        onInvalidCapture={(event) => {
          onInvalidCapture?.(event)
          actions.current?.validate()
        }}
        className={cn(
          "flex w-full min-w-0 max-w-full flex-col gap-[var(--hui-field-gap,6px)]",
          orientation === "horizontal" && HORIZONTAL_FIELD,
          orientation === "responsive" && RESPONSIVE_FIELD,
          className
        )}
        {...props}
      />
    </FieldInvalidContext.Provider>
  )
}

/** Pairs one Radio or Checkbox with its own FieldLabel inside a Field. */
function FieldItem({ className, ...props }: FieldPrimitive.Item.Props) {
  return (
    <FieldPrimitive.Item
      data-slot="field-item"
      className={cn("flex flex-col gap-[var(--hui-space-2)]", className)}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  required,
  ...props
}: FieldPrimitive.Label.Props & {
  /**
   * Adds a red asterisk. It is only a visual mark, so set `required` on the
   * control too.
   */
  required?: boolean
}) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      data-required={required || undefined}
      className={cn(
        "inline-flex items-center gap-[var(--hui-space-3)] [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-regular)] data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-required:after:-ms-[calc(var(--hui-space-3)-3px)] data-required:after:text-[var(--hui-color-foreground-danger-primary)] data-required:after:[content:'*'_/_'']",
        className
      )}
      {...props}
    />
  )
}

function FieldControl({
  className,
  size = "default",
  ...props
}: Omit<FieldPrimitive.Control.Props, "size"> & {
  size?: "sm" | "default" | "lg" | number
}) {
  if (props.render) {
    return (
      <FieldPrimitive.Control
        data-slot="field-control"
        className={className}
        {...props}
      />
    )
  }

  return (
    <span
      data-slot="field-control"
      className={cn(
        "flex w-full flex-col",
        className
      )}
    >
      <FieldPrimitive.Control
        data-hui=""
        data-slot="field-control"
        className={cn(
          "box-border h-[var(--hui-density-control-height,36px)] w-full min-w-0 rounded-[var(--hui-radius-control,var(--hui-radius-2))] border border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] px-[var(--hui-field-padding-inline,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] outline-none [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] motion-safe:[transition:var(--hui-transition-interactive)] not-focus:not-data-disabled:not-data-invalid:not-aria-invalid:not-read-only:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] placeholder:text-[var(--hui-color-foreground-base-tertiary)] focus:border-[var(--hui-color-border-accent-emphasis)] focus:outline-2 focus:outline-solid focus:outline-transparent focus:shadow-[var(--hui-focus-ring-field)] focus:outline-offset-[var(--hui-focus-ring-offset-inset-border)] data-disabled:cursor-not-allowed data-disabled:placeholder:text-[var(--hui-color-foreground-base-disabled)] data-disabled:border-[var(--hui-color-border-base-primary)] read-only:bg-[var(--hui-color-background-base-secondary)] data-disabled:bg-[var(--hui-color-background-base-secondary)] data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:focus:border-[var(--hui-color-border-danger-emphasis-hover)] data-invalid:focus:shadow-[var(--hui-focus-ring-field-danger)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:focus:border-[var(--hui-color-border-danger-emphasis-hover)] aria-invalid:focus:shadow-[var(--hui-focus-ring-field-danger)]",
          size === "sm" && "h-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[var(--hui-radius-control-sm,var(--hui-radius-1))] [--hui-field-padding-inline:var(--hui-field-padding-inline-sm,9px)] [--hui-font-size-control:var(--hui-font-size-control-sm,13px)]",
          size === "lg" && "h-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-control-lg,var(--hui-radius-3))] [--hui-field-padding-inline:var(--hui-field-padding-inline-lg,13px)] [--hui-font-size-control:var(--hui-font-size-control-lg,15px)]",
          props.type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          // Center the filename with line height. Explicit margins center the
          // native button without relying on a font-dependent baseline.
          props.type === "file" &&
            "cursor-pointer ps-[3px] text-[var(--hui-color-foreground-base-secondary)] [line-height:calc(var(--hui-density-control-height,36px)-2px)] file:me-2 file:h-[calc(100%-6px)] file:cursor-pointer disabled:file:cursor-not-allowed disabled:file:text-[var(--hui-color-foreground-base-disabled)] file:rounded-[var(--hui-radius-1)] file:border-0 file:bg-[var(--hui-color-background-track)] file:px-2.5 file:my-[3px] file:align-top file:leading-none file:[font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] file:[font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] file:text-[var(--hui-color-foreground-base-primary)]",
          props.type === "file" &&
            size === "sm" &&
            "[line-height:calc(var(--hui-control-height-sm,var(--hui-space-8))-2px)]",
          props.type === "file" &&
            size === "lg" &&
            "[line-height:calc(var(--hui-control-height-lg,44px)-2px)]"
        )}
        {...props}
      />
    </span>
  )
}

function FieldDescription({
  className,
  ...props
}: FieldPrimitive.Description.Props) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      className={cn(
        "[overflow-wrap:anywhere] text-pretty m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:18px]",
        className
      )}
      {...props}
    />
  )
}

function FieldError({ className, match, ...props }: FieldPrimitive.Error.Props) {
  const invalid = React.useContext(FieldInvalidContext)

  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      match={match ?? (invalid && props.children != null ? true : undefined)}
      className={cn(
        "[overflow-wrap:anywhere] text-pretty m-0 text-[var(--hui-color-foreground-danger-primary)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:18px] starting:opacity-0",
        className
      )}
      {...props}
    />
  )
}

function FieldHelperSlot({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-helper-slot"
      className={cn(
        "grid [&>*]:[grid-area:1/1] [&:has(>[data-slot=field-error]:not([hidden]))>[data-slot=field-description]]:invisible [&:has(>[data-slot=field-error]:not([hidden]))>[data-slot=field-description]]:opacity-0 motion-safe:[&>*]:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),visibility_var(--hui-duration-fast)_var(--hui-ease-out)]",
        className
      )}
      {...props}
    />
  )
}

const FieldValidity = FieldPrimitive.Validity

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("@container/field-group flex flex-col gap-4", className)}
      {...props}
    />
  )
}

function FieldSeparator({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-separator"
      className={cn("relative flex items-center gap-2 py-2", className)}
      {...props}
    >
      <div className="h-[0.5px] flex-1 bg-[var(--hui-color-border-base-primary)]" />
      {children && (
        <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">{children}</span>
      )}
      <div className="h-[0.5px] flex-1 bg-[var(--hui-color-border-base-primary)]" />
    </div>
  )
}

export {
  Field,
  FieldItem,
  FieldLabel,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldHelperSlot,
  FieldValidity,
  FieldGroup,
  FieldSeparator,
  type FieldOrientation,
}
