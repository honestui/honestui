"use client"

import * as React from "react"
import {
  Minus as MinusIcon,
  Plus as PlusIcon,
  Scan as ScanIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

export default function GroupVertical() {
  const [zoom, setZoom] = React.useState(100)

  return (
    <div className="grid w-14 justify-items-center gap-2">
      <Group orientation="vertical" aria-label="Zoom">
        <GroupItem
          render={<Button variant="ghost" size="icon" aria-label="Zoom in" disabled={zoom === 200} />}
          onClick={() => setZoom(zoom + 25)}
        >
          <PlusIcon />
        </GroupItem>
        <GroupSeparator orientation="horizontal" />
        <GroupItem
          render={<Button variant="ghost" size="icon" aria-label="Zoom out" disabled={zoom === 25} />}
          onClick={() => setZoom(zoom - 25)}
        >
          <MinusIcon />
        </GroupItem>
        <GroupSeparator orientation="horizontal" />
        <GroupItem
          render={<Button variant="ghost" size="icon" aria-label="Reset zoom" />}
          onClick={() => setZoom(100)}
        >
          <ScanIcon />
        </GroupItem>
      </Group>
      <output aria-label="Zoom level" className="text-xs text-muted-foreground tabular-nums">
        {zoom}%
      </output>
    </div>
  )
}
