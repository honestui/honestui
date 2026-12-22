"use client"

import * as React from "react"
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
        "flex w-full min-w-0 flex-col gap-[var(--hui-space-5)] [--tabs-trigger-font-size:var(--hui-font-size-regular)] [--tabs-trigger-height:calc(var(--hui-density-control-height,36px)-2*var(--hui-space-1))] [--tabs-trigger-letter-spacing:var(--hui-letter-spacing-regular)] [--tabs-trigger-line-height:var(--hui-line-height-regular)] [--tabs-trigger-padding-inline:var(--hui-space-3)] data-[orientation=vertical]:flex-row",
        size === "small" &&
          "[--tabs-trigger-font-size:var(--hui-font-size-mini)] [--tabs-trigger-height:var(--hui-space-6)] [--tabs-trigger-letter-spacing:var(--hui-letter-spacing-mini)] [--tabs-trigger-line-height:var(--hui-line-height-mini)] [--tabs-trigger-padding-inline:var(--hui-space-2)]",
        size === "medium" &&
          "[--tabs-trigger-font-size:var(--hui-font-size-small)] [--tabs-trigger-height:var(--hui-space-7)] [--tabs-trigger-letter-spacing:var(--hui-letter-spacing-small)] [--tabs-trigger-line-height:var(--hui-line-height-small)] [--tabs-trigger-padding-inline:var(--hui-space-3)]",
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
    const activeObserver = new MutationObserver((changes) => {
      if (changes.some((change) => change.type === "childList")) watchSizes()
      markEdges()
      reveal(reducedMotion.matches ? "instant" : "smooth")
    })

    watchSizes()
    activeObserver.observe(list, {
      attributes: true,
      attributeFilter: ["data-active"],
      childList: true,
      subtree: true,
    })
    list.addEventListener("focusin", revealFocus)
    list.addEventListener("scroll", markEdges, { passive: true })

    return () => {
      resizeObserver.disconnect()
      activeObserver.disconnect()
      list.removeEventListener("focusin", revealFocus)
      list.removeEventListener("scroll", markEdges)
    }
  }, [list])

  return setList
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
  const setList = useTabsOverflow()
  const listRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      setList(element)
      if (typeof ref === "function") return ref(element)
      if (ref) ref.current = element
    },
    [ref, setList]
  )

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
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
        "relative flex w-full min-w-0 items-center overflow-x-auto [scrollbar-width:none] gap-[var(--hui-space-2)] rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] p-[var(--hui-space-1)] data-[orientation=vertical]:w-fit data-[orientation=vertical]:max-w-[55%] data-[orientation=vertical]:shrink-0 data-[orientation=vertical]:self-start data-[orientation=vertical]:flex-col",
        resolvedVariant === "standalone" &&
          "bg-transparent shadow-none [&>[data-slot=tabs-trigger]]:border-[0.5px] [&>[data-slot=tabs-trigger]]:border-[var(--hui-color-border-base-primary)] [&>[data-slot=tabs-trigger][data-active]]:border-transparent",
        resolvedVariant === "plain" &&
          "justify-start gap-[var(--hui-space-4)] rounded-none bg-transparent p-0 shadow-[inset_0_-1px_0_var(--hui-color-border-base-primary)] data-[orientation=vertical]:items-stretch data-[orientation=vertical]:gap-[var(--hui-space-1)] data-[orientation=vertical]:shadow-[inset_1px_0_0_var(--hui-color-border-base-primary)] rtl:data-[orientation=vertical]:shadow-[inset_-1px_0_0_var(--hui-color-border-base-primary)] [&>[data-slot=tabs-trigger]]:h-[calc(var(--tabs-trigger-height)+var(--hui-space-2))] [&>[data-slot=tabs-trigger]]:flex-none [&>[data-slot=tabs-trigger]]:px-[var(--hui-space-2)] data-[orientation=vertical]:[&>[data-slot=tabs-trigger]]:h-auto data-[orientation=vertical]:[&>[data-slot=tabs-trigger]]:px-[var(--hui-space-4)]",
        className
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tab-indicator"
        className={cn(
          "absolute top-0 left-0 z-0 h-[var(--active-tab-height,0)] w-[var(--active-tab-width,0)] rounded-[calc(var(--hui-radius-2)-var(--hui-space-1))] bg-[var(--hui-color-background-raised,var(--hui-color-background-overlay))] shadow-[var(--hui-shadow-segment,var(--hui-shadow-feather))] [translate:var(--active-tab-left,0)_var(--active-tab-top,0)] motion-safe:transition-[translate,width,height] motion-safe:duration-[var(--hui-duration-moderate)] motion-safe:ease-[var(--hui-ease-out)]",
          resolvedVariant === "standalone" &&
            "box-border border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-neutral-primary)] shadow-none",
          resolvedVariant === "plain" &&
            "rounded-[var(--hui-radius-full)] bg-[var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis))] shadow-none data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:[translate:var(--active-tab-left,0px)_calc(var(--active-tab-top,0px)+var(--active-tab-height,0px)-2px)] data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:[translate:var(--active-tab-left,0px)_var(--active-tab-top,0px)] data-[orientation=vertical]:rtl:[translate:calc(var(--active-tab-left,0px)+var(--active-tab-width,0px)-2px)_var(--active-tab-top,0px)]",
          indicatorClassName
        )}
      />
    </TabsPrimitive.List>
  )
}

function TabsTab({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-1 m-0 box-border inline-flex h-[var(--tabs-trigger-height)] flex-[1_0_auto] cursor-pointer touch-manipulation items-center justify-center gap-[var(--hui-space-2)] overflow-hidden rounded-[calc(var(--hui-radius-2)-var(--hui-space-1))] border-0 bg-transparent px-[var(--tabs-trigger-padding-inline)] text-center text-ellipsis whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)] outline-none [font-size:var(--tabs-trigger-font-size)] [font-style:normal] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--tabs-trigger-letter-spacing)] [line-height:var(--tabs-trigger-line-height)] data-active:text-[var(--hui-color-foreground-base-primary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] [&:focus-visible]:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 [&:hover:not([data-disabled])]:text-[var(--hui-color-foreground-base-primary)] [&:active:not([data-disabled])]:text-[var(--hui-color-foreground-base-primary)] motion-safe:[&:active:not([data-disabled]):not([data-active])]:scale-[var(--hui-scale-pressed)] motion-safe:transition-[color,scale] motion-safe:duration-[var(--hui-duration-normal),var(--hui-duration-press)] motion-safe:[transition-timing-function:var(--hui-ease-out)] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 [&_svg]:text-current",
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
      className={cn("min-w-0 rounded-[var(--hui-radius-1)] [font-size:var(--hui-font-size-regular)] [line-height:var(--hui-line-height-regular)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]", className)}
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
