"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuCloseOnClickDemo() {
  const [zoom, setZoom] = React.useState(100)

  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>
        Zoom: {zoom}%
      </MenuTrigger>
      <MenuPopup>
        <MenuItem
          closeOnClick={false}
          disabled={zoom === 200}
          onClick={() => setZoom(zoom + 10)}
        >
          Zoom in
        </MenuItem>
        <MenuItem
          closeOnClick={false}
          disabled={zoom === 50}
          onClick={() => setZoom(zoom - 10)}
        >
          Zoom out
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={() => setZoom(100)}>Reset to 100%</MenuItem>
      </MenuPopup>
    </Menu>
  )
}
