import {
  TextAlignCenter as AlignCenterIcon,
  TextAlignStart as AlignStartIcon,
} from "honestui/icons"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function ToggleSizes() {
  return (
    <div className="flex flex-wrap items-end gap-8">
      {sizes.map(({ size, label }) => (
        <div key={size} className="grid justify-items-center gap-3">
          <Toggle size={size} defaultPressed>
            {label}
          </Toggle>
          <ToggleGroup
            size={size}
            defaultValue={["start"]}
            aria-label={`Alignment, ${label.toLowerCase()}`}
          >
            <Toggle value="start" aria-label="Align start">
              <AlignStartIcon aria-hidden="true" />
            </Toggle>
            <Toggle value="center" aria-label="Align center">
              <AlignCenterIcon aria-hidden="true" />
            </Toggle>
          </ToggleGroup>
        </div>
      ))}
    </div>
  )
}
