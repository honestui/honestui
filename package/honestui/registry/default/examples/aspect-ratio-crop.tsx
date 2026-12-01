import { AspectRatio } from "@/registry/default/ui/aspect-ratio"

const src = "https://picsum.photos/id/64/600/800?grayscale"

const crops = [
  { label: "Center (default)", className: "", imageClassName: "" },
  { label: "Top", className: "", imageClassName: "object-top" },
  {
    label: "Whole image",
    className: "[&>img]:object-contain",
    imageClassName: "",
  },
]

export default function AspectRatioCrop() {
  return (
    <div className="grid w-full max-w-xl grid-cols-3 gap-4">
      {crops.map((crop) => (
        <figure key={crop.label} className="m-0 grid gap-2">
          <AspectRatio
            ratio={4 / 3}
            className={`rounded-[var(--hui-radius-2)] bg-muted ${crop.className}`}
          >
            <img
              src={src}
              alt="Person in sunglasses holding flowers in a field"
              className={crop.imageClassName}
            />
          </AspectRatio>
          <figcaption className="text-xs text-muted-foreground">
            {crop.label}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
