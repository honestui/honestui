"use client"

import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu"
import { useDirection } from "@base-ui/react/direction-provider"
import { Check as CheckIcon, ChevronRight as ChevronRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { MenuPortalOutlet, MenuPortalScope, usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"
import { useDensity } from "@/registry/default/ui/density"

type AutocompleteMode = "auto" | "manual"

type ContextMenuContextValue = {
  autocomplete: boolean
  autocompleteMode: AutocompleteMode
  inputRef: React.RefObject<HTMLInputElement | null>
  inputValue: string
  isInitialRenderRef: React.RefObject<boolean>
  onInputValueChange: (value: string) => void
  parent?: ContextMenuContextValue
  shouldFilter: boolean
}

const ContextMenuContext = React.createContext<ContextMenuContextValue | null>(
  null
)

function useContextMenuContext() {
  const context = React.useContext(ContextMenuContext)

  if (!context) {
    throw new Error("Context menu parts must be used within ContextMenu")
  }

  return context
}

function getTextContent(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }

  if (Array.isArray(node)) {
    return node.map(getTextContent).join(" ")
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getTextContent(node.props.children)
  }

  return ""
}

function matchesSearch(
  value: string | undefined,
  children: React.ReactNode,
  query: string
) {
  const normalizedQuery = query.trim().toLocaleLowerCase()

  if (!normalizedQuery) return true

  return (value ?? getTextContent(children))
    .toLocaleLowerCase()
    .includes(normalizedQuery)
}

function dispatchKeyboardEvent(element: Element, key: string) {
  element.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key,
    })
  )
}

function isSubmenuTrigger(element: Element) {
  return element.matches('[data-slot="context-menu-subtrigger"]')
}

function isSubmenuOpen(element: Element) {
  return element.hasAttribute("data-popup-open")
}

interface NormalContextMenuRootProps
  extends ContextMenuPrimitive.Root.Props {
  autocomplete?: false
  autocompleteMode?: never
  defaultInputValue?: never
  inputValue?: never
  onInputValueChange?: never
}

interface AutocompleteContextMenuRootProps
  extends ContextMenuPrimitive.Root.Props {
  autocomplete: true
  autocompleteMode?: AutocompleteMode
  defaultInputValue?: string
  inputValue?: string
  onInputValueChange?: (value: string) => void
}

type ContextMenuRootProps =
  | NormalContextMenuRootProps
  | AutocompleteContextMenuRootProps

function ContextMenu({
  autocomplete = false,
  autocompleteMode = "auto",
  inputValue: controlledInputValue,
  onInputValueChange,
  defaultInputValue = "",
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  ...props
}: ContextMenuRootProps) {
  const [uncontrolledInputValue, setUncontrolledInputValue] =
    React.useState(defaultInputValue)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const isInitialRenderRef = React.useRef(true)
  const inputValue = controlledInputValue ?? uncontrolledInputValue
  const open = controlledOpen ?? uncontrolledOpen

  const setInputValue = React.useCallback(
    (value: string) => {
      if (controlledInputValue === undefined) {
        setUncontrolledInputValue(value)
      }
      onInputValueChange?.(value)
    },
    [controlledInputValue, onInputValueChange]
  )

  const handleOpenChange = React.useCallback<
    NonNullable<ContextMenuPrimitive.Root.Props["onOpenChange"]>
  >(
    (nextOpen, eventDetails) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(nextOpen)
      }

      if (!nextOpen && autocomplete) {
        setInputValue("")
        isInitialRenderRef.current = true
      }

      onOpenChange?.(nextOpen, eventDetails)
    },
    [autocomplete, controlledOpen, onOpenChange, setInputValue]
  )

  const context = React.useMemo<ContextMenuContextValue>(
    () => ({
      autocomplete,
      autocompleteMode,
      inputRef,
      inputValue,
      isInitialRenderRef,
      onInputValueChange: setInputValue,
      shouldFilter: autocomplete && autocompleteMode === "auto",
    }),
    [autocomplete, autocompleteMode, inputValue, setInputValue]
  )

  return (
    <ContextMenuContext.Provider value={context}>
      <ContextMenuPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        loopFocus={false}
        {...props}
      />
    </ContextMenuContext.Provider>
  )
}
interface NormalContextMenuSubProps
  extends ContextMenuPrimitive.SubmenuRoot.Props {
  autocomplete?: false
  autocompleteMode?: never
  defaultInputValue?: never
  inputValue?: never
  onInputValueChange?: never
}

interface AutocompleteContextMenuSubProps
  extends ContextMenuPrimitive.SubmenuRoot.Props {
  autocomplete: true
  autocompleteMode?: AutocompleteMode
  defaultInputValue?: string
  inputValue?: string
  onInputValueChange?: (value: string) => void
}

type ContextMenuSubProps =
  | NormalContextMenuSubProps
  | AutocompleteContextMenuSubProps

function ContextMenuSub({
  autocomplete = false,
  autocompleteMode = "auto",
  inputValue: controlledInputValue,
  onInputValueChange,
  defaultInputValue = "",
  open: controlledOpen,
  onOpenChange,
  defaultOpen = false,
  ...props
}: ContextMenuSubProps) {
  const parent = useContextMenuContext()
  const [uncontrolledInputValue, setUncontrolledInputValue] =
    React.useState(defaultInputValue)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const isInitialRenderRef = React.useRef(true)
  const inputValue = controlledInputValue ?? uncontrolledInputValue
  const open = controlledOpen ?? uncontrolledOpen

  const setInputValue = React.useCallback(
    (value: string) => {
      if (controlledInputValue === undefined) {
        setUncontrolledInputValue(value)
      }
      onInputValueChange?.(value)
    },
    [controlledInputValue, onInputValueChange]
  )

  const handleOpenChange = React.useCallback<
    NonNullable<ContextMenuPrimitive.SubmenuRoot.Props["onOpenChange"]>
  >(
    (nextOpen, eventDetails) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(nextOpen)
      }

      if (!nextOpen && autocomplete) {
        setInputValue("")
        isInitialRenderRef.current = true
      }

      onOpenChange?.(nextOpen, eventDetails)
    },
    [autocomplete, controlledOpen, onOpenChange, setInputValue]
  )

  const context = React.useMemo<ContextMenuContextValue>(
    () => ({
      autocomplete,
      autocompleteMode,
      inputRef,
      inputValue,
      isInitialRenderRef,
      onInputValueChange: setInputValue,
      parent,
      shouldFilter: autocomplete && autocompleteMode === "auto",
    }),
    [
      autocomplete,
      autocompleteMode,
      inputValue,
      parent,
      setInputValue,
    ]
  )

  return (
    <ContextMenuContext.Provider value={context}>
      <ContextMenuPrimitive.SubmenuRoot
        open={open}
        onOpenChange={handleOpenChange}
        loopFocus={false}
        {...props}
      />
    </ContextMenuContext.Provider>
  )
}
type ContextMenuTriggerProps = ContextMenuPrimitive.Trigger.Props

function ContextMenuTrigger({
  className,
  onKeyDown,
  ...props
}: ContextMenuTriggerProps) {
  const direction = useDirection()

  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (
          event.defaultPrevented || event.baseUIHandlerPrevented ||
          event.altKey || event.ctrlKey || event.metaKey ||
          !(event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))
        ) return

        // Some platforms never send a contextmenu event for Shift+F10.
        // Reuse the pointer path, anchored to the focused row or control.
        const target = event.target
        if (!(target instanceof Element) || !event.currentTarget.contains(target)) return
        const rect = target.getBoundingClientRect()
        const handled = !target.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            button: 2,
            clientX: direction === "rtl" ? rect.right : rect.left,
            clientY: rect.bottom,
          })
        )
        if (handled) event.preventDefault()
      }}
      className={cn(
        "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
        className
      )}
      {...props}
    />
  )
}
type ContextMenuCellProps = React.ComponentProps<"div"> & {
  inset?: boolean
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  variant?: "default" | "destructive"
}

function ContextMenuCell({
  children,
  className,
  inset,
  leadingIcon,
  trailingIcon,
  variant = "default",
  ...props
}: ContextMenuCellProps) {
  return (
    <div
      data-inset={inset || undefined}
      data-variant={variant}
      className={cn(
        "relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-[34px] data-popup-open:cursor-pointer data-popup-open:bg-[var(--hui-color-background-overlay-hover)] data-[variant=destructive]:not-data-disabled:not-aria-disabled:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:not-data-disabled:not-aria-disabled:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {leadingIcon ? <span className="inline-flex shrink-0" aria-hidden="true">{leadingIcon}</span> : null}
      {children}
      {trailingIcon ? (
        <span className="ms-auto inline-flex shrink-0 ps-[var(--hui-space-4)] tabular-nums text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]" aria-hidden="true">
          {trailingIcon}
        </span>
      ) : null}
    </div>
  )
}

type ContextMenuItemProps = ContextMenuPrimitive.Item.Props & {
  inset?: boolean
  leadingIcon?: React.ReactNode
  trailingIcon?: React.ReactNode
  value?: string
  variant?: "default" | "destructive"
}

function ContextMenuItem({
  children,
  value,
  leadingIcon,
  trailingIcon,
  inset,
  variant,
  render,
  ...props
}: ContextMenuItemProps) {
  const { autocomplete, inputValue, shouldFilter } = useContextMenuContext()

  if (shouldFilter && !matchesSearch(value, children, inputValue)) {
    return null
  }

  const cell =
    render ?? (
      <ContextMenuCell
        inset={inset}
        leadingIcon={leadingIcon}
        trailingIcon={trailingIcon}
        variant={variant}
      />
    )

  if (autocomplete) {
    return (
      <AutocompletePrimitive.Item
        data-slot="context-menu-item"
        value={value ?? getTextContent(children)}
        render={<ContextMenuPrimitive.Item render={cell} />}
        {...props}
      >
        {children}
      </AutocompletePrimitive.Item>
    )
  }

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      render={cell}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.Item>
  )
}

type ContextMenuCheckboxItemProps = ContextMenuPrimitive.CheckboxItem.Props & {
  trailingIcon?: React.ReactNode
  value?: string
}

function ContextMenuCheckboxItem({
  children,
  value,
  trailingIcon,
  render,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: ContextMenuCheckboxItemProps) {
  const { autocomplete, inputValue, shouldFilter } = useContextMenuContext()

  if (shouldFilter && !matchesSearch(value, children, inputValue)) {
    return null
  }

  const item = (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      render={render ?? <ContextMenuCell trailingIcon={trailingIcon} />}
      {...props}
    >
      <ContextMenuIndicatorSlot>
        <ContextMenuPrimitive.CheckboxItemIndicator className="inline-flex">
          <CheckIcon />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </ContextMenuIndicatorSlot>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )

  if (!autocomplete) return item

  return (
    <AutocompletePrimitive.Item
      value={value ?? getTextContent(children)}
      disabled={props.disabled}
      render={item}
    />
  )
}

type ContextMenuRadioGroupProps = ContextMenuPrimitive.RadioGroup.Props

function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  )
}

type ContextMenuRadioItemProps = ContextMenuPrimitive.RadioItem.Props & {
  trailingIcon?: React.ReactNode
  /** Text matched by search. Defaults to the item's own text. */
  searchValue?: string
}

function ContextMenuRadioItem({
  children,
  value,
  searchValue,
  trailingIcon,
  render,
  ...props
}: ContextMenuRadioItemProps) {
  const { autocomplete, inputValue, shouldFilter } = useContextMenuContext()

  if (shouldFilter && !matchesSearch(searchValue, children, inputValue)) {
    return null
  }

  const item = (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      value={value}
      render={render ?? <ContextMenuCell trailingIcon={trailingIcon} />}
      {...props}
    >
      <ContextMenuIndicatorSlot>
        <ContextMenuPrimitive.RadioItemIndicator className="inline-flex">
          <CheckIcon />
        </ContextMenuPrimitive.RadioItemIndicator>
      </ContextMenuIndicatorSlot>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )

  if (!autocomplete) return item

  return (
    <AutocompletePrimitive.Item
      value={searchValue ?? getTextContent(children)}
      disabled={props.disabled}
      render={item}
    />
  )
}

/** Keeps labels aligned whether or not the item is checked. */
function ContextMenuIndicatorSlot({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      {children}
    </span>
  )
}

function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "ms-auto ps-[var(--hui-space-4)] shrink-0 whitespace-nowrap tabular-nums [unicode-bidi:plaintext] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:0.015em] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

type ContextMenuSubTriggerProps =
  ContextMenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean
    leadingIcon?: React.ReactNode
    trailingIcon?: React.ReactNode
    value?: string
  }

function ContextMenuSubTrigger({
  children,
  value,
  trailingIcon,
  leadingIcon,
  inset,
  ...props
}: ContextMenuSubTriggerProps) {
  const { inputRef, parent } = useContextMenuContext()

  if (
    parent?.shouldFilter &&
    !matchesSearch(value, children, parent.inputValue)
  ) {
    return null
  }

  const cell = (
    <ContextMenuCell
      className={trailingIcon === undefined ? "rtl:[&>span:last-child>svg]:rotate-180" : undefined}
      inset={inset}
      leadingIcon={leadingIcon}
      trailingIcon={trailingIcon === undefined ? <ChevronRightIcon /> : trailingIcon}
    />
  )

  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-subtrigger"
      render={
        parent?.autocomplete ? (
          <AutocompletePrimitive.Item
            value={value ?? getTextContent(children)}
            render={cell}
            onPointerEnter={(event) => {
              if (document.activeElement !== parent.inputRef.current) {
                parent.inputRef.current?.focus()
              }
              props.onPointerEnter?.(event)
            }}
            onKeyDown={(event) => {
              requestAnimationFrame(() => inputRef.current?.focus())
              props.onKeyDown?.(event)
            }}
          />
        ) : (
          cell
        )
      }
      role={parent?.autocomplete ? "option" : "menuitem"}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}
type ContextMenuGroupProps = ContextMenuPrimitive.Group.Props

function ContextMenuGroup({ children, ...props }: ContextMenuGroupProps) {
  const { shouldFilter } = useContextMenuContext()

  if (shouldFilter) return <>{children}</>

  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props}>
      {children}
    </ContextMenuPrimitive.Group>
  )
}
type ContextMenuLabelProps = ContextMenuPrimitive.GroupLabel.Props

function ContextMenuLabel({ className, ...props }: ContextMenuLabelProps) {
  const { shouldFilter } = useContextMenuContext()

  if (shouldFilter) return null

  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      className={cn(
        "px-2.5 pt-2 pb-1 [font-size:var(--hui-font-size-control-xs,12px)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] text-[var(--hui-color-foreground-base-secondary)]",
        className
      )}
      {...props}
    />
  )
}
type ContextMenuSeparatorProps = ContextMenuPrimitive.Separator.Props

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuSeparatorProps) {
  const { shouldFilter } = useContextMenuContext()

  if (shouldFilter) return null

  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn(
        "my-1.5 h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] mx-1.5",
        className
      )}
      {...props}
    />
  )
}
function ContextMenuEmptyState({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="context-menu-empty-state"
      className={cn(
        "hidden p-[var(--hui-space-3)] text-center text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] only:block data-empty:block",
        className
      )}
      {...props}
    />
  )
}
type ContextMenuContentProps = ContextMenuPrimitive.Popup.Props & {
  align?: ContextMenuPrimitive.Positioner.Props["align"]
  alignOffset?: ContextMenuPrimitive.Positioner.Props["alignOffset"]
  searchLabel?: string
  searchPlaceholder?: string
  sideOffset?: ContextMenuPrimitive.Positioner.Props["sideOffset"]
}

function ContextMenuContent({
  ref,
  className,
  children,
  searchLabel = "Search menu items",
  searchPlaceholder = "Search…",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  onFocus,
  ...props
}: ContextMenuContentProps) {
  const {
    autocomplete,
    inputValue,
    inputRef,
    isInitialRenderRef,
    onInputValueChange,
    parent,
  } = useContextMenuContext()
  const density = useDensity()
  const forwardKey = useDirection() === "rtl" ? "ArrowLeft" : "ArrowRight"
  const highlightedItem = React.useRef<
    [index: number, reason: "keyboard" | "pointer" | "none"]
  >([-1, "none"])
  const listRef = React.useRef<HTMLDivElement>(null)

  const focusInput = React.useCallback(() => {
    if (document.activeElement !== inputRef.current) {
      inputRef.current?.focus()
    }
  }, [inputRef])

  const highlightFirstItem = React.useCallback(() => {
    if (!isInitialRenderRef.current) return
    isInitialRenderRef.current = false

    const item = listRef.current?.querySelector('[role="option"]')
    item?.dispatchEvent(new PointerEvent("mousemove", { bubbles: true }))
  }, [isInitialRenderRef])

  const openHighlightedSubmenu = React.useCallback(() => {
    if (highlightedItem.current[0] === -1) return

    const items = listRef.current?.querySelectorAll('[role="option"]')
    const item = items?.[highlightedItem.current[0]]

    if (item && isSubmenuTrigger(item)) {
      dispatchKeyboardEvent(item, forwardKey)
    }
  }, [forwardKey])

  const closeHighlightedSubmenu = React.useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (highlightedItem.current[0] === -1) return

      const items = listRef.current?.querySelectorAll('[role="option"]')
      const item = items?.[highlightedItem.current[0]]

      if (!item || !isSubmenuTrigger(item) || !isSubmenuOpen(item)) return

      dispatchKeyboardEvent(item, "Escape")
      event.stopPropagation()
    },
    []
  )

  const closeStaleSubmenu = React.useCallback((index: number) => {
    const items = listRef.current?.querySelectorAll('[role="option"]')
    const item = items?.[index]

    if (!item || !isSubmenuTrigger(item) || !isSubmenuOpen(item)) return

    dispatchKeyboardEvent(item, "Escape")
    item.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }))
  }, [])

  const portalRef = usePopupAccessibility()
  return (
    <MenuPortalOutlet>
      <ContextMenuPrimitive.Portal ref={portalRef}>
        <ContextMenuPrimitive.Positioner
          data-slot="context-menu-positioner"
          className="z-[var(--hui-z-index-portal)]"
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
        >
          <MenuPortalScope>
            <ContextMenuPrimitive.Popup
              ref={ref}
              data-slot="context-menu-content"
              data-density={density}
              className={cn(
                "box-border max-h-(--available-height) min-w-[min(12rem,var(--available-width,100vw))] max-w-(--available-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-[var(--hui-space-2)] rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] focus:outline-none focus-visible:outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-press)] data-instant:[transition:none]! motion-safe:data-starting-style:scale-[0.97] will-change-[opacity]",
                className
              )}
              role={autocomplete ? "dialog" : "menu"}
              {...(autocomplete && {
                "aria-label": searchLabel,
                "aria-orientation": undefined,
              })}
              onFocus={
                autocomplete || parent?.autocomplete
                  ? (event) => {
                      focusInput()
                      event.stopPropagation()
                      highlightFirstItem()
                      onFocus?.(event)
                    }
                  : onFocus
              }
              {...props}
            >
              {autocomplete ? (
                <AutocompletePrimitive.Root
                  inline
                  open
                  value={inputValue}
                  onValueChange={(value, eventDetails) => {
                    // Choosing an item must not write its name into the search
                    // field: checkbox and radio items keep the menu open.
                    if (eventDetails.reason === "item-press") return
                    onInputValueChange(value)
                  }}
                  autoHighlight={Boolean(inputValue)}
                  mode="none"
                  loopFocus={false}
                  onItemHighlighted={(_, eventDetails) => {
                    if (
                      highlightedItem.current[1] === "pointer" &&
                      eventDetails.reason === "keyboard"
                    ) {
                      closeStaleSubmenu(highlightedItem.current[0])
                    }

                    highlightedItem.current = [
                      eventDetails.index,
                      eventDetails.reason,
                    ]
                  }}
                >
                  <AutocompletePrimitive.Input
                    ref={inputRef}
                    data-slot="context-menu-search-input"
                    aria-label={searchLabel}
                    aria-expanded="true"
                    placeholder={searchPlaceholder}
                    className="-mx-[var(--hui-space-2)] -mt-[var(--hui-space-2)] mb-[var(--hui-space-2)] h-9 w-[calc(100%+2*var(--hui-space-2))] border-0 border-b-[0.5px] border-[var(--hui-color-border-overlay)] bg-transparent px-3.5 text-[var(--hui-color-foreground-base-primary)] shadow-none outline-none [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control,13px))] placeholder:text-[var(--hui-color-foreground-base-tertiary)] focus-visible:border-b-[var(--hui-color-border-accent-emphasis)] focus-visible:shadow-[inset_0_-1px_var(--hui-color-border-accent-emphasis)] focus-visible:outline-none forced-colors:focus-visible:outline forced-colors:focus-visible:outline-1 forced-colors:focus-visible:outline-offset-[-2px]"
                    onPointerEnter={focusInput}
                    onKeyDown={(event) => {
                      // Search is the dialog's only tab stop. Arrows move the active option.
                      if (event.key === "Tab") event.preventDefault()
                      if (event.key === (forwardKey === "ArrowRight" ? "ArrowLeft" : "ArrowRight")) return
                      if (event.key === "Escape") {
                        closeHighlightedSubmenu(event)
                        return
                      }
                      if (event.key === forwardKey || event.key === "Enter") {
                        openHighlightedSubmenu()
                      }
                      event.stopPropagation()
                    }}
                    tabIndex={-1}
                  />
                  <AutocompletePrimitive.List
                    ref={listRef}
                    data-slot="context-menu-search-list"
                  >
                    {children}
                  </AutocompletePrimitive.List>
                </AutocompletePrimitive.Root>
              ) : (
                children
              )}
            </ContextMenuPrimitive.Popup>
          </MenuPortalScope>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </MenuPortalOutlet>
  )
}
function ContextMenuSubContent(props: ContextMenuContentProps) {
  return <ContextMenuContent sideOffset={2} alignOffset={-4} {...props} />
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuEmptyState,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}

export type {
  AutocompleteContextMenuRootProps,
  AutocompleteContextMenuSubProps,
  ContextMenuCheckboxItemProps,
  ContextMenuContentProps,
  ContextMenuGroupProps,
  ContextMenuItemProps,
  ContextMenuLabelProps,
  ContextMenuRadioGroupProps,
  ContextMenuRadioItemProps,
  ContextMenuRootProps,
  ContextMenuSeparatorProps,
  ContextMenuSubProps,
  ContextMenuSubTriggerProps,
  ContextMenuTriggerProps,
  NormalContextMenuRootProps,
  NormalContextMenuSubProps,
}
