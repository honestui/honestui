"use client"

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import { cn } from "../../lib/utils.js"

type AccordionValue = NonNullable<AccordionPrimitive.Root.Props["value"]>
type AccordionChangeDetails = AccordionPrimitive.Root.ChangeEventDetails

type AccordionNativeProps = AccordionPrimitive.Root.Props & {
  collapsible?: boolean
  type?: undefined
}

type AccordionSingleProps = Omit<
  AccordionPrimitive.Root.Props,
  "defaultValue" | "multiple" | "onValueChange" | "value"
> & {
  type: "single"
  collapsible?: boolean
  defaultValue?: string
  multiple?: false
  onValueChange?: (value: string, eventDetails: AccordionChangeDetails) => void
  value?: string
}

type AccordionMultipleProps = Omit<
  AccordionPrimitive.Root.Props,
  "defaultValue" | "multiple" | "onValueChange" | "value"
> & {
  type: "multiple"
  collapsible?: boolean
  defaultValue?: AccordionValue
  multiple?: true
  onValueChange?: AccordionPrimitive.Root.Props["onValueChange"]
  value?: AccordionValue
}

type AccordionProps =
  | AccordionNativeProps
  | AccordionSingleProps
  | AccordionMultipleProps

type AccordionVariant = "default" | "contained" | "separated"

function Accordion({
  collapsible,
  defaultValue,
  multiple,
  onValueChange,
  type,
  value,
  variant = "default",
  className,
  ...props
}: AccordionProps & {
  /** `contained` puts the items in one box; `separated` makes each a card. */
  variant?: AccordionVariant
}) {
  const isSingle = type === "single"
  const resolvedMultiple = type ? type === "multiple" : multiple
  const normalizedDefaultValue: AccordionValue | undefined =
    isSingle && typeof defaultValue === "string"
      ? [defaultValue]
      : Array.isArray(defaultValue)
        ? defaultValue
        : undefined
  const normalizedValue: AccordionValue | undefined =
    isSingle && typeof value === "string"
      ? [value]
      : Array.isArray(value)
        ? value
        : undefined

  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      defaultValue={normalizedDefaultValue}
      multiple={resolvedMultiple}
      onValueChange={(nextValue, eventDetails) => {
        if (isSingle) {
          if (!collapsible && nextValue.length === 0) {
            eventDetails.cancel()
            return
          }

          onValueChange?.(nextValue[0] ?? "", eventDetails)
        } else {
          onValueChange?.(nextValue, eventDetails)
        }
      }}
      value={normalizedValue}
      data-variant={variant}
      className={cn(
        // The inset is a variable so a nested accordion starts from its own.
        variant === "default" && "[--accordion-inset:0px] [--accordion-hover:transparent]",
        variant === "contained" &&
          "[--accordion-inset:var(--hui-space-5)] [--accordion-hover:var(--hui-color-background-overlay-hover)] rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-feather)] bg-[var(--hui-color-background-panel)]",
        variant === "separated" &&
          "[--accordion-inset:var(--hui-space-5)] [--accordion-hover:var(--hui-color-background-overlay-hover)] flex flex-col gap-[var(--hui-space-3)] [&>[data-slot=accordion-item]]:rounded-[var(--hui-radius-3)] [&>[data-slot=accordion-item]]:border! [&>[data-slot=accordion-item]]:border-[var(--hui-color-border-overlay)] [&>[data-slot=accordion-item]]:shadow-[var(--hui-shadow-feather)] [&>[data-slot=accordion-item]]:bg-[var(--hui-color-background-panel)]",
        className
      )}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b-[0.5px] border-[var(--hui-color-border-base-primary)] last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  indicator = "chevron",
  ...props
}: AccordionPrimitive.Trigger.Props & {
  /** `plus` turns into a minus while the item is open. */
  indicator?: "chevron" | "plus" | "none"
}) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex flex-1 cursor-pointer touch-manipulation min-w-0 items-start gap-3 rounded-[var(--hui-radius-control,9px)] px-[var(--accordion-inset,0px)] py-4 text-start [overflow-wrap:anywhere] text-pretty text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] outline-none not-data-disabled:hover:bg-[var(--accordion-hover)] not-data-disabled:hover:[&>svg]:text-[var(--hui-color-foreground-base-primary)] motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),color_var(--hui-duration-fast)_var(--hui-ease-out)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:[&>svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&>svg]:shrink-0 [&>svg]:text-[var(--hui-color-foreground-base-secondary)] [&>svg:not([class*='size-'])]:my-0.5 [&>svg:not([class*='size-'])]:size-4",
          className
        )}
        {...props}
      >
        {children}
        {indicator === "chevron" ? <ChevronDownIcon aria-hidden="true" className="pointer-events-none ms-auto my-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)] group-data-panel-open/accordion-trigger:rotate-180 group-data-panel-open/accordion-trigger:text-[var(--hui-color-foreground-base-primary)] motion-safe:[transition:rotate_var(--hui-duration-normal)_var(--hui-ease-out),color_var(--hui-duration-fast)_var(--hui-ease-out)]" /> : null}
        {indicator === "plus" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none ms-auto my-0.5 size-4 shrink-0"
          >
            <path d="M3 8h10" />
            <path
              d="M8 3v10"
              className="origin-center group-data-panel-open/accordion-trigger:rotate-90 motion-safe:[transition:rotate_var(--hui-duration-normal)_var(--hui-ease-out)]"
            />
          </svg>
        ) : null}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionPanel({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-panel"
      className="h-(--accordion-panel-height) overflow-hidden [letter-spacing:var(--hui-letter-spacing-control)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)] motion-safe:[transition:height_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn("ps-[var(--accordion-inset,0px)] pt-0 pe-[calc(var(--accordion-inset,0px)+min(5%,1.75rem))] pb-4 [overflow-wrap:anywhere] leading-[1.55] text-pretty", className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionPanel,
  AccordionPanel as AccordionContent,
  type AccordionVariant,
}
