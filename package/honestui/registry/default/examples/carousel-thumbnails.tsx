"use client"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  useCarousel,
} from "@/registry/default/ui/carousel"
import { cn } from "@/lib/utils"

const photos = [
  { id: 29, alt: "Snowy mountains above a valley", caption: "North valley" },
  { id: 12, alt: "Rocks on a wide beach", caption: "Harbor beach" },
  { id: 28, alt: "Forest with a fallen log", caption: "Cedar forest" },
  { id: 43, alt: "Bridge and skyline at night", caption: "City bridge" },
]

function Thumbnails() {
  const { index, scrollTo } = useCarousel()

  return (
    <div className="mt-3 grid grid-cols-4 gap-3">
      {photos.map((photo, photoIndex) => (
        <button
          key={photo.id}
          type="button"
          aria-label={`Show ${photo.caption}`}
          aria-current={photoIndex === index ? "true" : undefined}
          onClick={() => scrollTo(photoIndex)}
          className={cn(
            "cursor-pointer overflow-hidden rounded-[var(--hui-radius-2)] outline-none ring-offset-2 ring-offset-background focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4",
            photoIndex === index
              ? "ring-2 ring-foreground"
              : "opacity-60 hover:opacity-100"
          )}
        >
          <img
            src={`https://picsum.photos/id/${photo.id}/240/180`}
            alt=""
            className="aspect-[4/3] w-full bg-muted object-cover shadow-[var(--hui-shadow-feather)]"
          />
        </button>
      ))}
    </div>
  )
}

export default function CarouselThumbnails() {
  return (
    <Carousel aria-label="Trip photos" className="w-full max-w-sm">
      <CarouselContent>
        {photos.map((photo) => (
          <CarouselItem key={photo.id} aria-label={photo.caption}>
            <img
              src={`https://picsum.photos/id/${photo.id}/800/500`}
              alt={photo.alt}
              className="aspect-[8/5] w-full rounded-[var(--hui-radius-3)] bg-muted object-cover shadow-[var(--hui-shadow-feather)]"
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <Thumbnails />
    </Carousel>
  )
}
