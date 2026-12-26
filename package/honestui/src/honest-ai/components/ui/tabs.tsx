"use client"

import * as React from "react"
import { DirectionProvider, useDirection } from "@base-ui/react/direction-provider"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { cn } from "../../lib/utils.js"

type TabsSize = "small" | "medium" | "large" | "regular"
type TabsVariant = "default" | "underline" | "standalone" | "plain"

function Tabs({
  size = "large",
  className,
  ...props
}: TabsPrimitive.Root.Props & { size?: TabsSize }) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        "flex w-full min-w-0 flex-col gap-[var(--hui-space-5)] data-[orientation=vertical]:flex-row",
        // Allow a 24px target even in compact density. One inset controls
        // the height and the concentric corners of the moving indicator.
        "[--tabs-height:var(--hui-density-control-height,36px)] [--tabs-inset:clamp(2px,calc(var(--tabs-height)/2-12px),var(--hui-segment-inset,3px))] [--tabs-radius:var(--hui-radius-2)]",
        "[--tabs-trigger-height:calc(var(--tabs-height)-2*var(--tabs-inset))] [--tabs-trigger-font-size:var(--hui-font-size-control,14px)] [--tabs-trigger-padding-inline:10px] [--tabs-icon-size:16px]",
        size === "small" &&
          "[--tabs-height:28px] [--tabs-inset:2px] [--tabs-radius:var(--hui-radius-control-sm,7px)] [--tabs-trigger-font-size:var(--hui-font-size-small)] [--tabs-trigger-padding-inline:6px] [--tabs-icon-size:14px]",
        size === "medium" &&
          "[--tabs-height:32px] [--tabs-radius:var(--hui-radius-control,9px)] [--tabs-trigger-font-size:var(--hui-font-size-control-sm,13px)] [--tabs-trigger-padding-inline:8px]",
        "pointer-coarse:[--tabs-height:var(--hui-density-touch-target,44px)]",
        className
      )}
      {...props}
    />
  )
}

// A row of tabs wider than its container scrolls sideways. Fade the edge that
// hides more tabs. With manual activation the focused tab can be different
// from the selected tab, so give keyboard focus priority.
function useTabsOverflow() {
  const [list, setList] = React.useState<HTMLElement | null>(null)
  const initialDirection = useDirection()
  const [direction, setDirection] = React.useState(initialDirection)

  React.useEffect(() => {
    if (!list) return

    const markEdges = () => {
      const hidden = list.scrollWidth - list.clientWidth
      const scrolled = Math.abs(list.scrollLeft)
      const rtl = getComputedStyle(list).direction === "rtl"
      const before = Math.min(scrolled, 24)
      const after = Math.min(Math.max(hidden - scrolled, 0), 24)
      list.toggleAttribute("data-overflowing", hidden > 1)
      list.style.setProperty("--tabs-fade-left", `${rtl ? after : before}px`)
      list.style.setProperty("--tabs-fade-right", `${rtl ? before : after}px`)
    }
    // Moves only the row. scrollIntoView would also scroll the page.
    const reveal = (behavior: ScrollBehavior) => {
      const target = list.querySelector<HTMLElement>('[role="tab"]:focus-visible')
        ?? list.querySelector<HTMLElement>('[role="tab"][data-active]')
      if (!target || list.scrollWidth - list.clientWidth <= 1) return
      const row = list.getBoundingClientRect()
      const tab = target.getBoundingClientRect()
      const clearance = Math.min(32, Math.max(0, (row.width - tab.width) / 2))
      const left = tab.left - clearance - row.left
      const right = tab.right + clearance - row.right
      if (left < 0) list.scrollBy({ left, behavior })
      else if (right > 0) list.scrollBy({ left: right, behavior })
    }
    const revealFocus = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches('[role="tab"]:focus-visible')) {
        reveal("instant")
      }
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const resizeObserver = new ResizeObserver(() => {
      reveal("instant")
      markEdges()
    })
    // A font settling or a badge changing can move the selected tab without
    // resizing the row itself.
    const watchSizes = () => {
      resizeObserver.disconnect()
      resizeObserver.observe(list)
      list.querySelectorAll('[role="tab"]').forEach((tab) => {
        resizeObserver.observe(tab, { box: "border-box" })
      })
    }
    // Mirroring a row moves the tabs without changing any of their sizes.
    // Keep the indicator and Base UI's arrow keys in the same coordinate system.
    const syncDirection = () => setDirection(getComputedStyle(list).direction === "rtl" ? "rtl" : "ltr")
    const activeObserver = new MutationObserver((changes) => {
      if (changes.some((change) => change.type === "childList")) watchSizes()
      const mirrored = changes.some((change) => change.attributeName === "dir")
      if (mirrored) syncDirection()
      reveal(mirrored || reducedMotion.matches ? "instant" : "smooth")
      markEdges()
    })

    syncDirection()
    watchSizes()
    activeObserver.observe(list, {
      attributes: true,
      attributeFilter: ["data-active", "dir"],
      childList: true,
      subtree: true,
    })
    for (let node = list.parentElement; node; node = node.parentElement) {
      activeObserver.observe(node, { attributeFilter: ["dir"] })
    }
    list.addEventListener("focusin", revealFocus)
    list.addEventListener("scroll", markEdges, { passive: true })

    return () => {
      resizeObserver.disconnect()
      activeObserver.disconnect()
      list.removeEventListener("focusin", revealFocus)
      list.removeEventListener("scroll", markEdges)
    }
  }, [list])

  return { setList, direction }
}

function TabsList({
  variant = "default",
  indicatorClassName,
  className,
  children,
  ref,
  onKeyDown,
  ...props
}: TabsPrimitive.List.Props & {
  variant?: TabsVariant
  indicatorClassName?: string
}) {
  const resolvedVariant = variant === "underline" ? "plain" : variant
  const { setList, direction } = useTabsOverflow()
  const listRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      setList(element)
      if (typeof ref === "function") return ref(element)
      if (ref) ref.current = element
    },
    [ref, setList]
  )

  const list = (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      data-variant={resolvedVariant}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // At an endpoint Base UI has no focus change to make. Don't let
        // another Home or End scroll the row away from the focused tab.
        if (
          (event.key === "Home" || event.key === "End") &&
          !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey &&
          !event.baseUIHandlerPrevented
        ) event.preventDefault()
      }}
      className={cn(
        "forced-colors:mask-none! data-overflowing:[mask-image:linear-gradient(to_right,transparent,black_var(--tabs-fade-left,0px),black_calc(100%-var(--tabs-fade-right,0px)),transparent)]",
        "relative flex w-full min-w-0 items-center gap-0.5 overflow-x-auto rounded-[var(--tabs-radius)] p-[var(--tabs-inset)] [scrollbar-width:none]",
        "data-[orientation=vertical]:w-fit data-[orientation=vertical]:max-w-[55%] data-[orientation=vertical]:shrink-0 data-[orientation=vertical]:self-start data-[orientation=vertical]:flex-col",
        resolvedVariant === "default" &&
          "bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] shadow-[var(--hui-shadow-track)] [--tabs-divider:var(--hui-color-border-overlay)]",
        resolvedVariant === "standalone" &&
          "gap-1.5 rounded-none p-0 [&>[data-slot=tabs-trigger]]:h-[var(--tabs-height)] [&>[data-slot=tabs-trigger]]:rounded-[var(--tabs-radius)] [&>[data-slot=tabs-trigger]]:border [&>[data-slot=tabs-trigger]]:border-[var(--hui-color-border-action,var(--hui-color-border-base-secondary))] [&>[data-slot=tabs-trigger][data-active]]:border-transparent [&>[data-slot=tabs-trigger][data-active]]:text-[var(--hui-color-foreground-accent-primary)]",
        resolvedVariant === "plain" &&
          "justify-start gap-2 rounded-none p-0 shadow-[inset_0_-1px_0_var(--hui-color-border-base-primary)] data-[orientation=vertical]:items-stretch data-[orientation=vertical]:gap-[var(--hui-space-1)] data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--hui-color-border-base-primary)] rtl:data-[orientation=vertical]:shadow-[inset_-1px_0_0_var(--hui-color-border-base-primary)] [&>[data-slot=tabs-trigger]]:h-[var(--tabs-height)] [&>[data-slot=tabs-trigger]]:flex-none [&>[data-slot=tabs-trigger][data-active]]:text-[var(--hui-color-foreground-accent-primary)] data-[orientation=vertical]:[&>[data-slot=tabs-trigger]]:h-auto data-[orientation=vertical]:[&>[data-slot=tabs-trigger]]:px-[var(--hui-space-4)]",
        className
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        key={direction}
        data-slot="tab-indicator"
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-0 h-[var(--active-tab-height,0)] w-[var(--active-tab-width,0)] rounded-[calc(var(--tabs-radius)-var(--tabs-inset))] bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] shadow-[var(--hui-shadow-segment,var(--hui-shadow-feather))] [translate:var(--active-tab-left,0)_var(--active-tab-top,0)] motion-safe:transition-[translate,width,height] motion-safe:duration-[var(--hui-duration-normal)] motion-safe:ease-[var(--hui-ease-out)]",
          resolvedVariant === "standalone" &&
            "box-border rounded-[var(--tabs-radius)] border border-[var(--hui-color-border-accent-primary)] bg-[var(--hui-accent-3)] shadow-none",
          resolvedVariant === "plain" &&
            "rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis))] shadow-none data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:[translate:var(--active-tab-left,0px)_calc(var(--active-tab-top,0px)+var(--active-tab-height,0px)-2px)] data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:[translate:var(--active-tab-left,0px)_var(--active-tab-top,0px)] data-[orientation=vertical]:rtl:[translate:calc(var(--active-tab-left,0px)+var(--active-tab-width,0px)-2px)_var(--active-tab-top,0px)]",
          indicatorClassName
        )}
      />
    </TabsPrimitive.List>
  )
  return <DirectionProvider direction={direction}>{list}</DirectionProvider>
}

function TabsTab({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-1 m-0 box-border inline-flex h-[var(--tabs-trigger-height)] flex-[1_0_auto] cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-[calc(var(--tabs-radius)-var(--tabs-inset))] border-0 bg-transparent px-[var(--tabs-trigger-padding-inline)] text-center whitespace-nowrap outline-none select-none",
        // One weight keeps every tab and its neighbours still on selection.
        "text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--tabs-trigger-font-size)] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control)]",
        "data-active:text-[var(--hui-color-foreground-base-primary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2",
        "not-data-disabled:hover:text-[var(--hui-color-foreground-base-primary)] not-data-disabled:not-data-active:hover:bg-[var(--hui-color-background-overlay-hover)] not-data-disabled:not-data-active:active:bg-[var(--hui-color-background-track)] motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:not-data-disabled:not-data-active:active:scale-[var(--hui-scale-pressed)]",
        // Only draw a seam between two unselected segments. It sits in the
        // gap so the selected segment can slide past without being clipped.
        "before:pointer-events-none before:absolute before:-start-px before:h-1/2 before:w-px before:rounded-full data-[orientation=vertical]:before:hidden [[data-slot=tabs-trigger]:not([data-active])+&:not([data-active])]:before:bg-[var(--tabs-divider,transparent)]",
        "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[var(--tabs-icon-size)] [&_svg]:shrink-0",
        // Let longer labels claim more room in a row. A narrow vertical rail can wrap instead of clipping a label.
        "data-[orientation=vertical]:h-auto data-[orientation=vertical]:min-h-[var(--tabs-trigger-height)] data-[orientation=vertical]:w-full data-[orientation=vertical]:flex-none data-[orientation=vertical]:justify-start data-[orientation=vertical]:py-[var(--hui-space-1)] data-[orientation=vertical]:text-start data-[orientation=vertical]:whitespace-normal data-[orientation=vertical]:[overflow-wrap:anywhere]",
        className
      )}
      {...props}
    />
  )
}

function TabsPanel({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      // Base UI keeps the outgoing panel mounted until it has checked for
      // exit animations. Never stack two panels in the document flow.
      className={cn("min-w-0 data-ending-style:hidden rounded-[var(--hui-radius-1)] [font-size:var(--hui-font-size-regular)] [line-height:var(--hui-line-height-regular)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]", className)}
      {...props}
    />
  )
}

export {
  Tabs,
  TabsList,
  TabsTab,
  TabsTab as TabsTrigger,
  TabsPanel,
  TabsPanel as TabsContent
}
