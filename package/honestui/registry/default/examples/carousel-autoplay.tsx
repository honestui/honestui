import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPlayPause,
  CarouselPrevious,
} from "@/registry/default/ui/carousel"

const quotes = [
  { quote: "We moved our whole support team over in one afternoon.", name: "Riya Patel", role: "Head of Support, Northwind" },
  { quote: "The first tool our designers and engineers both like.", name: "Daniel Kim", role: "Design Lead, Harbor" },
  { quote: "Reports that took a day now take ten minutes.", name: "Chloe Martin", role: "Operations, Fieldnote" },
]

export default function CarouselAutoplay() {
  return (
    <Carousel aria-label="Customer quotes" autoPlay={5000} loop className="flex w-full max-w-md flex-col gap-3">
      <div className="order-last flex items-center justify-between gap-2">
        <CarouselPlayPause variant="ghost" />
        <CarouselDots />
        <div className="flex gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
      <CarouselContent>
        {quotes.map(({ quote, name, role }) => (
          <CarouselItem key={name}>
            <figure className="m-0 grid h-full content-between gap-6 rounded-[var(--hui-radius-4)] border-[0.5px] bg-background p-6 shadow-[var(--hui-shadow-feather)]">
              <blockquote className="m-0 text-lg font-medium text-balance">“{quote}”</blockquote>
              <figcaption className="flex items-center gap-3 text-sm">
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--hui-accent-3)] text-xs font-medium text-[var(--hui-accent-11)]">
                  {name.split(" ").map((part) => part[0]).join("")}
                </span>
                <span className="font-medium">
                  {name}
                  <span className="block text-xs font-normal text-muted-foreground">{role}</span>
                </span>
              </figcaption>
            </figure>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
