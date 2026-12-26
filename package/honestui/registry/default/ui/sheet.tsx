"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { X as XIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { usePopupAccessibility } from "@/registry/default/ui/popup-accessibility"

// Pinned headers and footers sit inside the scroll viewport, so focused fields
// could scroll beneath them. Matching scroll padding keeps focus in the clear.
function usePinnedScrollPadding() {
  // A callback ref, because the viewport only mounts once the popup opens.
  const [viewport, setViewport] = React.useState<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!viewport) return

    let header: HTMLElement | null = null
    let footer: HTMLElement | null = null
    // Focus rings draw up to 4px outside a control, so leave room for them.
    const ringClearance = 4
    // The pinned bars show a hairline only while content is scrolled under them.
    const markEdges = () => {
      viewport.toggleAttribute("data-scrolled", viewport.scrollTop > 0)
      viewport.toggleAttribute(
        "data-more-below",
        viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop > 1
      )
    }
    let pinHeader = true
    let pinFooter = true
    const measure = () => {
      // Stacked actions, zoom, or an on-screen keyboard can leave no room
      // for even one field between the bars. Release the footer first.
      const top = header?.offsetHeight ?? 0
      const bottom = footer?.offsetHeight ?? 0
      const available = viewport.clientHeight - top
      pinHeader = available >= 64
      pinFooter = available - bottom >= 64
      header?.toggleAttribute("data-unpinned", !pinHeader)
      footer?.toggleAttribute("data-unpinned", !pinFooter)
      viewport.style.scrollPaddingTop = `${(pinHeader ? top : 0) + ringClearance}px`
      viewport.style.scrollPaddingBottom = `${(pinFooter ? bottom : 0) + ringClearance}px`
      markEdges()
    }
    const resizeObserver = new ResizeObserver(measure)
    const findPinned = () => {
      markEdges()
      const nextHeader = viewport.querySelector<HTMLElement>('[data-slot="sheet-header"]:not(.sr-only)')
      const nextFooter = viewport.querySelector<HTMLElement>('[data-slot="sheet-footer"]')
      if (nextHeader === header && nextFooter === footer) return
      header = nextHeader
      footer = nextFooter
      resizeObserver.disconnect()
      resizeObserver.observe(viewport)
      for (const element of [header, footer]) if (element) resizeObserver.observe(element)
      measure()
    }
    const mutationObserver = new MutationObserver(findPinned)
    mutationObserver.observe(viewport, { childList: true, subtree: true })
    findPinned()
    resizeObserver.observe(viewport)

    // Browsers skip focus scrolling when the control is already partly in view,
    // even if a pinned bar covers it, so reveal it explicitly. Pointer focus is
    // left alone: scrolling under the cursor would lose the click or selection.
    // Browsers focus during the press itself, so the guard only needs to last
    // until the next task, and a lost pointer release cannot leave it stuck.
    let pointerFocus = false
    let pointerTimer: ReturnType<typeof setTimeout> | undefined
    const onPointerDown = () => {
      pointerFocus = true
      clearTimeout(pointerTimer)
      pointerTimer = setTimeout(() => { pointerFocus = false })
    }
    // Focusing a control in a pinned bar makes the browser scroll to where the
    // bar would sit unpinned, such as the end of a long sheet on open. The bar
    // is already in view, so keep the scroll position.
    let scrollTop = viewport.scrollTop
    let keepFrame = 0
    const onScroll = () => {
      markEdges()
      if (!keepFrame) scrollTop = viewport.scrollTop
    }
    const keepScroll = () => {
      viewport.scrollTop = scrollTop
      cancelAnimationFrame(keepFrame)
      keepFrame = requestAnimationFrame(() => {
        viewport.scrollTop = scrollTop
        keepFrame = 0
      })
    }
    const revealFocused = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement)) return
      if ((pinHeader && header?.contains(target)) || (pinFooter && footer?.contains(target))) return keepScroll()
      if (pointerFocus) return
      const box = target.getBoundingClientRect()
      const bounds = viewport.getBoundingClientRect()
      const top = (pinHeader && header ? header.getBoundingClientRect().bottom : bounds.top) + ringClearance
      const bottom = (pinFooter && footer ? footer.getBoundingClientRect().top : bounds.bottom) - ringClearance
      if (box.top < top || box.bottom > bottom) target.scrollIntoView({ block: "nearest" })
    }
    viewport.addEventListener("pointerdown", onPointerDown, true)
    viewport.addEventListener("focusin", revealFocused)
    viewport.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(keepFrame)
      viewport.removeEventListener("scroll", onScroll)
      clearTimeout(pointerTimer)
      viewport.removeEventListener("pointerdown", onPointerDown, true)
      viewport.removeEventListener("focusin", revealFocused)
      mutationObserver.disconnect()
      resizeObserver.disconnect()
    }
  }, [viewport])

  return setViewport
}

type SheetSize = "sm" | "default" | "lg" | "xl" | "full"

function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetPortal(props: SheetPrimitive.Portal.Props) {
  const portalRef = usePopupAccessibility()
  return <SheetPrimitive.Portal ref={portalRef} {...props} />
}

function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetBackdrop({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-backdrop"
      className={cn(
        "fixed inset-0 [backdrop-filter:var(--hui-blur-lg,blur(2px))] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none] z-[var(--hui-z-index-portal)] bg-[var(--hui-color-background-backdrop,var(--hui-color-overlay-black-a5))] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] motion-reduce:[transition-duration:var(--hui-duration-fast)] data-ending-style:opacity-0 data-starting-style:opacity-0 [@media(prefers-reduced-transparency:reduce)]:bg-[var(--hui-color-overlay-black-a9)]",
        className
      )}
      {...props}
    />
  )
}

function SheetPopup({
  className,
  children,
  showBackdrop = true,
  showCloseButton = true,
  side = "right",
  size = "default",
  ...props
}: SheetPrimitive.Popup.Props & {
  /** Width of a left or right sheet. Top and bottom sheets follow their content. */
  size?: SheetSize
  showBackdrop?: boolean
  showCloseButton?: boolean
  side?: "top" | "right" | "bottom" | "left"
}) {
  const scrollViewportRef = usePinnedScrollPadding()

  return (
    <SheetPortal>
      {showBackdrop && <SheetBackdrop />}
      <SheetPrimitive.Popup
        data-slot="sheet-popup"
        data-close-button={showCloseButton ? "" : undefined}
        data-side={side}
        data-size={size}
        className={cn(
          "fixed z-[var(--hui-z-index-portal)] flex max-h-[calc(100dvh-1rem)] flex-col gap-4 overflow-hidden rounded-[var(--hui-radius-dialog,var(--hui-radius-4))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] outline-none bg-[var(--hui-color-background-overlay)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-dialog,var(--hui-shadow-overlay,var(--hui-shadow-floating)))] [transition:opacity_var(--hui-duration-drawer)_var(--hui-ease-drawer)] motion-safe:[transition:opacity_var(--hui-duration-drawer)_var(--hui-ease-drawer),translate_var(--hui-duration-drawer)_var(--hui-ease-drawer)] motion-safe:will-change-[translate] motion-reduce:[transition-duration:var(--hui-duration-fast)] motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
          side === "right" &&
            "inset-y-2 right-2 w-[calc(100%-(--spacing(12)))] max-w-[26rem] motion-safe:data-ending-style:translate-x-[calc(100%+1rem)] motion-safe:data-starting-style:translate-x-[calc(100%+1rem)]",
          side === "left" &&
            "inset-y-2 left-2 w-[calc(100%-(--spacing(12)))] max-w-[26rem] motion-safe:data-ending-style:-translate-x-[calc(100%+1rem)] motion-safe:data-starting-style:-translate-x-[calc(100%+1rem)]",
          side === "top" &&
            "inset-x-2 top-2 h-auto motion-safe:data-ending-style:-translate-y-[calc(100%+1rem)] motion-safe:data-starting-style:-translate-y-[calc(100%+1rem)]",
          side === "bottom" &&
            "inset-x-2 bottom-2 h-auto motion-safe:data-ending-style:translate-y-[calc(100%+1rem)] motion-safe:data-starting-style:translate-y-[calc(100%+1rem)]",
          (side === "left" || side === "right") && [
            size === "sm" && "max-w-[20rem]",
            size === "lg" && "max-w-[36rem]",
            size === "xl" && "max-w-[52rem]",
            size === "full" && "w-[calc(100%-1rem)] max-w-none",
          ],
          className
        )}
        {...props}
      >
        {/* Content scrolls here so the close button stays pinned to the popup. */}
        <div
          ref={scrollViewportRef}
          data-slot="sheet-scroll-viewport"
          className="flex min-h-0 flex-1 flex-col gap-[inherit] overflow-y-auto overscroll-contain"
        >
          {children}
        </div>
        {showCloseButton && (
          <SheetPrimitive.Close className="absolute end-[14px] top-[18px] z-2 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--hui-radius-control-sm,7px)] border border-transparent text-[var(--hui-color-foreground-base-secondary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-overlay-hover)] hover:text-[var(--hui-color-foreground-base-primary)] active:bg-[var(--hui-color-background-track)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
            <XIcon aria-hidden="true" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("top-0 z-1 flex flex-col gap-[var(--hui-space-2)] not-[.sr-only]:not-data-unpinned:sticky border-b-[length:var(--hui-border-width-surface,1px)] border-transparent in-data-scrolled:border-[var(--hui-color-border-overlay)] motion-safe:[transition:border-color_var(--hui-duration-fast)_var(--hui-ease-out)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-5)] pt-[var(--hui-space-6)] pb-[var(--hui-space-5)] in-data-close-button:pe-12", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
      "not-data-unpinned:sticky bottom-0 z-1 mt-auto flex flex-col gap-2 border-t-[length:var(--hui-border-width-surface,1px)] border-transparent in-data-more-below:border-[var(--hui-color-border-overlay)] motion-safe:[transition:border-color_var(--hui-duration-fast)_var(--hui-ease-out)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-5)] pt-[var(--hui-space-4)] pb-[max(var(--hui-space-5),env(safe-area-inset-bottom,0px))] *:w-full sm:flex-row sm:flex-wrap sm:justify-end sm:*:w-auto",
      className
    )}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("[overflow-wrap:anywhere] text-balance m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-panel-title-size,18px)] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:-0.025em] [line-height:var(--hui-line-height-large)]", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("[overflow-wrap:anywhere] text-pretty [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)]", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetPortal,
  SheetClose,
  SheetBackdrop,
  SheetBackdrop as SheetOverlay,
  SheetPopup,
  SheetPopup as SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  type SheetSize,
}
