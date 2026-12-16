"use client"

import * as React from "react"
import { Eye, Scan } from "honestui/icons"
import { DitherShader } from "honestui/shaders"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction, MarketingImage } from "@/registry/default/marketing/foundation/types"

interface HeroDitherRevealProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** Shown in two tones of ink and paper, and as a photograph under the lens. */
  image?: MarketingImage
  /** Diameter of the lens in pixels. */
  lensSize?: number
  /** Where the lens rests for touch, keyboard, and before the pointer arrives, in percent. */
  focus?: { x: number; y: number }
  /** Size of one dither cell in pixels. */
  cellSize?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/hotel.webp",
  alt: "Warm light from Hotel Pátio reflects in a dark pool below the pines.",
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "See the work", href: "#work" },
  { label: "Write to us", href: "#contact" },
]

/**
 * A full-bleed image in two tones. A lens follows the pointer and shows the
 * photograph inside it. With touch or a keyboard the lens rests on one spot.
 */
export function HeroDitherReveal({
  title = "A place, in print and pixels.",
  description = "We’re Ferrow, an independent studio in Porto designing identities, signs and digital spaces.",
  actions = DEFAULT_ACTIONS,
  image = DEFAULT_IMAGE,
  lensSize = 340,
  focus = { x: 70, y: 59 },
  cellSize = 2,
  id,
  className,
}: HeroDitherRevealProps) {
  const titleId = React.useId()
  const stageRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const [original, setOriginal] = React.useState(false)

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage || original) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const position = { x: 0, y: 0 }
    let target = { x: 0, y: 0 }
    let frame: number | null = null

    // The lens rests where the text panel cannot cover it: on a phone the
    // panel spans the width, so the lens sits in the band above it.
    const rest = () => {
      const width = stage.clientWidth
      const height = stage.clientHeight
      const panel = panelRef.current
      const radius = Math.min(lensSize / 2, width * 0.3)
      let x = Math.min(width - radius - 10, Math.max(radius + 10, (width * focus.x) / 100))
      let y = (height * focus.y) / 100
      if (panel && panel.offsetWidth > width * 0.9) {
        const band = height - panel.offsetHeight
        y = Math.min(y, band - radius - 12)
        y = Math.max(y, Math.min(radius + 12, band / 2))
      } else if (panel) {
        // Beside the panel: if the circle would cut into its corner, move it
        // right of the panel, or above it when there is no room to the right.
        const top = height - panel.offsetHeight
        const clear = panel.offsetWidth + radius + 24
        if (x < clear && y > top - radius - 12) {
          if (clear <= width - radius - 12) x = clear
          else y = Math.max(radius + 12, top - radius - 12)
        }
      }
      return { x, y }
    }
    const write = () => {
      stage.style.setProperty("--lens-x", `${position.x}px`)
      stage.style.setProperty("--lens-y", `${position.y}px`)
    }
    const tick = () => {
      frame = null
      position.x += (target.x - position.x) * 0.22
      position.y += (target.y - position.y) * 0.22
      const done = Math.hypot(target.x - position.x, target.y - position.y) < 0.4
      if (done) Object.assign(position, target)
      write()
      if (!done) frame = requestAnimationFrame(tick)
    }
    const moveTo = (next: { x: number; y: number }) => {
      target = next
      if (reduce.matches) {
        Object.assign(position, target)
        write()
      } else if (frame === null) {
        frame = requestAnimationFrame(tick)
      }
    }

    Object.assign(position, rest())
    target = { ...position }
    write()

    const at = (event: PointerEvent) => {
      const box = stage.getBoundingClientRect()
      return { x: event.clientX - box.left, y: event.clientY - box.top }
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      moveTo(at(event))
    }
    // A tap moves the lens there, and it stays until the next tap.
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return
      if ((event.target as HTMLElement).closest("a, button")) return
      moveTo(at(event))
    }
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") moveTo(rest())
    }
    const observer = new ResizeObserver(() => {
      if (!stage.matches(":hover")) {
        Object.assign(position, rest())
        target = { ...position }
        write()
      }
    })

    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerdown", onDown)
    stage.addEventListener("pointerleave", onLeave)
    observer.observe(stage)
    if (panelRef.current) observer.observe(panelRef.current)
    return () => {
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("pointerleave", onLeave)
      observer.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [focus.x, focus.y, lensSize, original])

  const lens = {
    // A smaller lens on a narrow stage, so it never covers most of the picture.
    "--lens-r": `min(${lensSize / 2}px, 30cqw)`,
    "--lens-x": `${focus.x}%`,
    "--lens-y": `${focus.y}%`,
  } as React.CSSProperties

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className} style={{ paddingTop: 0 }}>
      <div
        ref={stageRef}
        className="@container relative isolate flex min-h-[clamp(38rem,90svh,56rem)] items-end overflow-hidden bg-[#0c1725] pt-72 sm:pt-56"
        style={lens}
      >
        <DitherShader
          src={image.src}
          alt={image.alt}
          className="absolute! inset-0 size-full"
          colorMode="duotone"
          primaryColor="#101e2c"
          secondaryColor="#ede3d3"
          gridSize={cellSize}
          contrast={1.16}
          brightness={image === DEFAULT_IMAGE ? 0.21 : 0}
          threshold={0.18}
        />

        {/* The lens: the photograph again, cut to a hard circle. */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0",
            original
              ? "[clip-path:circle(155%_at_50%_50%)]"
              : "[clip-path:circle(var(--lens-r)_at_var(--lens-x)_var(--lens-y))]"
          )}
        >
          <img
            src={image.src}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-(--lens-y) left-(--lens-x) size-[calc(var(--lens-r)*2)] -translate-1/2 rounded-full border border-[#f6ede0] motion-safe:transition-opacity",
            original && "opacity-0"
          )}
        />

        <button
          type="button"
          onClick={() => setOriginal((shown) => !shown)}
          className="absolute end-(--mkt-gutter) top-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-black/65 px-4 text-sm text-white backdrop-blur-sm hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {original ? (
            <Scan className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          {original ? "Show print" : "Show photograph"}
        </button>

        <div
          ref={panelRef}
          // The text starts on the shared content edge, wherever the band ends.
          className="relative w-full bg-(--mkt-paper) pt-[clamp(1.75rem,1.2rem+2vw,3rem)] pe-(--mkt-gutter) ps-(--bar-start) [--bar-start:max(var(--mkt-gutter),calc((100cqw-var(--mkt-width-wide))/2))] sm:w-[min(81%,calc(var(--bar-start)+34rem))] sm:pe-10"
        >
          <MarketingHeading
            as="h1"
            size="product"
            id={titleId}
            className="mkt-enter -ms-[0.04em] max-w-[10em] text-pretty"
          >
            {title}
          </MarketingHeading>
          {description && (
            <p
              className="mkt-enter mkt-lead mt-5 max-w-[29rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <ActionGroup
              actions={actions}
              className="mkt-enter mt-6"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
          )}
        </div>
      </div>
    </MarketingSection>
  )
}

export type { HeroDitherRevealProps }
