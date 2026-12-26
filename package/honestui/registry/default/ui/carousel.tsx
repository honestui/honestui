"use client"

import * as React from "react"
import {
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronUp as ChevronUpIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"

type CarouselOrientation = "horizontal" | "vertical"

type CarouselApi = {
  /** Index of the slide aligned to the start edge. */
  index: number
  /** Number of slides. */
  count: number
  canScrollPrev: boolean
  canScrollNext: boolean
  scrollTo: (index: number) => void
  scrollPrev: () => void
  scrollNext: () => void
  /** Whether `autoPlay` is on. It waits while hovered or off screen. */
  playing: boolean
  setPlaying: (playing: boolean) => void
}

type CarouselLabels = {
  /** The announcement after each move. */
  status?: (position: number, count: number) => string
  /** The name of a slide without its own `aria-label`. */
  slide?: (position: number, count: number) => string
  /** The name of a dot. */
  dot?: (position: number, count: number) => string
  previous?: string
  next?: string
  play?: string
  pause?: string
}

const defaultLabels: Required<CarouselLabels> = {
  status: (position, count) => `Slide ${position} of ${count}`,
  slide: (position, count) => `${position} of ${count}`,
  dot: (position) => `Go to slide ${position}`,
  previous: "Previous slide",
  next: "Next slide",
  play: "Play slideshow",
  pause: "Pause slideshow",
}

type CarouselContextValue = CarouselApi & {
  labels: Required<CarouselLabels>
  orientation: CarouselOrientation
  viewportRef: React.RefCallback<HTMLDivElement>
  registerItem: (node: HTMLElement) => () => void
  items: HTMLElement[]
}

const CarouselContext = React.createContext<CarouselContextValue | null>(null)

function useCarousel() {
  const context = React.useContext(CarouselContext)
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }
  return context
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  )
}

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia?.("(prefers-reduced-motion: reduce)")
  query?.addEventListener("change", onChange)
  return () => query?.removeEventListener("change", onChange)
}

// Forwarding a ref must not replace the one that measures the slides.
function attachRef(ref: React.Ref<HTMLDivElement> | undefined, node: HTMLDivElement | null) {
  if (typeof ref === "function") return ref(node)
  if (ref) ref.current = node
}

function useCarouselRef(
  setNode: (node: HTMLDivElement | null) => void,
  ref: React.Ref<HTMLDivElement> | undefined
) {
  return React.useCallback((node: HTMLDivElement | null) => {
    setNode(node)
    const cleanup = attachRef(ref, node)
    if (cleanup) {
      return () => {
        setNode(null)
        cleanup()
      }
    }
  }, [ref, setNode])
}

type CarouselProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** Names the carousel for assistive technology, such as "Featured templates". */
  "aria-label": string
  orientation?: CarouselOrientation
  /** Wrap from the last slide to the first, and back, with the buttons and keys. */
  loop?: boolean
  /**
   * Milliseconds between slides. Hover and offscreen time suspend the timer.
   * Keyboard focus stops it until Play is pressed. Reduced motion starts it
   * paused. Include a `CarouselPlayPause` button before the slides.
   */
  autoPlay?: number
  /** Translates the built-in announcements and names. */
  labels?: CarouselLabels
  /** Receives the carousel API whenever its state changes. */
  setApi?: (api: CarouselApi) => void
  onIndexChange?: (index: number) => void
}

function Carousel({
  orientation = "horizontal",
  loop = false,
  autoPlay,
  labels: labelsProp,
  setApi,
  onIndexChange,
  className,
  children,
  onKeyDown,
  ref,
  ...props
}: CarouselProps) {
  const [viewport, setViewport] = React.useState<HTMLDivElement | null>(null)
  const [items, setItems] = React.useState<HTMLElement[]>([])
  const [index, setIndex] = React.useState(0)
  const previousIndex = React.useRef(0)
  const [edges, setEdges] = React.useState({ atStart: true, atEnd: true })
  const vertical = orientation === "vertical"
  const labels = { ...defaultLabels, ...labelsProp }

  // Items register in document order so labels and dots stay correct when
  // slides are added or removed.
  const registerItem = React.useCallback((node: HTMLElement) => {
    setItems((current) =>
      [...current, node].sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
      )
    )
    return () => setItems((current) => current.filter((item) => item !== node))
  }, [])

  // Reads the scroll position once per frame. The active slide is the one
  // whose start edge is closest to the viewport's start edge, which also
  // works for several slides per view and for RTL, where scrollLeft is
  // negative.
  React.useEffect(() => {
    if (!viewport) return
    let frame = 0
    const measure = () => {
      frame = 0
      const rtl = !vertical && getComputedStyle(viewport).direction === "rtl"
      const scroll = vertical ? viewport.scrollTop : Math.abs(viewport.scrollLeft)
      const max = vertical
        ? viewport.scrollHeight - viewport.clientHeight
        : viewport.scrollWidth - viewport.clientWidth
      const atStart = scroll <= 1
      const atEnd = scroll >= max - 1
      setEdges((current) =>
        current.atStart === atStart && current.atEnd === atEnd
          ? current
          : { atStart, atEnd }
      )

      if (items.length === 0) return
      const box = viewport.getBoundingClientRect()
      previousIndex.current = 0
      let closest = 0
      let closestDistance = Infinity
      items.forEach((item, itemIndex) => {
        const rect = item.getBoundingClientRect()
        // The active dot can represent the last *visible* slide. Back
        // must move to a snap point before the viewport's leading edge.
        const offset = vertical
          ? rect.top - box.top
          : rtl
            ? box.right - rect.right
            : rect.left - box.left
        if (offset < -1) previousIndex.current = itemIndex
        const distance = Math.abs(offset)
        if (distance < closestDistance) {
          closestDistance = distance
          closest = itemIndex
        }
      })
      // At the end edge the last slide may never reach the start edge when
      // several slides share the view, so the last one counts as active.
      setIndex(scroll >= max - 1 && max > 0 ? items.length - 1 : closest)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    measure()
    viewport.addEventListener("scroll", schedule, { passive: true })
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(viewport)
    items.forEach((item) => resizeObserver.observe(item))
    return () => {
      cancelAnimationFrame(frame)
      viewport.removeEventListener("scroll", schedule)
      resizeObserver.disconnect()
    }
  }, [viewport, items, vertical])

  const scrollTo = React.useCallback(
    (target: number) => {
      if (!viewport || items.length === 0 || !Number.isFinite(target)) return
      const clamped = Math.max(0, Math.min(items.length - 1, Math.trunc(target)))
      const item = items[clamped]
      const box = viewport.getBoundingClientRect()
      const rect = item.getBoundingClientRect()
      const behavior: ScrollBehavior = prefersReducedMotion() ? "instant" : "smooth"
      if (vertical) {
        viewport.scrollBy({ top: rect.top - box.top, behavior })
      } else {
        const rtl = getComputedStyle(viewport).direction === "rtl"
        viewport.scrollBy({
          left: rtl ? rect.right - box.right : rect.left - box.left,
          behavior,
        })
      }
    },
    [viewport, items, vertical]
  )

  const count = items.length
  const canScrollPrev = loop ? !edges.atStart || !edges.atEnd : !edges.atStart
  const canScrollNext = loop ? !edges.atStart || !edges.atEnd : !edges.atEnd

  const scrollPrev = React.useCallback(() => {
    if (loop && edges.atStart) scrollTo(count - 1)
    else scrollTo(previousIndex.current)
  }, [loop, edges.atStart, scrollTo, count])

  const scrollNext = React.useCallback(() => {
    if (loop && edges.atEnd) scrollTo(0)
    else scrollTo(index + 1)
  }, [loop, edges.atEnd, scrollTo, index])

  // Null until the person presses play or pause.
  const [playChoice, setPlayChoice] = React.useState<boolean | null>(null)
  const reducedMotion = React.useSyncExternalStore(subscribeToReducedMotion, prefersReducedMotion, () => false)
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  // Holds the timer without changing what the person asked for.
  const [waiting, setWaiting] = React.useState(false)
  const autoPlays = autoPlay !== undefined && Number.isFinite(autoPlay) && autoPlay > 0
  const playing = autoPlays && canScrollNext && (playChoice ?? !reducedMotion)
  const setPlaying = React.useCallback((play: boolean) => {
    if (play && !canScrollNext && canScrollPrev) scrollTo(0)
    setPlayChoice(play)
  }, [canScrollNext, canScrollPrev, scrollTo])

  React.useEffect(() => {
    if (!autoPlays || !root) return

    let hovered = root.matches(":hover")
    let visible = false
    const update = () => setWaiting(hovered || !visible || document.hidden)
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      hovered = true
      update()
    }
    const onLeave = () => { hovered = false; update() }
    // Unlike a temporary hover, keyboard navigation is an explicit stop.
    // Leaving the widget must not quietly restart the slideshow.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement
      if (target.matches(":focus-visible")) setPlayChoice(false)
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    intersection.observe(root)
    root.addEventListener("pointerenter", onEnter)
    root.addEventListener("pointerleave", onLeave)
    root.addEventListener("focusin", onFocusIn)
    document.addEventListener("visibilitychange", update)
    return () => {
      intersection.disconnect()
      root.removeEventListener("pointerenter", onEnter)
      root.removeEventListener("pointerleave", onLeave)
      root.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("visibilitychange", update)
    }
  }, [autoPlays, root])

  // Restarts on every move, so a swipe or a dot gives the new slide its full time.
  React.useEffect(() => {
    if (!playing || waiting || !autoPlay || !canScrollNext) return
    const timer = setTimeout(scrollNext, autoPlay)
    return () => clearTimeout(timer)
  }, [playing, waiting, autoPlay, canScrollNext, scrollNext])

  const api = React.useMemo<CarouselApi>(
    () => ({
      index,
      count,
      canScrollPrev,
      canScrollNext,
      scrollTo,
      scrollPrev,
      scrollNext,
      playing,
      setPlaying,
    }),
    [index, count, canScrollPrev, canScrollNext, scrollTo, scrollPrev, scrollNext, playing, setPlaying]
  )

  React.useEffect(() => {
    setApi?.(api)
  }, [api, setApi])

  const lastReportedIndex = React.useRef(index)
  React.useEffect(() => {
    if (lastReportedIndex.current === index) return
    lastReportedIndex.current = index
    onIndexChange?.(index)
  }, [index, onIndexChange])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
    // Typing in a field inside a slide keeps its own arrow keys.
    const target = event.target as HTMLElement
    if (target.closest('[data-slot="carousel"]') !== event.currentTarget) return
    if (target.isContentEditable || target.closest("input, textarea, select, [role='slider'], [role='tablist'], [role='radiogroup'], [role='listbox'], [role='combobox'], [role='spinbutton'], [role='grid']")) {
      return
    }
    const rtl = !vertical && getComputedStyle(event.currentTarget).direction === "rtl"
    const prevKey = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    const nextKey = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault()
      scrollTo(event.key === "Home" ? 0 : count - 1)
    } else if (event.key === prevKey) {
      event.preventDefault()
      scrollPrev()
    } else if (event.key === nextKey) {
      event.preventDefault()
      scrollNext()
    }
  }

  const rootRef = useCarouselRef(setRoot, ref)

  return (
    <CarouselContext.Provider
      value={{ ...api, labels, orientation, viewportRef: setViewport, registerItem, items }}
    >
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        data-orientation={orientation}
        className={cn("relative min-w-0 max-w-full", className)}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
        {/* Announces the new position after a button, key, or swipe moves
            the carousel. It is polite, so it waits for the user to pause, and
            it stays quiet while the slides move on their own. */}
        <span data-slot="carousel-status" aria-live={playing && !waiting ? "off" : "polite"} aria-atomic="true" className="sr-only">
          {count > 0 ? labels.status(index + 1, count) : ""}
        </span>
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const { viewportRef, orientation } = useCarousel()
  const vertical = orientation === "vertical"

  return (
    <div
      ref={useCarouselRef(viewportRef, ref)}
      tabIndex={0}
      data-slot="carousel-content"
      data-orientation={orientation}
      className={cn(
        // Native scroll snapping does the paging, so touch, trackpad, and
        // wheel gestures behave like the platform without a script.
        // The scrollbar is hidden with !important because apps often style
        // `* { scrollbar-width }` outside a cascade layer, which beats utilities.
        // Four pixels of bleed on every side keep slide shadows and focus rings
        // from being cut by the scroller.
        "-m-1 scroll-p-1 p-1 flex gap-[var(--hui-carousel-gap,var(--hui-space-4))] [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden! motion-safe:scroll-smooth focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] rounded-[calc(var(--hui-radius-2)+4px)]",
        vertical
          ? "h-full flex-col overflow-y-auto overflow-x-hidden snap-y snap-mandatory"
          : "overflow-x-auto overflow-y-hidden overscroll-x-contain snap-x snap-mandatory",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

function CarouselItem({
  className,
  "aria-label": ariaLabel,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const { registerItem, items, count, labels } = useCarousel()
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!node) return
    return registerItem(node)
  }, [node, registerItem])

  const position = node ? items.indexOf(node) + 1 : 0

  return (
    <div
      ref={useCarouselRef(setNode, ref)}
      role="group"
      aria-roledescription="slide"
      aria-label={ariaLabel ?? (position > 0 ? labels.slide(position, count) : undefined)}
      data-slot="carousel-item"
      className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
      {...props}
    />
  )
}

type CarouselButtonProps = React.ComponentProps<typeof Button>

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  onClick,
  ...props
}: CarouselButtonProps) {
  const { orientation, canScrollPrev, scrollPrev, labels } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      disabled={!canScrollPrev}
      aria-label={labels.previous}
      className={cn("rounded-full", className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollPrev()
      }}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronUpIcon aria-hidden="true" />
      ) : (
        <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
      )}
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  onClick,
  ...props
}: CarouselButtonProps) {
  const { orientation, canScrollNext, scrollNext, labels } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      disabled={!canScrollNext}
      aria-label={labels.next}
      className={cn("rounded-full", className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollNext()
      }}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronDownIcon aria-hidden="true" />
      ) : (
        <ChevronRightIcon aria-hidden="true" className="rtl:rotate-180" />
      )}
    </Button>
  )
}

/** Starts and stops `autoPlay`. Slides that move on their own need this button. */
function CarouselPlayPause({
  className,
  variant = "outline",
  size = "icon-sm",
  onClick,
  ...props
}: CarouselButtonProps) {
  const { playing, setPlaying, canScrollNext, canScrollPrev, labels } = useCarousel()

  return (
    <Button
      data-slot="carousel-play-pause"
      disabled={!canScrollNext && !canScrollPrev}
      variant={variant}
      size={size}
      aria-label={playing ? labels.pause : labels.play}
      className={cn("rounded-full", className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) setPlaying(!playing)
      }}
      {...props}
    >
      {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
    </Button>
  )
}

function CarouselDots({ className, ...props }: React.ComponentProps<"div">) {
  const { count, index, scrollTo, orientation, labels } = useCarousel()

  return (
    <div
      data-slot="carousel-dots"
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-center",
        orientation === "vertical" && "flex-col",
        className
      )}
      {...props}
    >
      {Array.from({ length: count }, (_, dotIndex) => {
        const active = dotIndex === index
        return (
          <button
            key={dotIndex}
            type="button"
            data-slot="carousel-dot"
            data-active={active ? "" : undefined}
            aria-label={labels.dot(dotIndex + 1, count)}
            aria-current={active ? "true" : undefined}
            onClick={() => scrollTo(dotIndex)}
            className={cn(
              "group relative inline-flex size-6 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-1px]",
              orientation === "vertical" ? "pointer-coarse:w-11" : "pointer-coarse:h-11"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "block size-1.5 rounded-full bg-[var(--hui-neutral-9)] motion-safe:transition-[background-color,width,height] motion-safe:duration-[var(--hui-duration-fast)] motion-safe:ease-[var(--hui-ease-out)] group-hover:bg-[var(--hui-color-foreground-base-primary)] group-data-active:bg-[var(--hui-color-background-accent-indicator,var(--hui-color-background-accent-emphasis))] group-data-active:shadow-[var(--hui-shadow-fill)] forced-colors:bg-[GrayText] forced-colors:group-data-active:bg-[Highlight]",
                orientation === "vertical" ? "group-data-active:h-4" : "group-data-active:w-4"
              )}
            />
          </button>
        )
      })}
    </div>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  CarouselPlayPause,
  useCarousel,
  type CarouselApi,
  type CarouselLabels,
  type CarouselProps,
}
