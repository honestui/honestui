"use client"

import { useState } from "react"

import { Button } from "@/registry/default/ui/button"
import { AspectRatio } from "@/registry/default/ui/aspect-ratio"

export default function AspectRatioDemo() {
  const [ratio, setRatio] = useState(16 / 9)

  return (
    <figure className="m-0 w-full max-w-md">
      <AspectRatio
        ratio={ratio}
        className="rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)]"
      >
        <img
          src="https://picsum.photos/id/29/1280/720"
          alt="Snowy mountains behind a wooded valley"
          width={1280}
          height={720}
        />
      </AspectRatio>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]">
        North trailhead
        <div className="flex gap-1" role="group" aria-label="Aspect ratio">
          {[
            [16, 9],
            [4, 3],
            [1, 1],
          ].map(([width, height]) => (
            <Button
              key={width}
              size="sm"
              className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              variant={ratio === width / height ? "secondary" : "ghost"}
              data-ratio={width / height}
              aria-pressed={ratio === width / height}
              onClick={() => setRatio(width / height)}
            >
              {width}:{height}
            </Button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
