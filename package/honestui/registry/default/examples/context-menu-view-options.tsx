"use client"

import { useState } from "react"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/registry/default/ui/context-menu"

export default function ContextMenuViewOptions() {
  const [rulers, setRulers] = useState(true)
  const [grid, setGrid] = useState(false)
  const [snap, setSnap] = useState(true)
  const [zoom, setZoom] = useState("100")

  return (
    <ContextMenu>
      <ContextMenuTrigger
        tabIndex={0}
        className="flex min-h-40 w-full max-w-md items-center justify-center rounded-[var(--hui-radius-3)] border border-dashed border-[var(--hui-color-border-field)] p-6 text-center text-sm text-muted-foreground"
      >
        Right-click the canvas
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Canvas options" className="w-56">
        <ContextMenuCheckboxItem checked={rulers} onCheckedChange={setRulers}>
          Rulers
          <ContextMenuShortcut>⇧R</ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
          Pixel grid
          <ContextMenuShortcut>⇧&apos;</ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={snap} onCheckedChange={setSnap}>
          Snap to objects
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Zoom</ContextMenuLabel>
          <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
            <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
            <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
            <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}
