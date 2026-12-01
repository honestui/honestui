import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const

export default function GroupSizes() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      {sizes.map(({ size, label }) => (
        <Group key={size} aria-label={`Photo navigation, ${label.toLowerCase()}`}>
          <GroupItem render={<Button variant="ghost" size={size} />}>
            <ArrowLeftIcon />
            Previous
          </GroupItem>
          <GroupSeparator />
          <GroupItem render={<Button variant="ghost" size={size} />}>
            Next
            <ArrowRightIcon />
          </GroupItem>
        </Group>
      ))}
    </div>
  )
}
