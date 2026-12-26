"use client"

import * as React from "react"
import {
  Combobox as ComboboxPrimitive,
  Select as SelectPrimitive,
} from "@base-ui/react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check as CheckIcon, ChevronDown as ChevronDownIcon } from "honestui/icons"

import { checkboxVariants } from "@/registry/default/ui/checkbox"
import { cn } from "@/lib/utils"
import { usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"
import { useDensity } from "@/registry/default/ui/density"

type ItemType = {
  leadingIcon?: React.ReactNode
  children: React.ReactNode
  value: string
}

type ValueType = Omit<ItemType, "children"> & {
  children: React.ReactNode
}

type CommonProps = {
  autocomplete?: boolean
  autocompleteMode?: "auto" | "manual"
  searchValue?: string
  onSearch?: (value: string) => void
  defaultSearchValue?: string
}

type PrimitiveRootProps = Omit<
  SelectPrimitive.Root.Props<string, false>,
  | "children"
  | "defaultValue"
  | "items"
  | "multiple"
  | "onValueChange"
  | "value"
>

type BaseSelectProps = PrimitiveRootProps &
  CommonProps & {
    children?: React.ReactNode
    items?: unknown
  }

type SingleSelectProps = BaseSelectProps & {
  multiple?: false
  value?: string | null
  onValueChange?: (value: string | null) => void
  defaultValue?: string | null
}

type MultipleSelectProps = BaseSelectProps & {
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
  defaultValue?: string[]
}

type SelectRootProps = SingleSelectProps | MultipleSelectProps

type SelectContextValue = CommonProps & {
  value?: string | string[] | null
  registerItem: (item: ItemType) => void
  unregisterItem: (value: string) => void
  multiple: boolean
  items: Record<string, ItemType>
  matches?: ReadonlySet<string>
}

type UseSelectContext = SelectContextValue & {
  shouldFilter: boolean
}

const SelectContext = React.createContext<SelectContextValue | undefined>(
  undefined
)

function useSelectContext(): UseSelectContext {
  const context = React.useContext(SelectContext)

  if (!context) {
    throw new Error("Select components must be used within Select")
  }

  return {
    ...context,
    shouldFilter: Boolean(
      context.autocomplete &&
        context.autocompleteMode === "auto" &&
        context.searchValue?.length
    ),
  }
}

function normalizeItems(items: unknown): Record<string, ItemType> {
  const normalized: Record<string, ItemType> = {}

  function addItems(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(addItems)
      return
    }

    if (typeof value === "string") {
      normalized[value] = { children: value, value }
      return
    }

    if (!value || typeof value !== "object" || React.isValidElement(value)) {
      return
    }

    const record = value as Record<string, unknown>

    if ("items" in record && Array.isArray(record.items)) {
      addItems(record.items)
      return
    }

    if ("value" in record) {
      const itemValue = record.value == null ? "" : String(record.value)
      normalized[itemValue] = {
        children:
          (record.label as React.ReactNode) ??
          (record.children as React.ReactNode) ??
          itemValue,
        leadingIcon: record.leadingIcon as React.ReactNode,
        value: itemValue,
      }
      return
    }

    Object.entries(record).forEach(([itemValue, label]) => {
      normalized[itemValue] = {
        children: label as React.ReactNode,
        value: itemValue,
      }
    })
  }

  addItems(items)
  return normalized
}

function SelectRoot(props: SelectRootProps) {
  const {
    children,
    value: providedValue,
    onValueChange,
    defaultValue,
    autocomplete,
    autocompleteMode = "auto",
    searchValue: providedSearchValue,
    onSearch,
    defaultSearchValue = "",
    open: providedOpen,
    defaultOpen = false,
    onOpenChange,
    multiple = false,
    items: itemsProp,
    ...rootProps
  } = props

  const [internalValue, setInternalValue] = React.useState<
    string | string[] | null | undefined
  >(defaultValue)
  const [internalSearchValue, setInternalSearchValue] =
    React.useState(defaultSearchValue)
  // Preserve option order even for numeric strings such as "10" and "2".
  const [registeredItems, setRegisteredItems] = React.useState(
    () => new Map<string, ItemType>()
  )

  const computedValue =
    providedValue === undefined ? internalValue : providedValue
  const searchValue =
    providedSearchValue === undefined
      ? internalSearchValue
      : providedSearchValue

  const handleValueChange = React.useCallback(
    (nextValue: string | string[] | null) => {
      if (providedValue === undefined) {
        setInternalValue(nextValue)
      }

      if (multiple) {
        ;(onValueChange as MultipleSelectProps["onValueChange"])?.(
          nextValue as string[]
        )
      } else {
        ;(onValueChange as SingleSelectProps["onValueChange"])?.(
          nextValue as string | null
        )
      }
    },
    [multiple, onValueChange, providedValue]
  )

  const handleSearchValueChange = React.useCallback(
    (nextValue: string) => {
      if (providedSearchValue === undefined) {
        setInternalSearchValue(nextValue)
      }
      onSearch?.(nextValue)
    },
    [onSearch, providedSearchValue]
  )

  const registerItem = React.useCallback((item: ItemType) => {
    setRegisteredItems((currentItems) =>
      new Map(currentItems).set(item.value, item)
    )
  }, [])

  const unregisterItem = React.useCallback((value: string) => {
    setRegisteredItems((currentItems) => {
      const nextItems = new Map(currentItems)
      nextItems.delete(value)
      return nextItems
    })
  }, [])

  const normalizedItems = React.useMemo(
    () => normalizeItems(itemsProp),
    [itemsProp]
  )
  const items = React.useMemo(
    () => ({ ...normalizedItems, ...Object.fromEntries(registeredItems) }),
    [normalizedItems, registeredItems]
  )

  // The label registry outlives individual search results. Keep the popup's
  // rendered options, keyboard highlight and live result count in sync.
  const choices = React.useMemo(
    () =>
      autocomplete && itemsProp === undefined
        ? Array.from(registeredItems.keys())
        : undefined,
    [autocomplete, itemsProp, registeredItems]
  )
  const results = React.useMemo(() => {
    if (!choices || autocompleteMode === "manual" || !searchValue) return undefined
    const query = searchValue.trim().toLowerCase()
    return choices.filter((value) => {
      const label = getTextContent(registeredItems.get(value)?.children)
      return value.toLowerCase().includes(query) || label.toLowerCase().includes(query)
    })
  }, [autocompleteMode, choices, registeredItems, searchValue])

  const contextValue = React.useMemo<SelectContextValue>(
    () => ({
      value: computedValue,
      registerItem,
      unregisterItem,
      autocomplete,
      autocompleteMode,
      searchValue,
      onSearch,
      defaultSearchValue,
      multiple,
      items,
      matches: results && new Set(results),
    }),
    [
      autocomplete,
      autocompleteMode,
      computedValue,
      defaultSearchValue,
      items,
      results,
      multiple,
      onSearch,
      registerItem,
      searchValue,
      unregisterItem,
    ]
  )

  if (autocomplete) {
    const comboboxProps = {
      ...rootProps,
      value: providedValue,
      defaultValue,
      onValueChange: handleValueChange,
      inputValue: providedSearchValue,
      defaultInputValue: defaultSearchValue,
      onInputValueChange: handleSearchValueChange,
      open: providedOpen,
      defaultOpen,
      onOpenChange,
      multiple,
      modal: true,
      filter: choices ? null : undefined,
      items: choices ?? itemsProp,
      filteredItems: results,
      loopFocus: false,
      autoHighlight: true,
    } as ComboboxPrimitive.Root.Props<string, boolean>

    return (
      <SelectContext.Provider value={contextValue}>
        <ComboboxPrimitive.Root<string, boolean> {...comboboxProps}>
          {children}
        </ComboboxPrimitive.Root>
      </SelectContext.Provider>
    )
  }

  const selectProps = {
    ...rootProps,
    value: providedValue,
    defaultValue,
    onValueChange: handleValueChange,
    open: providedOpen,
    defaultOpen,
    onOpenChange,
    multiple,
    modal: true,
  } as SelectPrimitive.Root.Props<string, boolean>

  return (
    <SelectContext.Provider value={contextValue}>
      <SelectPrimitive.Root<string, boolean> {...selectProps}>
        {children}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  )
}

SelectRoot.displayName = "Select"

const selectTriggerVariants = cva(
  "group/select-trigger flex items-center justify-between rounded-[var(--hui-radius-control,var(--hui-radius-2))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] motion-safe:[transition:var(--hui-transition-interactive)] not-data-disabled:not-data-readonly:hover:cursor-pointer data-readonly:bg-[var(--hui-color-background-base-secondary)] data-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] aria-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] data-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] aria-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] focus:not-focus-visible:outline-none focus-visible:border-[var(--hui-color-border-accent-emphasis)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-transparent focus-visible:shadow-[var(--hui-focus-ring-field)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] data-disabled:pointer-events-none data-disabled:bg-[var(--hui-color-background-base-secondary)] data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] disabled:pointer-events-none disabled:bg-[var(--hui-color-background-base-secondary)] disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-[multiselectable=true]:py-[var(--hui-space-2)]",
  {
    variants: {
      size: {
        small:
          "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[var(--hui-radius-control-sm,var(--hui-radius-1))] [--hui-field-padding-inline:var(--hui-field-padding-inline-sm,9px)] [--hui-font-size-control:var(--hui-font-size-control-sm,13px)] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[var(--hui-space-1)]",
        medium:
          "min-h-[var(--hui-density-control-height,36px)] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)]",
        large: "min-h-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-control-lg,var(--hui-radius-3))] [--hui-field-padding-inline:var(--hui-field-padding-inline-lg,13px)] [--hui-font-size-control:var(--hui-font-size-control-lg,15px)] overflow-hidden px-[var(--hui-field-padding-inline)] py-[var(--hui-space-3)]",
      },
      variant: {
        outline:
          "border border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] not-data-disabled:not-data-readonly:not-data-invalid:not-aria-invalid:not-focus-visible:not-aria-expanded:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] aria-expanded:not-data-invalid:not-aria-invalid:border-[var(--hui-color-border-accent-emphasis)] aria-expanded:not-data-invalid:not-aria-invalid:shadow-[var(--hui-focus-ring-field)] aria-expanded:aria-invalid:shadow-[var(--hui-focus-ring-field-danger)] aria-expanded:data-invalid:shadow-[var(--hui-focus-ring-field-danger)] data-disabled:border-[var(--hui-color-border-base-primary)]",
        text: "border-0 not-data-disabled:not-data-readonly:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:not-data-readonly:active:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:bg-transparent",
      },
    },
    defaultVariants: {
      size: "medium",
      variant: "outline",
    },
  }
)

type SelectTriggerProps = Omit<
  React.ComponentProps<"button">,
  "size"
> &
  Omit<VariantProps<typeof selectTriggerVariants>, "size"> & {
    size?: "sm" | "default" | "lg" | "small" | "medium"
    nativeButton?: boolean
  }

function SelectTrigger({
  ref,
  size = "medium",
  variant,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: SelectTriggerProps) {
  const { multiple, autocomplete } = useSelectContext()
  const resolvedSize = size === "sm" || size === "small" ? "small" : size === "lg" ? "large" : "medium"
  const TriggerPrimitive = autocomplete
    ? ComboboxPrimitive.Trigger
    : SelectPrimitive.Trigger

  return (
    <TriggerPrimitive
      ref={ref}
      data-multiselectable={multiple ? true : undefined}
      data-size={resolvedSize}
      data-hui=""
      data-slot="select-trigger"
      data-variant={variant ?? "outline"}
      className={cn(
        selectTriggerVariants({ size: resolvedSize, variant }),
        className
      )}
      aria-label={ariaLabel}
      {...props}
    >
      <span
        className={cn(
          "flex flex-1 items-center overflow-hidden text-ellipsis whitespace-nowrap [font-style:normal] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))]",
          resolvedSize === "small"
            ? "gap-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-small))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control)]"
            : "gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
        )}
        data-slot="select-trigger-content"
      >
        {children}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "shrink-0 text-[var(--hui-color-foreground-base-secondary)] group-data-disabled/select-trigger:text-inherit forced-colors:text-[ButtonText] motion-safe:transition-transform motion-safe:duration-[var(--hui-duration-fast)] group-aria-expanded/select-trigger:rotate-180",
          resolvedSize === "small"
            ? "ms-[var(--hui-space-2)] size-3.5"
            : "ms-[var(--hui-space-3)] size-[var(--hui-space-5)]"
        )}
        data-slot="select-trigger-icon"
      />
    </TriggerPrimitive>
  )
}

SelectTrigger.displayName = "Select.Trigger"

type SelectValueProps = Omit<React.ComponentProps<"span">, "children"> & {
  placeholder?: string
  children?:
    | ((value?: ValueType | ValueType[]) => React.ReactNode)
    | React.ReactNode
}

function SelectValue({
  children,
  placeholder,
  className,
  ...props
}: SelectValueProps) {
  const { value, items, multiple } = useSelectContext()
  const placeholderContent = placeholder ?? items[""]?.children
  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== null && value !== ""

  const item = React.useMemo(() => {
    if (!hasValue) return undefined

    if (multiple && Array.isArray(value)) {
      return value.map(
        (itemValue) =>
          items[itemValue] ?? {
            children: itemValue,
            value: itemValue,
          }
      )
    }

    const itemValue = String(value)
    return (
      items[itemValue] ?? {
        children: itemValue,
        value: itemValue,
      }
    )
  }, [hasValue, items, multiple, value])

  if (!hasValue) {
    return (
      <span
        data-placeholder=""
        data-slot="select-value"
        className={cn(
          "text-[var(--hui-color-foreground-base-tertiary)]",
          className
        )}
        {...props}
      >
        {placeholderContent}
      </span>
    )
  }

  if (typeof children === "function") {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children(item)}
      </span>
    )
  }

  if (children) {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children}
      </span>
    )
  }

  if (Array.isArray(item)) {
    return <SelectMultipleValue data={item} />
  }

  return (
    <span data-slot="select-value" className={className} {...props}>
      <span
        className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-3)] overflow-hidden text-ellipsis whitespace-nowrap in-data-[size=small]:gap-[var(--hui-space-2)]"
        data-slot="select-value-content"
      >
        {typeof item?.children === "string" && item.leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)] in-data-[size=small]:[&_svg]:size-[var(--hui-space-4)]"
            data-slot="select-value-icon"
          >
            {item.leadingIcon}
          </span>
        )}
        {item?.children ?? String(value)}
      </span>
    </span>
  )
}

SelectValue.displayName = "Select.Value"

function calculateTextWidth(text: string, fontSize = 11) {
  return text.length * fontSize * 0.6
}

function SelectMultipleValue({ data = [] }: { data: ItemType[] }) {
  const containerRef = React.useRef<HTMLSpanElement>(null)
  const [visibleCount, setVisibleCount] = React.useState(data.length)
  const [containerWidth, setContainerWidth] = React.useState(0)

  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === "undefined") return

    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        setContainerWidth(Math.max(0, entry.contentRect.width - 70))
      })
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    if (!containerRef.current || data.length === 0 || containerWidth === 0) {
      return
    }

    const chipWidths = data.map((item) => {
      const text =
        typeof item.children === "string" ? item.children : item.value
      const iconWidth = item.leadingIcon ? 16 : 0
      return calculateTextWidth(text) + 8 + iconWidth
    })

    let totalWidth = chipWidths[0] ?? 0
    let count = data.length > 0 ? 1 : 0

    for (let index = 1; index < data.length; index += 1) {
      const newWidth = totalWidth + (chipWidths[index] ?? 0)
      if (newWidth > containerWidth) break
      count += 1
      totalWidth = newWidth
    }

    setVisibleCount(count)
  }, [containerWidth, data])

  return (
    <span
      ref={containerRef}
      className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-2)] overflow-hidden whitespace-nowrap"
      data-slot="select-value"
    >
      {data.slice(0, visibleCount).map((item) => (
        <span
          key={item.value}
          className="inline-flex min-w-0 shrink-0 items-center gap-[var(--hui-space-1)] rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-secondary)] px-[var(--hui-space-2)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]"
          data-slot="select-value-chip"
        >
          {item.leadingIcon && (
            <span className="flex size-[var(--hui-space-4)] items-center justify-center [&_svg]:size-full">
              {item.leadingIcon}
            </span>
          )}
          {typeof item.children === "string" ? item.children : item.value}
        </span>
      ))}
      {data.length > visibleCount && (
        <span
          className="shrink-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)]"
          data-slot="select-value-overflow"
        >
          +{data.length - visibleCount}
        </span>
      )}
    </span>
  )
}

type SelectContentProps = SelectPrimitive.Popup.Props & {
  searchPlaceholder?: string
  emptyMessage?: React.ReactNode
  sideOffset?: SelectPrimitive.Positioner.Props["sideOffset"]
  /** Use fixed positioning for a trigger in a fixed panel or toolbar. */
  positionMethod?: SelectPrimitive.Positioner.Props["positionMethod"]
  /** Keep the popup visible if its trigger scrolls out of the viewport. */
  sticky?: SelectPrimitive.Positioner.Props["sticky"]
  side?: SelectPrimitive.Positioner.Props["side"]
  align?: SelectPrimitive.Positioner.Props["align"]
  alignItemWithTrigger?: SelectPrimitive.Positioner.Props["alignItemWithTrigger"]
}

// The popup can flip sides or lose height after the initial highlight, for
// example when a mobile keyboard opens. Scroll just the list, never the page.
function observeSearchList(list: HTMLDivElement | null) {
  if (!list || typeof ResizeObserver === "undefined") return
  let frame = 0
  const reveal = () => {
    if (!list.clientHeight || list.scrollHeight <= list.clientHeight) return
    const active = list.querySelector<HTMLElement>(
      "[data-slot=select-item][data-highlighted]"
    )
    if (!active) return
    const bounds = list.getBoundingClientRect()
    const row = active.getBoundingClientRect()
    const padding = parseFloat(getComputedStyle(list).paddingTop)
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top - padding
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom + padding
  }
  const observer = new ResizeObserver(() => {
    // Positioning can restore the old scroll offset on the first frame after a flip.
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(reveal)
    })
  })
  observer.observe(list)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
  }
}

function SelectContent({
  className,
  children,
  searchPlaceholder = "Search…",
  emptyMessage = "No options found.",
  sideOffset = 6,
  positionMethod,
  sticky,
  side = "bottom",
  align = "start",
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps) {
  const { autocomplete, multiple, value } = useSelectContext()
  // Base UI focuses the selected option on open. Only give the list its own
  // tab stop when there is no selected option to receive keyboard focus.
  const hasSelection = Array.isArray(value) ? value.length > 0 : value != null
  const searchRef = React.useRef<HTMLInputElement>(null)
  const portalRef = usePopupAccessibility()
  const density = useDensity()
  const contentClassName = cn(
    "relative box-border [--select-height:min(320px,var(--available-height))] max-h-(--select-height) min-w-[min(var(--available-width,100vw),max(var(--anchor-width,0px),9rem))] max-w-(--available-width) origin-(--transform-origin) overflow-auto overscroll-contain scroll-py-[var(--hui-select-padding)] rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [--hui-select-padding:var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-press)] data-instant:[transition:none]! motion-safe:data-starting-style:scale-[0.97] data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-starting-style:opacity-100 data-[side=none]:data-starting-style:transition-none data-[side=none]:data-ending-style:transition-none will-change-[opacity]",
    // Keep the input outside the scrolling list so an option revealed by an
    // arrow key can't disappear behind it.
    autocomplete && "grid grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden",
    className
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Portal ref={portalRef} keepMounted>
        <ComboboxPrimitive.Positioner
          positionMethod={positionMethod}
          sticky={sticky}
          sideOffset={sideOffset}
          side={side}
          align={align}
          className="z-[var(--hui-z-index-portal)]"
          data-slot="select-positioner"
        >
          <ComboboxPrimitive.Popup
            aria-label={searchPlaceholder || "Choose an option"}
            className={contentClassName}
            data-multiselectable={multiple ? true : undefined}
            data-hui=""
            data-slot="select-content"
            data-density={density}
            {...props}
            onKeyDown={(event) => {
              props.onKeyDown?.(event)
              if (event.key !== "Tab" || event.defaultPrevented) return

              // The search field sits outside the list that manages focus.
              // Touch opens on the dialog itself to avoid the virtual keyboard.
              if (event.target === event.currentTarget || event.target === searchRef.current) {
                event.preventDefault()
                searchRef.current?.focus({ preventScroll: true })
              }
            }}
          >
            <ComboboxPrimitive.Input
              ref={searchRef}
              aria-labelledby={undefined}
              aria-label={searchPlaceholder || "Filter options"}
              placeholder={searchPlaceholder}
              onKeyDown={(event) => {
                // A search inside a select can't commit arbitrary text or submit its form.
                if (
                  event.key === "Enter" &&
                  !event.nativeEvent.isComposing &&
                  !event.currentTarget.hasAttribute("aria-activedescendant")
                ) {
                  event.preventDefault()
                  event.preventBaseUIHandler()
                }
              }}
              className="w-full border-0 border-b-[0.5px] border-b-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-3.5 py-2.5 text-[var(--hui-color-foreground-base-primary)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] outline-none focus-visible:border-b-[var(--hui-color-border-accent-emphasis)] focus-visible:shadow-[inset_0_-1px_var(--hui-color-border-accent-emphasis)] forced-colors:focus-visible:outline forced-colors:focus-visible:outline-1 forced-colors:focus-visible:outline-offset-[-2px] [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
              size={12}
              data-slot="select-search"
            />
            <ComboboxPrimitive.Empty
              className="text-center text-[var(--hui-color-foreground-base-secondary)] not-empty:px-3 not-empty:py-4"
              data-slot="select-empty"
            >
              {emptyMessage}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List
              ref={observeSearchList}
              aria-label={props["aria-label"] || searchPlaceholder || "Options"}
              aria-labelledby={props["aria-labelledby"]}
              className={cn(
                "row-start-3 my-[var(--hui-select-padding)] min-h-0 overflow-y-auto overscroll-contain px-[var(--hui-select-padding)] empty:my-0",
                // Keep the insets outside the scrollport so neighboring rows
                // can't peek through. Fit full lines below the field and borders.
                "[--select-row:max(var(--hui-density-item-min-height,0px),calc(1lh+2*var(--hui-density-item-padding-block,var(--hui-space-3))))]",
                "[--select-space:calc(var(--select-height)-1lh-1.25rem-3px-2*var(--hui-select-padding))]",
                "max-h-[max(var(--select-row),round(down,var(--select-space),var(--select-row)))]"
              )}
              data-slot="select-list"
            >
              {children}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    )
  }

  return (
    <SelectPrimitive.Portal ref={portalRef}>
      <SelectPrimitive.Positioner
        positionMethod={positionMethod}
        sticky={sticky}
        sideOffset={sideOffset}
        side={side}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-[var(--hui-z-index-portal)]"
        data-slot="select-positioner"
      >
        <SelectPrimitive.Popup
          className={contentClassName}
          data-multiselectable={multiple ? true : undefined}
          data-hui=""
          data-slot="select-content"
          data-density={density}
          {...props}
        >
          <SelectPrimitive.List
            className="p-[var(--hui-select-padding)]"
            data-slot="select-list"
            tabIndex={hasSelection ? undefined : 0}
          >
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

SelectContent.displayName = "Select.Content"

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

type SelectItemProps = SelectPrimitive.Item.Props & {
  leadingIcon?: React.ReactNode
}

function SelectItem({
  className,
  children,
  value: providedValue,
  leadingIcon,
  disabled,
  ...props
}: SelectItemProps) {
  const value = providedValue == null ? "" : String(providedValue)
  const primitiveValue = providedValue == null ? null : value
  const {
    registerItem,
    unregisterItem,
    autocomplete,
    matches,
    multiple,
  } = useSelectContext()

  React.useLayoutEffect(() => {
    registerItem({ leadingIcon, children, value })
    return () => unregisterItem(value)
  }, [children, leadingIcon, registerItem, unregisterItem, value])

  // Registered labels stay available to the trigger. Filtered options must
  // leave the list so the search input can't point at an invisible option.
  if (matches && !matches.has(value)) {
    return null
  }

  const element =
    typeof children === "string" ? (
      <>
        {leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)]"
            data-slot="select-item-icon"
          >
            {leadingIcon}
          </span>
        )}
        <span data-slot="select-item-text">{children}</span>
      </>
    ) : (
      children
    )

  const itemClassName = cn(
    "relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] whitespace-normal outline-none [word-break:break-word] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer data-highlighted:bg-[var(--hui-color-background-overlay-hover)]",
    className
  )
  const renderItem = (
    renderProps: React.HTMLAttributes<HTMLDivElement>,
    state: { selected: boolean }
  ) => (
    <div {...renderProps}>
      {multiple && (
        // Selection belongs to the option. A nested checkbox creates a second focus target.
        <span
          aria-hidden="true"
          data-slot="select-item-indicator"
          data-checked={state.selected ? "" : undefined}
          className={cn(checkboxVariants(), "pointer-events-none text-[var(--hui-color-foreground-accent-emphasis)]")}
        >
          {state.selected && <CheckIcon className="size-3.5" strokeWidth={2.5} />}
        </span>
      )}
      {element}
      {!multiple && state.selected && (
        <CheckIcon
          aria-hidden="true"
          className="ms-auto size-4 shrink-0 text-[var(--hui-accent-11)]"
          strokeWidth={2.25}
        />
      )}
    </div>
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Item
        value={primitiveValue}
        className={itemClassName}
        data-slot="select-item"
        disabled={disabled}
        {...props}
        render={renderItem}
      />
    )
  }

  return (
    <SelectPrimitive.Item
      value={primitiveValue}
      className={itemClassName}
      data-slot="select-item"
      disabled={disabled}
      {...props}
      render={renderItem}
    />
  )
}

SelectItem.displayName = "Select.Item"

type SelectGroupProps = SelectPrimitive.Group.Props

function SelectGroup({ className, children, ...props }: SelectGroupProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return <>{children}</>

  const GroupPrimitive = autocomplete
    ? ComboboxPrimitive.Group
    : SelectPrimitive.Group

  return (
    <GroupPrimitive
      className={className}
      data-slot="select-group"
      {...props}
    >
      {children}
    </GroupPrimitive>
  )
}

SelectGroup.displayName = "Select.Group"

type SelectLabelProps = SelectPrimitive.GroupLabel.Props

function SelectLabel({ className, ...props }: SelectLabelProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const LabelPrimitive = autocomplete
    ? ComboboxPrimitive.GroupLabel
    : SelectPrimitive.GroupLabel

  return (
    <LabelPrimitive
      className={cn(
        "px-2.5 pt-2 pb-1 [font-size:var(--hui-font-size-control-xs,12px)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] text-[var(--hui-color-foreground-base-secondary)]",
        className
      )}
      data-slot="select-label"
      {...props}
    />
  )
}

SelectLabel.displayName = "Select.Label"

type SelectSeparatorProps = SelectPrimitive.Separator.Props

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const SeparatorPrimitive = autocomplete
    ? ComboboxPrimitive.Separator
    : SelectPrimitive.Separator

  return (
    <SeparatorPrimitive
      className={cn(
        "my-1.5 h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] mx-1.5",
        className
      )}
      data-slot="select-separator"
      aria-hidden="true"
      {...props}
    />
  )
}

SelectSeparator.displayName = "Select.Separator"

const Select = Object.assign(SelectRoot, {
  Group: SelectGroup,
  Value: SelectValue,
  ScrollUpArrow: SelectPrimitive.ScrollUpArrow,
  ScrollDownArrow: SelectPrimitive.ScrollDownArrow,
  List: SelectPrimitive.List,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
  Separator: SelectSeparator,
  Label: SelectLabel,
})

const SelectPopup = SelectContent
const SelectGroupLabel = SelectLabel

export {
  Select,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectPopup,
  SelectItem,
  SelectGroup,
  SelectLabel,
  SelectGroupLabel,
  SelectSeparator,
  selectTriggerVariants,
  type ItemType,
  type SelectContentProps,
  type SelectItemProps,
  type SelectRootProps,
  type SelectTriggerProps,
  type SelectValueProps,
}
