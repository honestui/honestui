"use client"

import * as React from "react"
import { Grid2x2 as Grid2X2Icon, List as ListIcon } from "honestui/icons"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

const files = ["Homepage.fig", "Logo.svg", "Launch plan.pdf", "Icons.zip"]

export default function ToggleViewMode() {
  const [view, setView] = React.useState("grid")

  return (
    <div className="grid w-full max-w-xs gap-4">
      <ToggleGroup
        value={[view]}
        onValueChange={([next]) => {
          // Pressing the active view again would clear it, so keep the last one.
          if (next) setView(next)
        }}
        aria-label="File view"
      >
        <Toggle value="grid" aria-label="Grid">
          <Grid2X2Icon aria-hidden="true" />
        </Toggle>
        <Toggle value="list" aria-label="List">
          <ListIcon aria-hidden="true" />
        </Toggle>
      </ToggleGroup>
      <ul
        className={
          view === "grid"
            ? "grid min-h-40 grid-cols-2 content-start gap-2"
            : "grid min-h-40 content-start gap-1"
        }
      >
        {files.map((file) => (
          <li
            key={file}
            className={
              view === "grid"
                ? "flex h-18 items-end rounded-md bg-muted p-3 text-sm"
                : "rounded-md bg-muted px-3 py-1.5 text-sm"
            }
          >
            {file}
          </li>
        ))}
      </ul>
    </div>
  )
}
