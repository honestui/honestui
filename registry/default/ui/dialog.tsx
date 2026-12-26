"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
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
      const nextHeader = viewport.querySelector<HTMLElement>('[data-slot="dialog-header"]:not(.sr-only)')
      const nextFooter = viewport.querySelector<HTMLElement>('[data-slot="dialog-footer"]')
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
    // bar would sit unpinned, such as the end of a long dialog on open. The bar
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

type DialogSize = "sm" | "default" | "lg" | "xl" | "full"

const Dialog = DialogPrimitive.Root

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  const portalRef = usePopupAccessibility()
  return <DialogPrimitive.Portal ref={portalRef} {...props} />
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogBackdrop({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-backdrop"
      className={cn(
        "fixed inset-0 [backdrop-filter:var(--hui-blur-lg,blur(2px))] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none] z-[var(--hui-z-index-portal)] bg-[var(--hui-color-background-backdrop,var(--hui-color-overlay-black-a5))] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] motion-reduce:[transition-duration:var(--hui-duration-fast)] data-ending-style:opacity-0 data-starting-style:opacity-0 [@media(prefers-reduced-transparency:reduce)]:bg-[var(--hui-color-overlay-black-a9)]",
        className
      )}
      {...props}
    />
  )
}

function DialogPopup({
  className,
  children,
  showCloseButton = true,
  showNestedAnimation = true,
  size = "default",
  mobileLayout = "center",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  showNestedAnimation?: boolean
  size?: DialogSize
  /** `sheet` docks the dialog to the bottom edge on phones, within thumb reach. */
  mobileLayout?: "center" | "sheet"
}) {
  const scrollViewportRef = usePinnedScrollPadding()

  return (
    <DialogPortal>
      <DialogBackdrop />
      <div
        data-slot="dialog-viewport"
        className="pointer-events-none fixed inset-0 z-[var(--hui-z-index-portal)] flex items-center justify-center"
      >
        <DialogPrimitive.Popup
          data-slot="dialog-popup"
          data-close-button={showCloseButton ? "" : undefined}
          data-size={size}
          data-mobile-layout={mobileLayout}
          className={cn(
            "pointer-events-auto fixed top-0 left-1/2 min-h-[100px] max-h-[85dvh] w-[440px] min-w-[200px] max-w-[calc(100vw-2rem)] flex flex-col overflow-hidden rounded-[var(--hui-radius-dialog,var(--hui-radius-2))] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-0 shadow-[var(--hui-shadow-dialog,var(--hui-shadow-overlay,var(--hui-shadow-floating)))] [transform:translate(-50%,min(160px,calc(50dvh-50%)))] outline-none [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] motion-reduce:[transition-duration:var(--hui-duration-fast)] focus:outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 after:pointer-events-none data-nested-dialog-open:after:absolute data-nested-dialog-open:after:z-3 data-nested-dialog-open:after:inset-0 data-nested-dialog-open:after:rounded-[inherit] data-nested-dialog-open:after:bg-[var(--hui-color-overlay-black-a1)] motion-safe:[transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out),transform_var(--hui-duration-normal)_var(--hui-ease-out)]",
            showNestedAnimation &&
              "[transform:translate(-50%,min(160px,calc(50dvh-50%)))_scale(calc(1-0.1*var(--nested-dialogs,0)))] [translate:0_calc(1.25rem*var(--nested-dialogs,0))] motion-safe:data-ending-style:[transition-duration:var(--hui-duration-fast)] motion-safe:data-ending-style:[transform:translate(-50%,min(160px,calc(50dvh-50%)))_scale(0.97)] motion-safe:data-starting-style:[transform:translate(-50%,min(160px,calc(50dvh-50%)))_scale(0.97)]",
            size === "sm" && "w-[360px]",
            size === "lg" && "w-[600px]",
            size === "xl" && "w-[840px]",
            size === "full" && "h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)]",
            mobileLayout === "sheet" &&
              "max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:h-auto max-sm:max-h-[92dvh] max-sm:w-full max-sm:max-w-full max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pb-[env(safe-area-inset-bottom,0px)] max-sm:[transform:none]! motion-safe:max-sm:[transition:opacity_var(--hui-duration-drawer)_var(--hui-ease-drawer),transform_var(--hui-duration-drawer)_var(--hui-ease-drawer)] motion-safe:max-sm:data-starting-style:[transform:translateY(100%)]! motion-safe:max-sm:data-ending-style:[transform:translateY(100%)]!",
            className
          )}
          {...props}
        >
          {/* Content scrolls here so the close button stays pinned to the popup. */}
          <div
            ref={scrollViewportRef}
            data-slot="dialog-scroll-viewport"
            className={cn(
              "min-h-0 flex-1 overflow-y-auto overscroll-contain",
              size === "full" && "flex flex-col [&>[data-slot=dialog-footer]]:mt-auto"
            )}
          >
            {children}
          </div>
          {showCloseButton && (
            <DialogPrimitive.Close className="absolute top-[18px] z-2 end-[18px] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--hui-radius-control-sm,7px)] border border-transparent text-[var(--hui-color-foreground-base-secondary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-overlay-hover)] hover:text-[var(--hui-color-foreground-base-primary)] active:bg-[var(--hui-color-background-track)] focus-visible:[outline:var(--hui-focus-ring)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
              <XIcon aria-hidden="true" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </div>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "top-0 z-1 flex flex-col gap-[var(--hui-space-2)] not-[.sr-only]:not-data-unpinned:sticky border-b-[length:var(--hui-border-width-surface,1px)] border-transparent in-data-scrolled:border-[var(--hui-color-border-overlay)] motion-safe:[transition:border-color_var(--hui-duration-fast)_var(--hui-ease-out)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-7)] pt-[var(--hui-space-6)] pb-[var(--hui-space-4)] text-start in-data-close-button:pe-[calc(var(--hui-space-7)+2.25rem)]",
        className
      )}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "px-[var(--hui-space-7)] pt-[var(--hui-space-2)] pb-[var(--hui-space-5)] first:pt-[var(--hui-space-7)] last:pb-[var(--hui-space-7)] [.sr-only+&]:pt-[var(--hui-space-7)]",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "not-data-unpinned:sticky bottom-0 z-1 flex flex-col-reverse gap-2 max-sm:[&>:is(button,a)]:w-full sm:flex-wrap bg-[var(--hui-color-background-overlay)] border-t-[length:var(--hui-border-width-surface,1px)] border-transparent in-data-more-below:border-[var(--hui-color-border-overlay)] motion-safe:[transition:border-color_var(--hui-duration-fast)_var(--hui-ease-out)] px-[var(--hui-space-7)] pt-[var(--hui-space-4)] pb-[var(--hui-space-6)] sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "[overflow-wrap:anywhere] text-balance m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-panel-title-size,18px)] [font-style:normal] [font-weight:var(--hui-font-weight-semibold)] [letter-spacing:-0.025em] [line-height:var(--hui-line-height-large)]",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "[overflow-wrap:anywhere] text-pretty m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [font-style:normal] [font-weight:var(--hui-font-weight-value,var(--hui-font-weight-regular))] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogBackdrop,
  DialogBackdrop as DialogOverlay,
  DialogPopup,
  DialogPopup as DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  type DialogSize,
}
