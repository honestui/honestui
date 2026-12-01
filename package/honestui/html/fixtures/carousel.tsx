import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/default/ui/carousel"

import { fixture } from "../fixture"

export default fixture({
  name: "carousel",
  element: "hui-carousel",
  parts: {
    "[data-slot=carousel-previous] > svg": "carousel-previous-icon",
    "[data-slot=carousel-next] > svg": "carousel-next-icon",
    "[data-slot=carousel-dot] > span": "carousel-dot-indicator",
  },
  axes: {
    orientation: { values: ["horizontal", "vertical"], attr: "data-orientation" },
  },
  render: ({ orientation }) => (
    <Carousel aria-label="Featured templates" orientation={orientation as never}>
      <CarouselContent>
        <CarouselItem>Invoice</CarouselItem>
        <CarouselItem>Receipt</CarouselItem>
        <CarouselItem>Quote</CarouselItem>
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselDots />
    </Carousel>
  ),
})
