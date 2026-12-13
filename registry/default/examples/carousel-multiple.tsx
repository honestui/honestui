import { Building, CircleAlert, Clipboard, Key, Receipt, UserPlus, Wallet } from "honestui/icons"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/default/ui/carousel"

const templates = [
  { name: "Invoice", rows: "12 fields", icon: Receipt },
  { name: "Onboarding", rows: "8 steps", icon: UserPlus },
  { name: "Incident report", rows: "15 fields", icon: CircleAlert },
  { name: "Expense claim", rows: "9 fields", icon: Wallet },
  { name: "Access request", rows: "6 fields", icon: Key },
  { name: "Vendor review", rows: "11 fields", icon: Building },
  { name: "Release checklist", rows: "14 steps", icon: Clipboard },
]

export default function CarouselMultiple() {
  return (
    <Carousel aria-label="Form templates" className="@container w-full max-w-xl">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Templates</h3>
        <div className="flex gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
      <CarouselContent className="[--hui-carousel-gap:0.75rem]">
        {templates.map(({ name, rows, icon: Icon }) => (
          <CarouselItem
            key={name}
            className="basis-[calc(50%-0.375rem)] @md:basis-[calc((100%-1.5rem)/3)]"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-[var(--hui-radius-3)] border bg-background">
              <div aria-hidden="true" className="relative h-24 overflow-hidden border-b bg-[var(--hui-color-background-neutral-primary)]">
                <div className="absolute inset-x-[16%] top-4 grid gap-2 rounded-t-[var(--hui-radius-2)] border bg-background p-3 shadow-[var(--hui-shadow-feather)]">
                  <Icon className="size-4 text-[var(--hui-color-foreground-accent-primary-hover)]" />
                  <span className="h-1 w-3/4 rounded-full bg-foreground/20" />
                  <span className="h-1 w-1/2 rounded-full bg-foreground/10" />
                  <span className="h-5 rounded border" />
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold [overflow-wrap:anywhere]">{name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{rows}</p>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
