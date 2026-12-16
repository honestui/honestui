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
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
   * Set the type in white over the photo on large screens. A graduated
   * shadow protects the text. Set to false to keep type and image separate.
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
  src: "/marketing/museum.webp",
  alt: "A visitor approaches the red entrance of the seafront museum under a concrete canopy.",
  position: "49% 54%",
}

const DEFAULT_SIGNS: EditorialSign[] = [
  { label: "Miradouro", note: "Viewpoint", arrow: "left", x: 0.36, y: 0.692 },
  { label: "Museu", note: "Entrance", arrow: "up", x: 0.555, y: 0.525 },
  { label: "Pátio", note: "Courtyard", arrow: "right", x: 0.687, y: 0.76 },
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

/** Full-bleed architecture with a wayfinding layer registered to the photo. */
export function HeroEditorialStatement({
  title = (
    <>
      A sense
      <br />
      of place.
    </>
  ),
  description = "Ferrow is a design studio in Porto. We create identities and wayfinding for museums, hotels and public spaces.",
  links = DEFAULT_LINKS,
  image: imageProp,
  caption = ["Museu da Ribeira, Porto", "Identity & wayfinding, 2025"],
  signs: signsProp,
  signsLabel = "wayfinding",
  imageSize = { width: 1774, height: 887 },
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

  const onPhoto = "lg:[--mkt-ink:white] lg:[--mkt-ink-soft:white] lg:[--mkt-line-strong:#fffa]"

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn("pt-[clamp(2rem,6vw,5rem)]", textOnImage && "lg:pt-0", className)}
    >
      <figure className="m-0">
        <div className={cn("relative", textOnImage && "lg:isolate lg:grid")}>
          <MarketingContainer
            size="wide"
            className={cn(
              textOnImage &&
                "lg:pointer-events-none lg:z-1 lg:flex lg:flex-col lg:justify-between lg:gap-28 lg:py-[clamp(3rem,5vw,5rem)] lg:[grid-area:1/1]",
              textOnImage && onPhoto
            )}
          >
            <MarketingHeading
              as="h1"
              size="hero"
              id={titleId}
              className={cn(
                "mkt-enter -ms-[0.04em] max-w-[11em] text-[clamp(3rem,15vw,6rem)] leading-[0.97] tracking-[-0.04em] lg:text-[clamp(6rem,9.6vw,9.5rem)]",
                textOnImage && "lg:max-w-[6em]"
              )}
            >
              {title}
            </MarketingHeading>
            <div
              className={cn(
                "mkt-enter mt-7 max-w-[30rem]",
                textOnImage && "lg:pointer-events-auto lg:mt-0 lg:max-w-[min(31vw,24rem)]"
              )}
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              <p className="mkt-lead">{description}</p>
              {links.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
                  {links.map((link) => (
                    <TextLink
                      key={link.label}
                      link={link}
                      className="rounded-none border-b border-current pb-1 hover:no-underline [&_svg]:-rotate-45"
                    />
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
                "relative mt-9 aspect-[4/5] overflow-hidden bg-(--mkt-wash) sm:aspect-[3/2] lg:mt-14 lg:aspect-auto lg:min-h-[clamp(40rem,100svh-5rem,58rem)]",
                textOnImage && "lg:mt-0 lg:[grid-area:1/1]"
              )}
            >
              <ThemedImage image={image} priority />
              {textOnImage && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#0d0a0685,transparent_62%),radial-gradient(ellipse_56%_42%_at_left_bottom,#0d0a06c9,transparent),linear-gradient(0deg,#0d0a0666,transparent_35%)] lg:block"
                />
              )}

              {signs.length > 0 && placed && (
                <ul aria-hidden={!shown} className="pointer-events-none absolute inset-0 z-2 m-0 list-none p-0">
                  {signs.map((sign, index) => {
                    const spot = placed[index]
                    if (!spot || spot.x < 8 || spot.x > spot.width - 8) return null
                    const Arrow = ARROWS[sign.arrow ?? "right"]
                    const align =
                      spot.x < spot.width * 0.3 ? "start" : spot.x > spot.width * 0.7 ? "end" : "center"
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
                            "absolute bottom-[5px] left-0 h-5 w-px origin-bottom bg-white sm:h-7 lg:h-9",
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
                            "absolute bottom-[calc(5px+1.25rem)] flex items-center gap-1.5 rounded-[3px] bg-[#1a1714] py-1.5 ps-1.5 pe-2.5 whitespace-nowrap text-white sm:bottom-[calc(5px+1.75rem)] sm:gap-3 sm:py-2.5 sm:ps-2.5 sm:pe-4 lg:bottom-[calc(5px+2.25rem)] lg:pe-5",
                            align === "center" && "left-0 -translate-x-1/2",
                            "motion-safe:transition-[opacity,translate] motion-safe:delay-[calc(var(--delay)+120ms)] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                            shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                          )}
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-[2px] bg-[#ff6439] text-[#19120d] sm:size-8 lg:size-9">
                            <Arrow aria-hidden="true" className="size-4 sm:size-[1.125rem]" strokeWidth={2} />
                          </span>
                          <span className="leading-none">
                            <span className="block text-[0.9375rem] tracking-[-0.01em] [font-weight:600] sm:text-[1.0625rem] lg:text-[1.1875rem]">
                              {sign.label}
                            </span>
                            {sign.note && (
                              <span className="mt-1 hidden text-[0.8125rem] text-white/80 sm:block">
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
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-2 lg:bottom-[clamp(3rem,5vw,5rem)]">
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
                          : "border-white/40 bg-black/55 text-white backdrop-blur-md hover:bg-black/80"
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
            <figcaption className="mkt-meta mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1">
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
