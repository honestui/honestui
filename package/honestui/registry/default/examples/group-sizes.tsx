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
    <div className="@container flex w-full flex-wrap items-center justify-center gap-4">
      {sizes.map(({ size, label }) => (
        <Group key={size} aria-label={`Photo navigation, ${label.toLowerCase()}`}>
          <GroupItem render={<Button variant="ghost" size={size} className="@max-[14rem]:px-2" />}>
            <ArrowLeftIcon aria-hidden="true" className="rtl:rotate-180" />
            Previous
          </GroupItem>
          <GroupSeparator />
          <GroupItem render={<Button variant="ghost" size={size} className="@max-[14rem]:px-2" />}>
            Next
            <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
          </GroupItem>
        </Group>
      ))}
    </div>
  )
}
