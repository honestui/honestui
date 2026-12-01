import { AspectRatio } from "@/registry/default/ui/aspect-ratio"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/default/ui/card"

const trails = [
  {
    name: "North valley",
    detail: "14 km, steep, 5 hours",
    src: "https://picsum.photos/id/29/800/600?grayscale",
    alt: "Snowy mountains above a valley",
  },
  {
    name: "Harbor beach",
    detail: "6 km, flat, 2 hours",
    src: "https://picsum.photos/id/12/900/400?grayscale",
    alt: "Rocks on a wide beach",
  },
]

export default function AspectRatioCards() {
  return (
    <div className="grid w-full max-w-lg gap-4 sm:grid-cols-2">
      {trails.map((trail) => (
        <Card key={trail.name} className="gap-4 overflow-hidden pt-0">
          <AspectRatio ratio={4 / 3} className="bg-muted">
            <img src={trail.src} alt={trail.alt} loading="lazy" />
          </AspectRatio>
          <CardHeader>
            <CardTitle>{trail.name}</CardTitle>
            <CardDescription>{trail.detail}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  )
}
