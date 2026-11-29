import * as React from "react"

import { cn } from "@/lib/utils"

import type { MarketingImage } from "./types"

interface ThemedImageProps {
  image: MarketingImage
  priority?: boolean
  className?: string
}

/** One image, or a light and dark pair. Fills its positioned parent. */
function ThemedImage({ image, priority = false, className }: ThemedImageProps) {
  const shared = {
    decoding: "async" as const,
    draggable: false,
    style: image.position ? { objectPosition: image.position } : undefined,
  }
  const classes = cn("mkt-image absolute inset-0 size-full object-cover", className)
  const picture = (src: string, theme?: "light" | "dark") => {
    const img = (
      // Copied into any React project, so it cannot assume next/image.
      <img
        src={src}
        alt={image.alt}
        data-for={theme}
        loading={priority && theme !== "dark" ? "eager" : "lazy"}
        fetchPriority={priority && theme !== "dark" ? "high" : undefined}
        className={classes}
        {...shared}
      />
    )
    return image.srcMobile && theme !== "dark" ? (
      <picture>
        <source media="(max-width: 47.99rem)" srcSet={image.srcMobile} />
        {img}
      </picture>
    ) : (
      img
    )
  }

  if (!image.srcDark) return picture(image.src)

  return (
    <>
      {picture(image.src, "light")}
      {picture(image.srcDark, "dark")}
    </>
  )
}

interface MediaFrameProps extends React.ComponentProps<"figure"> {
  image: MarketingImage
  /** Width over height, such as "3 / 2". */
  ratio?: string
  /** A taller or squarer crop for small screens. */
  ratioMobile?: string
  caption?: React.ReactNode
  priority?: boolean
  /** Full-bleed media keeps square corners. */
  bleed?: boolean
}

/** Image proportions and captions, the same everywhere. */
function MediaFrame({
  image,
  ratio = "3 / 2",
  ratioMobile,
  caption,
  priority,
  bleed = false,
  className,
  style,
  ...props
}: MediaFrameProps) {
  return (
    <figure
      data-slot="media-frame"
      className={cn("m-0", className)}
      style={
        {
          "--ratio": ratio,
          "--ratio-mobile": ratioMobile ?? ratio,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div
        className={cn(
          "relative aspect-(--ratio-mobile) overflow-hidden bg-(--mkt-wash) md:aspect-(--ratio)",
          !bleed && "rounded-(--mkt-radius-panel)"
        )}
      >
        <ThemedImage image={image} priority={priority} />
      </div>
      {caption && <figcaption className="mkt-meta mt-3.5">{caption}</figcaption>}
    </figure>
  )
}

export { MediaFrame, ThemedImage }
export type { MediaFrameProps, ThemedImageProps }
