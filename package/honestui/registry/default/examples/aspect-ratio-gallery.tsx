import { AspectRatio } from "@/registry/default/ui/aspect-ratio"

const photos = [
  { id: 12, size: "600/300", alt: "Rocks on a wide beach" },
  { id: 57, size: "300/600", alt: "Empty city street between tall buildings" },
  { id: 28, size: "600/300", alt: "Forest with a fallen log" },
  { id: 29, size: "300/600", alt: "Snowy mountains above a valley" },
  { id: 20, size: "600/300", alt: "Desk with an open magazine and a laptop" },
  { id: 43, size: "300/600", alt: "Bridge and skyline at night" },
]

export default function AspectRatioGallery() {
  return (
    <ul className="m-0 grid w-full max-w-md list-none grid-cols-3 gap-[var(--hui-space-2)] p-0">
      {photos.map((photo) => (
        <li key={photo.id}>
          {/* Mixed source sizes crop to the same square, so rows stay even. */}
          <AspectRatio className="rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-secondary)]">
            <img
              src={`https://picsum.photos/id/${photo.id}/${photo.size}?grayscale`}
              alt={photo.alt}
              loading="lazy"
            />
          </AspectRatio>
        </li>
      ))}
    </ul>
  )
}
