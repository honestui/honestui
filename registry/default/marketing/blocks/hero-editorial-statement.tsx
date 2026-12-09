"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  ArrowUp as ArrowUpIcon,
  ArrowUpRight as ArrowUpRightIcon,
  Signpost as SignpostIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingImage, MarketingLink } from "@/registry/default/marketing/foundation/types"

interface EditorialSign {
  /** The word on the sign. */
  label: string
  /** A smaller second line, such as a translation or a distance. */
  note?: string
  arrow?: "up" | "up-right" | "right" | "left"
  /** Where the sign stands, as a share of the image's own width and height, from 0 to 1. */
  x: number
  y: number
}

interface HeroEditorialStatementProps {
  title?: React.ReactNode
  description?: React.ReactNode
  links?: MarketingLink[]
  image?: MarketingImage
  /** Two short facts under the image, such as a project and a year. */
  caption?: [React.ReactNode, React.ReactNode?]
  /**
   * Work placed back on the photograph: signs that appear where they stand
   * when the visitor asks. Positions are read against `image`, so set your
   * own with your own image. Empty hides the switch.
   */
  signs?: EditorialSign[]
  /** The switch's label, without "Show" or "Hide". */
  signsLabel?: string
  /** The natural width and height of `image`, used to place the signs on any crop. */
  imageSize?: { width: number; height: number }
  /**
   * Sets the headline in the photograph's upper left and the paragraph in its
   * lower left, in dark ink, from a laptop up. Use it with a picture that is
   * light in those corners; false sets the type above the picture.
   */
  textOnImage?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "See the work", href: "#work" },
  { label: "Start a project", href: "#contact" },
]

const DEFAULT_IMAGE: MarketingImage = {
  src: "/marketing/courtyard.webp",
  alt: "A pale stone courtyard with a tower, a stair and a row of arches under a blue sky.",
  position: "60% 60%",
}

const DEFAULT_SIGNS: EditorialSign[] = [
  { label: "Torre", note: "Tower · 46 steps", arrow: "up", x: 0.372, y: 0.625 },
  {
    label: "Terraço",
    note: "Roof terrace",
    arrow: "up-right",
    x: 0.515,
    y: 0.76,
  },
  {
    label: "Claustro",
    note: "Cloister · café",
    arrow: "right",
    x: 0.735,
    y: 0.6,
  },
]

const ARROWS = {
  up: ArrowUpIcon,
  "up-right": ArrowUpRightIcon,
  right: ArrowRightIcon,
  left: ArrowLeftIcon,
}

/** Maps a point on the image to the frame, through object-fit: cover and its position. */
function usePlacements(
  frame: React.RefObject<HTMLDivElement | null>,
  signs: EditorialSign[],
  size: { width: number; height: number },
  position = "50% 50%"
) {
  const [placed, setPlaced] = React.useState<{ x: number; y: number; width: number }[] | null>(null)

  React.useLayoutEffect(() => {
    const node = frame.current
    if (!node || signs.length === 0) return
    const [px, py] = position.split(/\s+/).map((part) => parseFloat(part) / 100)
    const measure = () => {
      const w = node.clientWidth
      const h = node.clientHeight
      const scale = Math.max(w / size.width, h / size.height)
      const offsetX = (w - size.width * scale) * (Number.isFinite(px) ? px : 0.5)
      const offsetY = (h - size.height * scale) * (Number.isFinite(py) ? py : 0.5)
      setPlaced(
        signs.map((sign) => ({
          x: offsetX + sign.x * size.width * scale,
          y: offsetY + sign.y * size.height * scale,
          width: w,
        }))
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [frame, signs, size.width, size.height, position])

  return placed
}

/**
 * A full-bleed photograph with the headline set into its sky and the paragraph
 * on its pale ground. The type is fixed dark ink, so it reads on the picture in
 * either theme. The photograph can show the studio's work where it stands: the
 * signs appear on the building. On a phone the type sits above the picture.
 */
export function HeroEditorialStatement({
  title = "A design studio for places people come back to.",
  description = "Ferrow makes identities, signs and websites for museums, hotels and towns. Nine people in Porto, a few clients at a time.",
  links = DEFAULT_LINKS,
  image: imageProp,
  caption = ["Casa da Vila, Évora. Identity and wayfinding"],
  signs: signsProp,
  signsLabel = "wayfinding",
  imageSize = { width: 2400, height: 1200 },
  textOnImage = true,
  id,
  className,
}: HeroEditorialStatementProps) {
  const titleId = React.useId()
  const image = imageProp ?? DEFAULT_IMAGE
  // The default signs only fit the default photograph.
  const signs = signsProp ?? (imageProp ? [] : DEFAULT_SIGNS)
  const frameRef = React.useRef<HTMLDivElement>(null)
  const placed = usePlacements(frameRef, signs, imageSize, image.position)
  const [shown, setShown] = React.useState(false)

  // On the photograph the type keeps dark ink in both themes: the sky and the ground are light.
  const onPhoto =
    "lg:[--mkt-ink:oklch(0.19_0_0)] lg:[--mkt-ink-soft:oklch(0.33_0_0)] lg:[--mkt-line-strong:oklch(0.19_0_0/0.35)]"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn(textOnImage && "lg:pt-0!", className)}
      style={{ paddingTop: "clamp(3rem, 2rem + 4vw, 5rem)" }}
    >
      <figure className="m-0">
        <div className="relative">
          <MarketingContainer
            size="wide"
            className={cn(
              textOnImage &&
                "lg:pointer-events-none lg:absolute lg:inset-0 lg:z-1 lg:flex lg:flex-col lg:justify-between lg:pt-[clamp(4rem,1rem+4.5vw,6.5rem)] lg:pb-11",
              textOnImage && onPhoto
            )}
          >
            <MarketingHeading
              as="h1"
              size="hero"
              id={titleId}
              className={cn(
                "mkt-enter -ms-[0.04em] max-w-[11em]",
                textOnImage && "lg:max-w-[7.6em]"
              )}
            >
              {title}
            </MarketingHeading>
            <div
              className={cn(
                "mkt-enter mt-7 max-w-[30rem]",
                textOnImage && "lg:pointer-events-auto lg:mt-0 lg:max-w-[27.5rem]"
              )}
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              <p className="mkt-lead">{description}</p>
              {links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3">
                  {links.map((link) => (
                    <TextLink key={link.label} link={link} />
                  ))}
                </div>
              )}
            </div>
          </MarketingContainer>

          {image && (
            <div
              ref={frameRef}
              style={{ "--mkt-step": 2 } as React.CSSProperties}
              className={cn(
                "mkt-enter relative mt-[clamp(2.5rem,1.5rem+4vw,4rem)] aspect-4/5 overflow-hidden bg-(--mkt-wash) sm:aspect-3/2 lg:aspect-auto lg:h-[min(calc(100svh-5.5rem),58rem)] lg:min-h-[42rem]",
                textOnImage && "lg:mt-0"
              )}
            >
              <ThemedImage image={image} priority />

              {signs.length > 0 && placed && (
                <ul
                  aria-hidden={!shown}
                  className="pointer-events-none absolute inset-0 z-2 m-0 list-none p-0"
                >
                  {signs.map((sign, index) => {
                    const spot = placed[index]
                    if (!spot || spot.x < 8 || spot.x > spot.width - 8) return null
                    const Arrow = ARROWS[sign.arrow ?? "right"]
                    const align =
                      spot.x < spot.width * 0.3
                        ? "start"
                        : spot.x > spot.width * 0.7
                          ? "end"
                          : "center"
                    return (
                      <li
                        key={sign.label}
                        className="absolute"
                        style={
                          {
                            left: spot.x,
                            top: spot.y,
                            "--delay": `${index * 90}ms`,
                          } as React.CSSProperties
                        }
                      >
                        {/* Where it stands. */}
                        <span
                          className={cn(
                            "absolute -top-[5px] -left-[5px] size-2.5 rounded-full bg-white shadow-[0_0_0_1.5px_oklch(0.19_0_0)]",
                            "motion-safe:transition-[transform,opacity] motion-safe:delay-(--delay) motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                            shown ? "scale-100 opacity-100" : "scale-0 opacity-0"
                          )}
                        />
                        <span
                          className={cn(
                            "absolute bottom-[5px] left-0 h-5 w-px origin-bottom bg-[oklch(0.19_0_0)] sm:h-7 lg:h-9",
                            "motion-safe:transition-transform motion-safe:delay-(--delay) motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                            shown ? "scale-y-100" : "scale-y-0"
                          )}
                        />
                        {/* The sign itself, in the studio's lettering for the place. */}
                        <span
                          style={
                            align === "start"
                              ? { left: Math.max(8 - spot.x, -12) }
                              : align === "end"
                                ? {
                                    right: Math.max(8 - (spot.width - spot.x), -12),
                                  }
                                : undefined
                          }
                          className={cn(
                            "absolute bottom-[calc(5px+1.25rem)] flex items-center gap-2.5 rounded-[6px] bg-[oklch(0.19_0_0)] py-2 ps-2 pe-3.5 whitespace-nowrap text-white sm:bottom-[calc(5px+1.75rem)] sm:gap-3 sm:py-2.5 sm:ps-2.5 sm:pe-4 lg:bottom-[calc(5px+2.25rem)] lg:pe-5",
                            align === "center" && "left-0 -translate-x-1/2",
                            "motion-safe:transition-[opacity,translate] motion-safe:delay-[calc(var(--delay)+120ms)] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                            shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                          )}
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-[4px] bg-white text-[oklch(0.19_0_0)] sm:size-8 lg:size-9">
                            <Arrow
                              aria-hidden="true"
                              className="size-4 sm:size-[1.125rem]"
                              strokeWidth={2}
                            />
                          </span>
                          <span className="leading-none">
                            <span className="block text-[0.9375rem] tracking-[-0.01em] [font-weight:600] sm:text-[1.0625rem] lg:text-[1.1875rem]">
                              {sign.label}
                            </span>
                            {sign.note && (
                              <span className="mt-1 block text-[0.8125rem] text-white/75">
                                {sign.note}
                              </span>
                            )}
                          </span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}

              {signs.length > 0 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-2 lg:bottom-11">
                  <MarketingContainer
                    size="wide"
                    className="flex justify-end px-3 pb-3 sm:px-4 sm:pb-4 lg:px-(--mkt-gutter) lg:pb-0"
                  >
                    <button
                      type="button"
                      aria-pressed={shown}
                      onClick={() => setShown((value) => !value)}
                      className={cn(
                        "pointer-events-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-solid ps-4 pe-5 text-[0.9375rem] leading-none [font-weight:500] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 active:motion-safe:scale-[0.98]",
                        "motion-safe:transition-[background-color,color,border-color,scale] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        shown
                          ? "border-[oklch(0.19_0_0)] bg-white text-[oklch(0.19_0_0)] hover:bg-[oklch(0.95_0_0)]"
                          : "border-[oklch(0.19_0_0)] bg-[oklch(0.19_0_0)] text-white hover:bg-[oklch(0.28_0_0)]"
                      )}
                    >
                      <SignpostIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                      {shown ? "Hide" : "Show"} the {signsLabel}
                    </button>
                  </MarketingContainer>
                </div>
              )}
            </div>
          )}
        </div>
        {image && caption && (
          <MarketingContainer size="wide">
            <figcaption className="mkt-meta mt-4 flex justify-between gap-6">
              <span>{caption[0]}</span>
              {caption[1] && <span className="tabular-nums">{caption[1]}</span>}
            </figcaption>
          </MarketingContainer>
        )}
        {image && signs.length > 0 && (
          <p aria-live="polite" className="sr-only">
            {shown ? `Signs shown: ${signs.map((sign) => sign.label).join(", ")}.` : ""}
          </p>
        )}
      </figure>
    </MarketingSection>
  )
}

export type { EditorialSign, HeroEditorialStatementProps }
