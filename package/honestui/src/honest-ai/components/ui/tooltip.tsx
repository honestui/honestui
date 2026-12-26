"use client"

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

import { cn } from "../../lib/utils.js"

const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipPopup({
  className,
  arrowClassName,
  align = "center",
  sideOffset,
  side = "top",
  showArrow = true,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & {
  align?: TooltipPrimitive.Positioner.Props["align"]
  side?: TooltipPrimitive.Positioner.Props["side"]
  sideOffset?: TooltipPrimitive.Positioner.Props["sideOffset"]
  arrowClassName?: string
  showArrow?: boolean
}) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        data-slot="tooltip-positioner"
        className="z-[var(--hui-z-index-portal)]"
        // The arrow needs room between the trigger and the popup.
        sideOffset={sideOffset ?? (showArrow ? 9 : 6)}
        align={align}
        side={side}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "[overflow-wrap:anywhere] text-pretty relative box-border w-fit max-w-[min(20rem,var(--available-width))] origin-(--transform-origin) rounded-[calc(var(--hui-radius-2)-2px)] bg-[var(--hui-color-background-neutral-emphasis)] px-2.5 py-1.5 text-[var(--hui-color-foreground-base-emphasis)] shadow-[var(--hui-shadow-soft,var(--hui-shadow-feather))] [font-size:var(--hui-font-size-control-sm,13px)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.96] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-press)] motion-safe:data-starting-style:scale-[0.96] data-instant:[transition:none]! forced-colors:border forced-colors:border-[CanvasText]",
            className
          )}
          {...props}
        >
          {children}
          {/* Inside the popup so the arrow fades and moves with it. */}
          {showArrow && <TooltipArrow className={arrowClassName} />}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

function TooltipArrow({
  className,
  children,
  ...props
}: TooltipPrimitive.Arrow.Props) {
  return (
    <TooltipPrimitive.Arrow
      data-slot="tooltip-arrow"
      className={cn(
        "flex data-[side=top]:bottom-[-5px] data-[side=bottom]:top-[-5px] data-[side=bottom]:rotate-180 data-[side=left]:right-[-8px] data-[side=left]:-rotate-90 data-[side=inline-start]:right-[-8px] data-[side=inline-start]:-rotate-90 data-[side=right]:left-[-8px] data-[side=right]:rotate-90 data-[side=inline-end]:left-[-8px] data-[side=inline-end]:rotate-90 [&_svg]:text-[var(--hui-color-background-neutral-emphasis)]",
        className
      )}
      {...props}
    >
      {children ?? (
        // A rounded tip, one pixel deeper than it looks so it never leaves a
        // seam where it meets the popup.
        <svg width="12" height="6" viewBox="0 0 12 6" aria-hidden="true">
          <path d="M0 0H12L7.06 4.94a1.5 1.5 0 0 1-2.12 0Z" fill="currentColor" />
        </svg>
      )}
    </TooltipPrimitive.Arrow>
  )
}

export {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipArrow,
  TooltipPopup,
  TooltipPopup as TooltipContent,
}
