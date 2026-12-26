"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Check as CheckIcon, ChevronRight as ChevronRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { MenuPortalOutlet, MenuPortalScope, usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"
import { useDensity } from "@/registry/default/ui/density"

const Menu = MenuPrimitive.Root

const MenuPortal = MenuPrimitive.Portal

function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  // No injected className: Base UI merges props before it unwraps a server
  // component's lazy render element, so a className here would replace the
  // rendered element's own classes. Button styles its open state instead.
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

function MenuPopup({
  className,
  sideOffset = 6,
  positionMethod,
  sticky,
  side,
  align = "center",
  alignOffset = 0,
  anchor,
  ...props
}: MenuPrimitive.Popup.Props & {
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Position against another element, a ref or a virtual point instead of the trigger. */
  anchor?: MenuPrimitive.Positioner.Props["anchor"]
  /** Use fixed positioning for a trigger in a fixed panel or toolbar. */
  positionMethod?: MenuPrimitive.Positioner.Props["positionMethod"]
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  /** Keep the popup visible if its trigger scrolls out of the viewport. */
  sticky?: MenuPrimitive.Positioner.Props["sticky"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  const density = useDensity()

  const portalRef = usePopupAccessibility()
  return (
    <MenuPortalOutlet>
      <MenuPrimitive.Portal ref={portalRef}>
        <MenuPrimitive.Positioner
          positionMethod={positionMethod}
          sticky={sticky}
          data-slot="menu-positioner"
          className="z-[var(--hui-z-index-portal)]"
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          anchor={anchor}
        >
          <MenuPortalScope>
            <MenuPrimitive.Popup
              data-slot="menu-popup"
              tabIndex={0}
              data-density={density}
              className={cn(
                "box-border max-h-(--available-height) min-w-[min(var(--available-width,100vw),max(var(--anchor-width,0px),11.25rem))] max-w-(--available-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-[var(--hui-space-2)] rounded-[var(--hui-radius-popup,var(--hui-radius-3))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] focus:outline-none focus-visible:outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-press)] data-instant:[transition:none]! motion-safe:data-starting-style:scale-[0.97] will-change-[opacity]",
                className
              )}
              {...props}
            />
          </MenuPortalScope>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPortalOutlet>
  )
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

function MenuItem({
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
      data-slot="menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-[34px] data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

/** A menu item that navigates. Pass `href`, or `render` for a router link. */
function MenuLinkItem({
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
      data-slot="menu-link-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] text-inherit no-underline outline-none select-none [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-[34px] data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[color-mix(in_oklab,var(--hui-danger-9)_12%,transparent)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-highlighted:[&_svg]:text-[var(--hui-color-foreground-base-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg:not([class*='size-'])]:size-4",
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

function MenuCheckboxItem({
  className,
  children,
  checked,
  variant = "default",
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  /** `switch` shows the state as a switch at the end instead of a check mark. */
  variant?: "default" | "switch"
}) {
  if (variant === "switch") {
    return (
      <MenuPrimitive.CheckboxItem
        data-slot="menu-checkbox-item"
        data-variant="switch"
        className={cn(
          "group/menu-switch-item relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] [&_svg:not([class*='size-'])]:size-4",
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
      data-slot="menu-checkbox-item"
      className={cn(
        "relative grid grid-cols-[1rem_minmax(0,1fr)] items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]" />
      </MenuPrimitive.CheckboxItemIndicator>
      <span className="col-start-2 flex min-w-0 items-center gap-[var(--hui-space-3)]">{children}</span>
    </MenuPrimitive.CheckboxItem>
  )
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(
        "relative grid grid-cols-[1rem_minmax(0,1fr)] items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]" />
      </MenuPrimitive.RadioItemIndicator>
      <span className="col-start-2 flex min-w-0 items-center gap-[var(--hui-space-3)]">{children}</span>
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroupLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      data-inset={inset}
      className={cn(
        "px-2.5 pt-2 pb-1 [font-size:var(--hui-font-size-control-xs,12px)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] text-[var(--hui-color-foreground-base-secondary)] data-inset:ps-[34px]",
        className
      )}
      {...props}
    />
  )
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn(
        "my-1.5 h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] mx-1.5",
        className
      )}
      {...props}
    />
  )
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn(
        "ms-auto ps-[var(--hui-space-4)] shrink-0 whitespace-nowrap tabular-nums [unicode-bidi:plaintext] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:0.015em] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menu-sub" {...props} />
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "relative flex items-center [font-weight:var(--hui-font-weight-item,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-control)] min-h-[var(--hui-density-item-min-height,0px)] [overflow-wrap:anywhere] gap-[var(--hui-space-3)] px-2.5 py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] data-highlighted:cursor-pointer rounded-[var(--hui-radius-popup-item,var(--hui-radius-item,var(--hui-radius-2)))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-popup-open:cursor-pointer data-popup-open:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-[34px] [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function MenuSubPopup({
  className,
  sideOffset = 0,
  alignOffset = -4,
  align = "start",
  ...props
}: MenuPrimitive.Popup.Props & {
  side?: MenuPrimitive.Positioner.Props["side"]
  positionMethod?: MenuPrimitive.Positioner.Props["positionMethod"]
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  return (
    <MenuPopup
      className={className}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      data-slot="menu-sub-content"
      {...props}
    />
  )
}

export {
  Menu,
  Menu as DropdownMenu,
  MenuPortal,
  MenuPortal as DropdownMenuPortal,
  MenuTrigger,
  MenuTrigger as DropdownMenuTrigger,
  MenuPopup,
  MenuPopup as DropdownMenuContent,
  MenuGroup,
  MenuGroup as DropdownMenuGroup,
  MenuItem,
  MenuItem as DropdownMenuItem,
  MenuLinkItem,
  MenuLinkItem as DropdownMenuLinkItem,
  MenuCheckboxItem,
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuGroupLabel,
  MenuGroupLabel as DropdownMenuLabel,
  MenuSeparator,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut,
  MenuShortcut as DropdownMenuShortcut,
  MenuSub,
  MenuSub as DropdownMenuSub,
  MenuSubTrigger,
  MenuSubTrigger as DropdownMenuSubTrigger,
  MenuSubPopup,
  MenuSubPopup as DropdownMenuSubContent,
}
