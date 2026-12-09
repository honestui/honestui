"use client"

import * as React from "react"
import { DitherShader } from "honestui/shaders"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingAction,
  MarketingImage,
} from "@/registry/default/marketing/foundation/types"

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
  src: "/marketing/courtyard.webp",
  alt: "A white courtyard with a tall tower, a stair rising beside it, and a row of arches under a blue sky.",
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "See the work", href: "#work" },
  { label: "Write to us", href: "#contact" },
]

/** Resolves a CSS color in context to the `rgb()` string the dither reads. */
function readColor(host: HTMLElement, value: string) {
  const probe = document.createElement("span")
  probe.style.color = value
  probe.style.display = "none"
  host.appendChild(probe)
  const computed = getComputedStyle(probe).color
  probe.remove()
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const context = canvas.getContext("2d", { willReadFrequently: true })
  if (!context) return { css: "rgb(0, 0, 0)", light: 0 }
  context.fillStyle = computed
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data
  return { css: `rgb(${r}, ${g}, ${b})`, light: 0.299 * r + 0.587 * g + 0.114 * b }
}

/** Ink and paper for the current theme. Dark parts of the image take the darker one. */
function useInkAndPaper(ref: React.RefObject<HTMLElement | null>) {
  const [tones, setTones] = React.useState<{ dark: string; light: string } | null>(null)

  React.useLayoutEffect(() => {
    const host = ref.current
    if (!host) return
    const update = () => {
      const ink = readColor(host, "var(--mkt-ink)")
      const paper = readColor(host, "var(--mkt-paper)")
      const [dark, light] = ink.light < paper.light ? [ink, paper] : [paper, ink]
      setTones((current) =>
        current?.dark === dark.css && current.light === light.css
          ? current
          : { dark: dark.css, light: light.css }
      )
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })
    return () => observer.disconnect()
  }, [ref])

  return tones
}

/**
 * A full-bleed image in two tones. A lens follows the pointer and shows the
 * photograph inside it. With touch or a keyboard the lens rests on one spot.
 */
export function HeroDitherReveal({
  title = "We design how a place introduces itself.",
  description = "Ferrow makes identities, signs and websites for museums, hotels and towns, from a studio of nine in Porto.",
  actions = DEFAULT_ACTIONS,
  image = DEFAULT_IMAGE,
  lensSize = 220,
  focus = { x: 66, y: 46 },
  cellSize = 3,
  id,
  className,
}: HeroDitherRevealProps) {
  const titleId = React.useId()
  const stageRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const tones = useInkAndPaper(stageRef)

  React.useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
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
      let x = (width * focus.x) / 100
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
    return () => {
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerdown", onDown)
      stage.removeEventListener("pointerleave", onLeave)
      observer.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
    }
  }, [focus.x, focus.y, lensSize])

  const lens = {
    // A smaller lens on a narrow stage, so it never covers most of the picture.
    "--lens-r": `min(${lensSize / 2}px, 30cqw)`,
    "--lens-x": `${focus.x}%`,
    "--lens-y": `${focus.y}%`,
  } as React.CSSProperties

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: 0 }}
    >
      <div
        ref={stageRef}
        className="@container relative isolate h-[min(88svh,52rem)] min-h-[36rem] overflow-hidden bg-(--mkt-wash)"
        style={lens}
      >
        {/* The photograph, which is also what shows before the dither draws. */}
        <img
          src={image.src}
          alt={image.alt}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />
        {tones && (
          <div aria-hidden="true" className="absolute inset-0">
            <DitherShader
              src={image.src}
              alt=""
              className="absolute! inset-0 size-full"
              colorMode="duotone"
              primaryColor={tones.dark}
              secondaryColor={tones.light}
              gridSize={cellSize}
              contrast={1.15}
              brightness={-0.24}
              threshold={0.5}
            />
          </div>
        )}
        {/* The lens: the photograph again, cut to a hard circle. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [clip-path:circle(var(--lens-r)_at_var(--lens-x)_var(--lens-y))]"
        >
          <img
            src={image.src}
            alt=""
            className="absolute inset-0 size-full object-cover"
            />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-(--lens-y) left-(--lens-x) size-[calc(var(--lens-r)*2)] -translate-1/2 rounded-full border border-solid border-(--mkt-ink)"
        />

        <div
          ref={panelRef}
          // The text starts on the shared content edge, wherever the band ends.
          className="absolute inset-x-0 bottom-0 bg-(--mkt-paper) pt-[clamp(1.75rem,1.2rem+2vw,3rem)] pr-(--mkt-gutter) pl-(--bar-start) [--bar-start:max(var(--mkt-gutter),calc((100cqw-var(--mkt-width))/2))] sm:right-auto sm:w-[min(100%,calc(var(--bar-start)+40rem))] sm:pr-[clamp(2rem,1rem+3vw,4rem)]"
        >
          <MarketingHeading as="h1" size="product" id={titleId} className="mkt-enter -ms-[0.04em] max-w-[12em]">
            {title}
          </MarketingHeading>
          {description && (
            <p
              className="mkt-enter mkt-lead mt-7 max-w-[32rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <ActionGroup
              actions={actions}
              className="mkt-enter mt-9"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
          )}
        </div>
      </div>
    </MarketingSection>
  )
}

export type { HeroDitherRevealProps }
