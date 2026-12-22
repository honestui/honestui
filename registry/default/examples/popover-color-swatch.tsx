"use client"

import * as React from "react"
import { Check as CheckIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Popover,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

const colors = [
  { name: "Blue", className: "bg-blue-600" },
  { name: "Green", className: "bg-emerald-700" },
  { name: "Orange", className: "bg-orange-700" },
  { name: "Pink", className: "bg-rose-600" },
] as const

export default function PopoverColorSwatch() {
  const [selected, setSelected] = React.useState<(typeof colors)[number]>(colors[0])

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>
        <span aria-hidden="true" className={`size-3 rounded-full forced-color-adjust-none ${selected.className}`} />
        Label color: {selected.name}
      </PopoverTrigger>
      <PopoverPopup>
        <PopoverTitle className="mb-3">Label color</PopoverTitle>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color.name}
              type="button"
              aria-label={color.name}
              aria-pressed={color.name === selected.name}
              onClick={() => setSelected(color)}
              className={`flex size-8 cursor-pointer items-center justify-center rounded-full border-0 text-white outline-none forced-color-adjust-none forced-colors:focus-visible:[outline:2px_solid_CanvasText] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 ${color.className}`}
            >
              {color.name === selected.name ? <CheckIcon className="size-4" /> : null}
            </button>
          ))}
        </div>
      </PopoverPopup>
    </Popover>
  )
}
