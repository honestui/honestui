"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Check as CheckIcon, ChevronRight as ChevronRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { useDensity } from "@/registry/default/ui/density"

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 6,
  anchor,
  positionMethod,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "anchor" | "positionMethod" | "side" | "sideOffset"
  >) {
  const density = useDensity()

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-[var(--hui-z-index-portal)] outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        anchor={anchor}
        positionMethod={positionMethod}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          data-density={density}
          className={cn("z-[var(--hui-z-index-portal)] max-h-(--available-height) min-w-[min(var(--available-width,100vw),max(var(--anchor-width,0px),11.25rem))] max-w-(--available-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-[var(--hui-space-2)] rounded-[var(--hui-radius-popup,var(--hui-radius-3))] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-press)] data-instant:[transition:none]! motion-safe:data-starting-style:scale-[0.97]", className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-2.5 pt-2 pb-1 [font-size:var(--hui-font-size-control-xs,12px)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] text-[var(--hui-color-foreground-base-secondary)] data-inset:ps-[34px]",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-pointer items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] px-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] data-[variant=destructive]:data-highlighted:text-[var(--hui-color-foreground-danger-primary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:[&_svg]:text-[var(--hui-color-foreground-danger-primary)]",
        className
      )}
      {...props}
    />
  )
}

/** A menu item that navigates. Pass `href`, or `render` for a router link. */
function DropdownMenuLinkItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.LinkItem.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="dropdown-menu-link-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-pointer no-underline items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] px-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] data-[variant=destructive]:data-highlighted:text-[var(--hui-color-foreground-danger-primary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:[&_svg]:text-[var(--hui-color-foreground-danger-primary)]",
        className
      )}
      {...props}
    />
  )
}

/** The switch drawn at the end of a checkbox item. The item itself is the control. */
function MenuSwitch() {
  return (
    <span
      aria-hidden="true"
      data-slot="menu-switch"
      className="pointer-events-none ms-auto inline-flex h-4 w-[26px] shrink-0 items-center rounded-[var(--hui-radius-full)] bg-[var(--hui-neutral-9)] shadow-[var(--hui-shadow-rail)] group-data-disabled/menu-switch-item:shadow-none p-[2px] group-data-checked/menu-switch-item:bg-[var(--hui-color-background-accent-emphasis)] group-data-disabled/menu-switch-item:opacity-50 motion-safe:[transition:background-color_var(--hui-duration-normal)_var(--hui-ease-out)]"
    >
      <span className="block size-3 rounded-[var(--hui-radius-full)] bg-white shadow-[var(--hui-shadow-thumb,var(--hui-shadow-feather))] group-data-checked/menu-switch-item:translate-x-2.5 group-data-checked/menu-switch-item:bg-[var(--hui-color-foreground-accent-emphasis)] rtl:group-data-checked/menu-switch-item:-translate-x-2.5 motion-safe:[transition:translate_var(--hui-duration-normal)_var(--hui-ease-out)]" />
    </span>
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-pointer items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] px-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-popup-open:bg-[var(--hui-color-background-overlay-hover)] data-popup-open:text-[var(--hui-color-foreground-base-primary)] [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -4,
  side = "inline-end",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("w-auto min-w-[96px]", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
  /** `switch` shows the state as a switch at the end instead of a check mark. */
  variant?: "default" | "switch"
}) {
  if (variant === "switch") {
    return (
      <MenuPrimitive.CheckboxItem
        data-slot="dropdown-menu-checkbox-item"
        data-variant="switch"
        data-inset={inset}
        className={cn(
          "group/menu-switch-item relative flex cursor-pointer items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] px-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] data-[variant=destructive]:data-highlighted:text-[var(--hui-color-foreground-danger-primary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:[&_svg]:text-[var(--hui-color-foreground-danger-primary)]",
          className
        )}
        checked={checked}
        {...props}
      >
        {children}
        <MenuSwitch />
      </MenuPrimitive.CheckboxItem>
    )
  }

  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-pointer items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] ps-[34px] pe-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute start-2.5 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-pointer items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] ps-[34px] pe-2.5 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] outline-hidden select-none data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] data-inset:ps-[34px] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute start-2.5 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("my-1.5 h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] mx-1.5", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto ps-[var(--hui-space-4)] shrink-0 whitespace-nowrap tabular-nums [unicode-bidi:plaintext] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:0.015em] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
