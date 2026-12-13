import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/default/ui/carousel"

const photos = [
  { id: 29, alt: "Snowy mountains above a valley", caption: "North valley" },
  { id: 12, alt: "Rocks on a wide beach", caption: "Harbor beach" },
  { id: 28, alt: "Forest with a fallen log", caption: "Cedar forest" },
  { id: 43, alt: "Bridge and skyline at night", caption: "City bridge" },
]

export default function CarouselLoop() {
  return (
    <Carousel aria-label="Landscape slideshow" loop className="w-full max-w-sm">
      <CarouselContent>
        {photos.map((photo) => (
          <CarouselItem key={photo.id} aria-label={photo.caption}>
            <figure className="m-0 grid gap-2">
              <img
                src={`https://picsum.photos/id/${photo.id}/800/500`}
                alt={photo.alt}
                className="aspect-[8/5] w-full rounded-[var(--hui-radius-3)] bg-muted object-cover shadow-[var(--hui-shadow-feather)]"
              />
              <figcaption className="text-sm text-muted-foreground">
                {photo.caption}
              </figcaption>
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-3 flex justify-end gap-2">
        <CarouselPrevious />
        <CarouselNext />
      </div>
    </Carousel>
  )
}
