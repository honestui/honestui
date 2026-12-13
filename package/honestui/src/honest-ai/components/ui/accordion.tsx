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

function Accordion({
  collapsible,
  defaultValue,
  multiple,
  onValueChange,
  type,
  value,
  ...props
}: AccordionProps) {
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
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "flex flex-1 cursor-pointer group/trigger min-w-0 items-start justify-between gap-4 rounded-[var(--hui-radius-2)] py-4 text-start [overflow-wrap:anywhere] text-pretty text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] font-semibold tracking-[-0.012em] outline-none hover:[&>svg]:text-[var(--hui-color-foreground-base-primary)] motion-safe:[transition:color_var(--hui-duration-fast)_var(--hui-ease-out)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:[&>svg]:text-[var(--hui-color-foreground-base-tertiary)] [&[data-panel-open]>svg]:rotate-180",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="pointer-events-none size-5 shrink-0 rounded-full bg-[var(--hui-color-background-neutral-primary)] p-0.5 shadow-[inset_0_0_0_1px_var(--hui-alpha-a1)] group-data-panel-open/trigger:bg-[var(--hui-accent-3)] group-data-panel-open/trigger:text-[var(--hui-accent-11)] text-[var(--hui-color-foreground-base-secondary)] motion-safe:[transition:rotate_var(--hui-duration-normal)_var(--hui-ease-out)]" />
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
      className="h-(--accordion-panel-height) overflow-hidden [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)] motion-safe:[transition:height_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div className={cn("pt-0 pe-7 pb-5 [overflow-wrap:anywhere] leading-relaxed text-pretty", className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}

export {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionPanel,
  AccordionPanel as AccordionContent,
}
