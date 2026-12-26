"use client"

import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"

type CommandContextValue = {
  expanded?: boolean
  inputValue: string
  usesItemsProp: boolean
}

const CommandContext = React.createContext<CommandContextValue | null>(null)

function useCommandContext() {
  const context = React.useContext(CommandContext)

  if (!context) {
    throw new Error("Command parts must be used within Command")
  }

  return context
}

function getTextContent(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child)
      }

      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        return getTextContent(child.props.children)
      }

      return ""
    })
    .join(" ")
}

function matchesSearch(
  value: unknown,
  children: React.ReactNode,
  query: string
) {
  const searchableValue =
    typeof value === "string" ? value : getTextContent(children)

  return searchableValue
    .toLocaleLowerCase()
    .includes(query.trim().toLocaleLowerCase())
}

type CommandProps<ItemValue = string> = Omit<
  AutocompletePrimitive.Root.Props<ItemValue>,
  "items"
> & {
  className?: string
  items?: readonly ItemValue[]
}

function Command<ItemValue = string>({
  value: controlledValue,
  defaultValue,
  onValueChange,
  items,
  inline = true,
  open = true,
  autoHighlight = "always",
  keepHighlight = true,
  className,
  children,
  ...props
}: CommandProps<ItemValue>) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    typeof defaultValue === "string" ? defaultValue : ""
  )
  const inputValue =
    typeof controlledValue === "string" ? controlledValue : uncontrolledValue

  const handleValueChange = React.useCallback<
    NonNullable<AutocompletePrimitive.Root.Props<ItemValue>["onValueChange"]>
  >(
    (nextValue, eventDetails) => {
      if (controlledValue === undefined) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue, eventDetails)
    },
    [controlledValue, onValueChange]
  )

  const context = React.useMemo<CommandContextValue>(
    () => ({
      inputValue,
      usesItemsProp: items !== undefined,
      expanded: inline ? open : undefined,
    }),
    [inputValue, items, inline, open]
  )

  return (
    <CommandContext.Provider value={context}>
      <AutocompletePrimitive.Root<ItemValue>
        inline={inline}
        open={open}
        autoHighlight={autoHighlight}
        keepHighlight={keepHighlight}
        value={controlledValue}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        items={items}
        {...props}
      >
        <div
          data-slot="command"
          className={cn(
            "isolate flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-popup,var(--hui-radius-3))] bg-[var(--hui-color-background-overlay)] text-[var(--hui-color-foreground-base-primary)] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-soft)] in-data-[slot=command-dialog-content]:border-0 in-data-[slot=command-dialog-content]:rounded-none in-data-[slot=command-dialog-content]:shadow-none",
            className
          )}
        >
          {children}
        </div>
      </AutocompletePrimitive.Root>
    </CommandContext.Provider>
  )
}

type CommandInputProps = Omit<AutocompletePrimitive.Input.Props, "size"> & {
  leadingIcon?: React.ReactNode
  size?: "sm" | "default" | "lg"
}

function CommandInput({
  className,
  leadingIcon,
  size = "lg",
  placeholder = "Search…",
  autoFocus = true,
  "aria-label": ariaLabel = "Search commands",
  ...props
}: CommandInputProps) {
  const { expanded } = useCommandContext()
  return (
    <div
      data-slot="command-input-container"
      className="flex flex-col border-b-[0.5px] border-[var(--hui-color-border-overlay)] px-[var(--hui-space-2)] focus-within:border-[var(--hui-color-border-accent-emphasis)] motion-safe:transition-colors"
    >
      <div className="flex items-center gap-[var(--hui-space-3)] border-0 bg-transparent focus-within:[&>span>svg]:text-[var(--hui-accent-11)] px-2.5 shadow-none outline-none forced-colors:focus-within:outline forced-colors:focus-within:outline-1 forced-colors:focus-within:outline-offset-[-2px]">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-4"
          >
            {leadingIcon}
          </span>
        ) : null}
        <AutocompletePrimitive.Input
          data-slot="command-input"
          type="search"
          aria-label={ariaLabel}
          {...(expanded !== undefined && { "aria-expanded": expanded })}
          autoFocus={autoFocus}
          placeholder={placeholder}
          className={cn(
            "m-0 w-full min-w-0 border-0 bg-transparent p-0 text-[var(--hui-color-foreground-base-primary)] shadow-none outline-none [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] focus-visible:ring-0 focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
            size === "sm" && "h-9",
            size === "default" && "h-11",
            size === "lg" && "h-13",
            className
          )}
          {...props}
        />
      </div>
    </div>
  )
}

type CommandContentProps = AutocompletePrimitive.List.Props

function CommandContent({ className, ...props }: CommandContentProps) {
  return (
    <AutocompletePrimitive.List
      data-slot="command-content"
      className={cn(
        "flex max-h-80 scroll-py-[var(--hui-space-3)] flex-col overflow-x-hidden overflow-y-auto px-[var(--hui-space-2)] empty:p-0 [&:has([role=option])>[data-slot=command-empty]]:hidden [&:not(:has([data-slot=command-group]))]:gap-[var(--hui-space-1)] [&:not(:has([data-slot=command-group]))]:py-[var(--hui-space-3)]",
        className
      )}
      {...props}
    />
  )
}

type CommandItemProps = AutocompletePrimitive.Item.Props & {
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
}

function CommandItem({
  className,
  children,
  value: providedValue,
  leadingIcon,
  trailingIcon,
  ...props
}: CommandItemProps) {
  const { inputValue, usesItemsProp } = useCommandContext()
  const value =
    providedValue !== undefined
      ? providedValue
      : typeof children === "string"
        ? children
        : undefined

  if (
    !usesItemsProp &&
    inputValue &&
    !matchesSearch(value, children, inputValue)
  ) {
    return null
  }

  return (
    <AutocompletePrimitive.Item
      data-slot="command-item"
      value={value}
      className={cn(
        "flex min-h-[max(36px,var(--hui-density-item-min-height,0px))] cursor-pointer scroll-my-[var(--hui-space-2)] items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item))] bg-transparent px-2.5 py-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)]",
        className
      )}
      {...props}
    >
      {leadingIcon ? (
        <span
          data-slot="command-item-leading-icon"
          aria-hidden="true"
          className="inline-flex shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-4"
        >
          {leadingIcon}
        </span>
      ) : null}
      <span
        data-slot="command-item-label"
        className="min-w-0 flex-1 truncate"
      >
        {children}
      </span>
      {trailingIcon ? (
        <span
          data-slot="command-item-trailing-icon"
          className="ms-auto inline-flex shrink-0 items-center justify-center text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-4"
        >
          {trailingIcon}
        </span>
      ) : null}
    </AutocompletePrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn(
        "ms-auto shrink-0 whitespace-nowrap tabular-nums [unicode-bidi:plaintext] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:0.015em] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

/** A bar under the list for key hints or a secondary action. */
function CommandFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "flex min-h-10 shrink-0 flex-wrap items-center gap-[var(--hui-space-4)] border-t-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-base-secondary)] px-[var(--hui-space-4)] py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

type CommandEmptyProps = React.ComponentProps<"div">

function CommandEmpty({ className, ...props }: CommandEmptyProps) {
  return (
    <div
      data-slot="command-empty"
      className={cn(
        "px-[var(--hui-space-3)] py-[var(--hui-space-7)] text-center text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)]",
        className
      )}
      {...props}
    />
  )
}

type CommandGroupProps = AutocompletePrimitive.Group.Props

function CommandGroup({ children, className, ...props }: CommandGroupProps) {
  const { inputValue, usesItemsProp } = useCommandContext()

  if (!usesItemsProp && inputValue) return <>{children}</>

  return (
    <AutocompletePrimitive.Group
      data-slot="command-group"
      className={cn(
        "flex flex-col gap-[var(--hui-space-1)] py-[var(--hui-space-3)]",
        className
      )}
      {...props}
    >
      {children}
    </AutocompletePrimitive.Group>
  )
}

type CommandLabelProps = AutocompletePrimitive.GroupLabel.Props

function CommandLabel({ className, ...props }: CommandLabelProps) {
  const { inputValue, usesItemsProp } = useCommandContext()

  if (!usesItemsProp && inputValue) return null

  return (
    <AutocompletePrimitive.GroupLabel
      data-slot="command-label"
      className={cn(
        "flex items-center px-2.5 py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control-xs,12px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

type CommandSeparatorProps = AutocompletePrimitive.Separator.Props

function CommandSeparator({ className, ...props }: CommandSeparatorProps) {
  const { inputValue, usesItemsProp } = useCommandContext()

  if (!usesItemsProp && inputValue) return null

  return (
    <AutocompletePrimitive.Separator
      data-slot="command-separator"
      aria-hidden="true"
      className={cn(
        "h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] mx-1.5",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />
}

function CommandDialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return (
    <DialogPrimitive.Trigger data-slot="command-dialog-trigger" {...props} />
  )
}

type CommandDialogContentProps = DialogPrimitive.Popup.Props & {
  title?: string
  width?: React.CSSProperties["width"]
}

function CommandDialogContent({
  className,
  children,
  title = "Command palette",
  width,
  style,
  ...props
}: CommandDialogContentProps) {
  const portalRef = usePopupAccessibility()
  return (
    <DialogPrimitive.Portal ref={portalRef}>
      <DialogPrimitive.Backdrop
        data-slot="command-dialog-backdrop"
        className="fixed inset-0 [backdrop-filter:var(--hui-blur-lg,blur(2px))] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none] z-[var(--hui-z-index-portal)] bg-[var(--hui-color-background-backdrop,var(--hui-color-overlay-black-a5))] motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0"
      />
      <DialogPrimitive.Viewport
        data-slot="command-dialog-viewport"
        className="pointer-events-none fixed inset-0 z-[var(--hui-z-index-portal)]"
      >
        <DialogPrimitive.Popup
          data-slot="command-dialog-content"
          className={cn(
            "pointer-events-auto absolute top-0 left-1/2 isolate flex max-h-[min(420px,80vh)] min-h-0 w-[560px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] shadow-[var(--hui-shadow-dialog,var(--hui-shadow-overlay,var(--hui-shadow-floating)))] [transform:translate(-50%,min(160px,calc(50vh-50%)))] outline-none motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:opacity-0 motion-safe:data-starting-style:opacity-0",
            className
          )}
          style={{ width, ...style }}
          {...props}
        >
          <DialogPrimitive.Title className="sr-only">
            {title}
          </DialogPrimitive.Title>
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

export {
  Command,
  CommandContent,
  CommandDialog,
  CommandDialogContent,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandLabel,
  CommandSeparator,
  CommandShortcut,
}

export type {
  CommandContentProps,
  CommandDialogContentProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandItemProps,
  CommandLabelProps,
  CommandProps,
  CommandSeparatorProps,
}
