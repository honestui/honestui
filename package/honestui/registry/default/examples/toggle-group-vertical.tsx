import {
  Hand as HandIcon,
  MousePointer2 as MousePointer2Icon,
  PenLine as PenLineIcon,
} from "honestui/icons"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"

export default function ToggleGroupVertical() {
  return (
    <ToggleGroup
      orientation="vertical"
      defaultValue={["select"]}
      aria-label="Canvas tool"
    >
      <Toggle value="select" aria-label="Select">
        <MousePointer2Icon aria-hidden="true" />
      </Toggle>
      <Toggle value="pan" aria-label="Pan">
        <HandIcon aria-hidden="true" />
      </Toggle>
      <Toggle value="draw" aria-label="Draw">
        <PenLineIcon aria-hidden="true" />
      </Toggle>
    </ToggleGroup>
  )
}
