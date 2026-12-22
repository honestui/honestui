"use client"

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"

import { cn } from "@/lib/utils"

function ScrollArea({
  className,
  children,
  orientation,
  fade = false,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  /** Fade the content at an edge while there is more to scroll to that way. */
  fade?: boolean
  orientation?: "horizontal" | "vertical" | "both"
}) {
  return (
    <ScrollAreaPrimitive.Root className="min-h-0 min-w-0 max-w-full" {...props}>
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className={cn(
          "size-full overscroll-x-contain rounded-[inherit] motion-safe:transition-[box-shadow] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
          // A mask also clips the outline outside its box. Reveal the whole
          // viewport for keyboard users, including focused links at an edge.
          fade && "focus-visible:mask-none! has-focus-visible:mask-none! forced-colors:mask-none!",
          // The fade grows with the distance scrolled.
          fade &&
            orientation !== "horizontal" &&
            "data-has-overflow-y:mask-t-from-[calc(100%-min(var(--scroll-area-overflow-y-start,0px),var(--scroll-fade,2rem)))] data-has-overflow-y:mask-b-from-[calc(100%-min(var(--scroll-area-overflow-y-end,2rem),var(--scroll-fade,2rem)))]",
          fade &&
            (orientation === "horizontal" || orientation === "both") &&
            "data-has-overflow-x:ltr:mask-l-from-[calc(100%-min(var(--scroll-area-overflow-x-start,0px),var(--scroll-fade,2rem)))] data-has-overflow-x:ltr:mask-r-from-[calc(100%-min(var(--scroll-area-overflow-x-end,2rem),var(--scroll-fade,2rem)))] data-has-overflow-x:rtl:mask-r-from-[calc(100%-min(var(--scroll-area-overflow-x-start,0px),var(--scroll-fade,2rem)))] data-has-overflow-x:rtl:mask-l-from-[calc(100%-min(var(--scroll-area-overflow-x-end,2rem),var(--scroll-fade,2rem)))]",
          className
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation === "both" ? (
        <>
          <ScrollBar orientation="vertical" />
          <ScrollBar orientation="horizontal" />
        </>
      ) : (
        <ScrollBar orientation={orientation} />
      )}
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "m-0.5 flex opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)_300ms] data-hovering:opacity-100 data-hovering:[transition-delay:0ms] data-scrolling:opacity-100 data-scrolling:[transition-delay:0ms] data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-1.5",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full forced-colors:bg-[CanvasText] forced-colors:forced-color-adjust-none bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_24%,transparent)] motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_40%,transparent)] active:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_50%,transparent)]"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
