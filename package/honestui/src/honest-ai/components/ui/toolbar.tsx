"use client"

import type * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"

import { cn } from "../../lib/utils.js"

function Toolbar({
  className,
  ...props
}: ToolbarPrimitive.Root.Props & React.RefAttributes<HTMLDivElement>) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={cn(
        "flex items-center gap-[calc(var(--hui-density-group-gap,var(--hui-space-1))+2px)] max-w-full overflow-x-auto overflow-y-clip rounded-[calc(var(--hui-radius-2)+var(--hui-density-group-gap,var(--hui-space-1)))] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] p-[var(--hui-density-group-gap,var(--hui-space-1))] data-[orientation=vertical]:flex-col data-[orientation=vertical]:[&_[data-slot=toolbar-button]]:w-full data-[orientation=vertical]:[&_[data-slot=toolbar-group]]:flex-col [&>*]:shrink-0 [&>*]:border-0 [scrollbar-width:none]",
        className
      )}
      {...props}
    />
  )
}

// A composed Button, Toggle or Input owns its appearance. Bare primitive
// children still need a readable label, hit target and keyboard focus.
const toolbarAction =
  "inline-flex min-h-[var(--hui-control-height-sm,28px)] shrink-0 items-center justify-center gap-1.5 rounded-[calc(var(--hui-radius-2)-3px)] px-2.5 py-1 whitespace-nowrap text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-medium)] [line-height:var(--hui-line-height-regular)] cursor-pointer outline-none motion-safe:[transition:var(--hui-transition-interactive)] not-data-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&_svg]:size-4"

function ToolbarButton({ className, ...props }: ToolbarPrimitive.Button.Props) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={cn(!props.render && toolbarAction, className)}
      {...props}
    />
  )
}

function ToolbarLink({ className, ...props }: ToolbarPrimitive.Link.Props) {
  return (
    <ToolbarPrimitive.Link
      data-slot="toolbar-link"
      className={cn(!props.render && toolbarAction, !props.render && "text-[var(--hui-color-foreground-accent-primary)]", className)}
      {...props}
    />
  )
}

function ToolbarInput({ className, ...props }: ToolbarPrimitive.Input.Props) {
  return (
    <ToolbarPrimitive.Input
      data-slot="toolbar-input"
      className={cn(
        !props.render && "h-[var(--hui-control-height-sm,28px)] w-20 min-w-16 rounded-[calc(var(--hui-radius-2)-3px)] bg-[var(--hui-color-background-field)] px-2 text-[var(--hui-color-foreground-base-primary)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] shadow-[inset_0_0_0_1px_var(--hui-color-border-field)] outline-none [font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-control-sm,13px))] focus:[outline:var(--hui-focus-ring)] focus:-outline-offset-2 data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))]",
        className
      )}
      {...props}
    />
  )
}

function ToolbarGroup({ className, ...props }: ToolbarPrimitive.Group.Props) {
  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      className={cn(
        "flex items-center gap-[var(--hui-density-group-gap,var(--hui-space-1))] bg-transparent p-0 [&>*]:border-0",
        className
      )}
      {...props}
    />
  )
}

function ToolbarSeparator({
  className,
  ...props
}: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        "shrink-0 bg-[var(--hui-color-border-base-primary)] data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-[calc(100%-var(--hui-space-3))] data-[orientation=vertical]:h-[var(--hui-space-5)] data-[orientation=vertical]:w-[0.5px]",
        className
      )}
      {...props}
    />
  )
}

export {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarButton,
  ToolbarLink,
  ToolbarInput,
}
