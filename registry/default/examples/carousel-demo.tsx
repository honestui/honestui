import { Bolt, History, Layers, Table } from "honestui/icons"

import {
  Card,
  CardDescription,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselDots,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/default/ui/carousel"

const releases = [
  {
    version: "v2.4",
    icon: Layers,
    title: "Density tokens",
    description: "Compact, default, and comfortable spacing from one attribute.",
    detail: "Tables, menus, and forms read the same density so a dense screen stays consistent.",
  },
  {
    version: "v2.3",
    icon: Table,
    title: "Paste table",
    description: "Paste rows from a spreadsheet and review them before import.",
    detail: "Every cell is validated in place, with the failing rows kept for correction.",
  },
  {
    version: "v2.2",
    icon: History,
    title: "Change review",
    description: "Show what an edit changes before anyone confirms it.",
    detail: "Field-level diffs with an audit trail of who approved each change.",
  },
  {
    version: "v2.1",
    icon: Bolt,
    title: "Async action",
    description: "Buttons that report pending, success, failure, and undo.",
    detail: "The label says what happened, and Undo stays available for a few seconds.",
  },
]

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Recent releases" className="w-full max-w-sm">
      <CarouselContent>
        {releases.map((release) => (
          <CarouselItem key={release.version}>
            <Card className="h-full">
              <CardHeader>
                <div className="mb-3 flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary-hover)]">
                    <release.icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {release.version}
                  </span>
                </div>
                <CardTitle>{release.title}</CardTitle>
                <CardDescription>{release.description}</CardDescription>
              </CardHeader>
              <CardPanel className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]">
                {release.detail}
              </CardPanel>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="mt-[var(--hui-space-4)] flex items-center justify-between gap-2">
        <CarouselPrevious />
        <CarouselDots />
        <CarouselNext />
      </div>
    </Carousel>
  )
}
