import * as React from "react"

import { cn } from "../../lib/utils.js"

function Textarea({
  className,
  size = "large",
  variant = "default",
  ...props
}: React.ComponentProps<"textarea"> & {
  size?: "sm" | "small" | "default" | "lg" | "large" | number
  variant?: "default" | "borderless"
}) {
  return (
    <textarea
      data-hui=""
      data-variant={variant}
      data-slot="textarea"
      className={cn(
        "m-0 box-border h-auto w-full min-w-0 resize-y appearance-none overflow-auto rounded-[var(--hui-radius-control,var(--hui-radius-2))] border border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] outline-none [&:hover:read-write:not(:focus,[aria-invalid=true],[data-invalid])]:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] [line-height:var(--hui-line-height-regular)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] placeholder:[font-weight:var(--hui-font-weight-regular)] placeholder:[line-height:var(--hui-line-height-regular)] read-only:bg-[var(--hui-color-background-base-secondary)] disabled:cursor-not-allowed disabled:placeholder:text-[var(--hui-color-foreground-base-disabled)] disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-[var(--hui-color-background-base-secondary)] disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-primary)] data-disabled:bg-[var(--hui-color-background-base-secondary)] data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] [&:focus:not(:disabled)]:border-[var(--hui-color-border-accent-emphasis)] [&:focus:not(:disabled)]:outline-2 [&:focus:not(:disabled)]:outline-solid [&:focus:not(:disabled)]:outline-transparent [&:focus:not(:disabled)]:shadow-[var(--hui-focus-ring-field)] [&:focus:not(:disabled)]:outline-offset-[var(--hui-focus-ring-offset-inset-border)] [&:focus:not(:disabled):is([data-invalid],[aria-invalid=true])]:border-[var(--hui-color-border-danger-emphasis-hover)] [&:focus:not(:disabled):is([data-invalid],[aria-invalid=true])]:shadow-[var(--hui-focus-ring-field-danger)] motion-safe:[transition:var(--hui-transition-interactive)]",
        (size === "large" || size === "lg" || size === "default" || typeof size === "number") &&
          "p-[var(--hui-space-3)] px-[var(--hui-field-padding-inline,var(--hui-space-3))]",
        (size === "small" || size === "sm") &&
          "rounded-[var(--hui-radius-control-sm,var(--hui-radius-1))] [--hui-field-padding-inline:var(--hui-field-padding-inline-sm,9px)] [--hui-font-size-control:var(--hui-font-size-control-sm,13px)] px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[var(--hui-space-2)]",
        variant === "borderless" &&
          "border-transparent bg-transparent [&:hover:read-write:not(:focus)]:bg-[var(--hui-color-background-base-primary-hover)] [&:focus:not(:disabled)]:border-transparent! [&:focus:not(:disabled)]:outline-none! [&:focus-visible:not(:disabled)]:shadow-[var(--hui-focus-ring-shadow)]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
