"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cva, type VariantProps } from "class-variance-authority"

import { X as XIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"

// A light wash and a hairline of the same hue, with no shadow: an alert is part
// of the page it sits in. The icon and the title carry the emphasis.
const alertVariants = cva(
  "@container/alert relative grid w-full items-start gap-x-3 gap-y-0.5 rounded-[var(--hui-radius-3)] border px-4 py-3.5 [letter-spacing:var(--hui-letter-spacing-control)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-primary)] has-data-[slot=alert-action]:grid-cols-[minmax(0,1fr)_auto] has-[>svg]:grid-cols-[calc(var(--spacing)*4)_minmax(0,1fr)] has-[>svg]:gap-x-3 has-[>svg]:has-data-[slot=alert-action]:grid-cols-[calc(var(--spacing)*4)_minmax(0,1fr)_auto] [&>svg]:h-[1lh] [&>svg]:w-4 has-data-[slot=alert-close]:pe-12",
  {
    variants: {
      variant: {
        default:
          "border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel)] [&>svg]:text-[var(--hui-color-foreground-base-secondary)]",
        info: "border-[color-mix(in_oklab,var(--hui-accent-9)_22%,transparent)] bg-[color-mix(in_oklab,var(--hui-accent-9)_6%,var(--hui-color-background-panel))] [&>svg]:text-[var(--hui-color-foreground-accent-primary)]",
        success:
          "border-[color-mix(in_oklab,var(--hui-success-9)_22%,transparent)] bg-[color-mix(in_oklab,var(--hui-success-9)_6%,var(--hui-color-background-panel))] [&>svg]:text-[var(--hui-color-foreground-success-primary-hover)]",
        warning:
          "border-[color-mix(in_oklab,var(--hui-attention-9)_22%,transparent)] bg-[color-mix(in_oklab,var(--hui-attention-9)_6%,var(--hui-color-background-panel))] [&>svg]:text-[var(--hui-color-foreground-attention-primary-hover)]",
        error:
          "border-[color-mix(in_oklab,var(--hui-danger-9)_22%,transparent)] bg-[color-mix(in_oklab,var(--hui-danger-9)_6%,var(--hui-color-background-panel))] [&>svg]:text-[var(--hui-color-foreground-danger-primary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const AlertContext = React.createContext<(() => void) | null>(null)

function Alert({
  className,
  variant,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Whether the alert is shown. Only needed to control an alert with an `AlertClose`. */
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
  }) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? uncontrolledOpen
  const close = React.useCallback(() => {
    if (controlledOpen === undefined) setUncontrolledOpen(false)
    onOpenChange?.(false)
  }, [controlledOpen, onOpenChange])

  if (!open) return null

  return (
    <AlertContext.Provider value={close}>
      <div
        data-slot="alert"
        role="alert"
        className={cn(alertVariants({ variant }), className)}
        {...props}
      />
    </AlertContext.Provider>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("[overflow-wrap:anywhere] text-balance [font-weight:var(--hui-font-weight-semibold)] [svg~&]:col-start-2", className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "[overflow-wrap:anywhere] text-pretty flex flex-col gap-2.5 [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [line-height:1.5] text-[var(--hui-color-foreground-base-secondary)] [svg~&]:col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        "col-span-full mt-2 flex flex-wrap gap-1 [svg~&]:col-start-2 @sm/alert:col-start-2 @sm/alert:col-end-3 @sm/alert:row-start-1 @sm/alert:row-end-3 @sm/alert:mt-0 @sm/alert:self-center @sm/alert:[svg~&]:col-start-3 @sm/alert:[svg~&]:col-end-4",
        className
      )}
      {...props}
    />
  )
}

/** Dismisses the alert. Call `event.preventDefault()` in `onClick` to keep it. */
function AlertClose({
  className,
  children,
  onClick,
  ...props
}: React.ComponentProps<"button">) {
  const close = React.useContext(AlertContext)

  return (
    <button
      type="button"
      aria-label={children == null ? "Dismiss" : undefined}
      data-slot="alert-close"
      className={cn(
        "absolute end-2.5 top-2.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--hui-radius-control-sm,7px)] border-0 bg-transparent p-0 text-[var(--hui-color-foreground-base-secondary)] outline-none not-disabled:hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)] not-disabled:hover:text-[var(--hui-color-foreground-base-primary)] active:bg-[var(--hui-color-background-track)] disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-disabled)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] motion-safe:[transition:var(--hui-transition-interactive)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) close?.()
      }}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </button>
  )
}

function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  )
}

function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props) {
  const portalRef = usePopupAccessibility()
  return <AlertDialogPrimitive.Portal ref={portalRef} {...props} />
}

function AlertDialogBackdrop({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-backdrop"
      className={cn(
        "fixed inset-0 [backdrop-filter:var(--hui-blur-lg,blur(2px))] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none] z-[var(--hui-z-index-portal)] bg-[var(--hui-color-background-backdrop,var(--hui-color-overlay-black-a5))] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 [@media(prefers-reduced-transparency:reduce)]:bg-[var(--hui-color-overlay-black-a9)]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogPopup({
  className,
  ...props
}: AlertDialogPrimitive.Popup.Props) {
  return (
    <AlertDialogPortal>
      <AlertDialogBackdrop />
      <div className="fixed inset-0 z-[var(--hui-z-index-portal)]">
        <div className="flex h-[100dvh] flex-col items-center overflow-y-auto overscroll-contain pt-6 max-sm:before:flex-1 sm:p-4 sm:before:basis-[20dvh] sm:after:flex-1">
          <AlertDialogPrimitive.Popup
            data-slot="alert-dialog-popup"
            className={cn(
              "grid w-full min-w-0 grid-cols-1 origin-top gap-0 border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-0 text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-dialog,var(--hui-shadow-overlay,var(--hui-shadow-floating)))] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:[transition:scale_var(--hui-duration-normal)_var(--hui-ease-out),opacity_var(--hui-duration-normal)_var(--hui-ease-out),translate_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:will-change-transform data-ending-style:opacity-0 data-starting-style:opacity-0 max-sm:max-h-[min(90dvh,calc(100dvh-1.5rem))] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-t-[var(--hui-radius-dialog,var(--hui-radius-2))] max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom)] max-sm:opacity-[calc(1-min(var(--nested-dialogs),1))] motion-safe:max-sm:data-ending-style:translate-y-4 motion-safe:max-sm:data-starting-style:translate-y-4 sm:max-w-[440px] sm:-translate-y-[calc(1.25rem*var(--nested-dialogs))] sm:scale-[calc(1-0.1*var(--nested-dialogs))] sm:rounded-[var(--hui-radius-dialog,var(--hui-radius-2))] data-ending-style:[transition-duration:var(--hui-duration-fast)] motion-safe:sm:data-ending-style:scale-[0.97] motion-safe:sm:data-starting-style:scale-[0.97]",
              "relative motion-safe:sm:data-nested:data-ending-style:translate-y-8 motion-safe:sm:data-nested:data-starting-style:translate-y-8",
              className
            )}
            {...props}
          />
        </div>
      </div>
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "flex flex-col gap-[var(--hui-space-2)] border-b-0 px-[var(--hui-space-7)] pt-[var(--hui-space-7)] pb-[var(--hui-space-5)] text-start",
        className
      )}
      {...props}
    />
  )
}

type AlertDialogTone = "neutral" | "info" | "success" | "warning" | "danger"

/** A tinted icon above the title that shows what kind of decision this is. */
function AlertDialogMedia({
  className,
  tone = "neutral",
  ...props
}: React.ComponentProps<"div"> & { tone?: AlertDialogTone }) {
  return (
    <div
      aria-hidden="true"
      data-slot="alert-dialog-media"
      data-tone={tone}
      className={cn(
        "mb-[var(--hui-space-3)] flex size-10 shrink-0 items-center justify-center rounded-[var(--hui-radius-3)] inset-ring-1 inset-ring-[color-mix(in_oklab,currentColor_10%,transparent)] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        tone === "neutral" &&
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
        tone === "info" &&
          "bg-[color-mix(in_oklab,var(--hui-accent-9)_14%,transparent)] text-[var(--hui-color-foreground-accent-primary)]",
        tone === "success" &&
          "bg-[color-mix(in_oklab,var(--hui-success-9)_16%,transparent)] text-[var(--hui-color-foreground-success-primary-hover)]",
        tone === "warning" &&
          "bg-[color-mix(in_oklab,var(--hui-attention-9)_18%,transparent)] text-[var(--hui-color-foreground-attention-primary-hover)]",
        tone === "danger" &&
          "bg-[color-mix(in_oklab,var(--hui-danger-9)_14%,transparent)] text-[var(--hui-color-foreground-danger-primary)]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogBody({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-body"
      className={cn(
        "px-[var(--hui-space-7)] pb-[var(--hui-space-5)] first:p-[var(--hui-space-7)]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 border-t-0 px-[var(--hui-space-7)] pt-[var(--hui-space-3)] pb-[var(--hui-space-6)] max-sm:*:w-full sm:flex-row sm:flex-wrap sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: AlertDialogPrimitive.Title.Props) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("[overflow-wrap:anywhere] text-balance [font-size:var(--hui-panel-title-size,18px)] [line-height:var(--hui-line-height-large)] [letter-spacing:-0.025em] [font-weight:var(--hui-font-weight-semibold)]", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: AlertDialogPrimitive.Description.Props) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("[overflow-wrap:anywhere] text-pretty [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)]", className)}
      {...props}
    />
  )
}

function AlertDialogClose(props: AlertDialogPrimitive.Close.Props) {
  return (
    <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />
  )
}

export {
  Alert,
  AlertTitle,
  AlertDescription,
  AlertAction,
  AlertClose,
  AlertDialog,
  AlertDialogPortal,
  AlertDialogBackdrop,
  AlertDialogBackdrop as AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogPopup,
  AlertDialogPopup as AlertDialogContent,
  AlertDialogHeader,
  AlertDialogMedia,
  type AlertDialogTone,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
}
