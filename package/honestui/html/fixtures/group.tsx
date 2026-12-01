import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

import { fixture } from "../fixture"

export default fixture({
  name: "group",
  parts: {
    "[data-slot=group] > [data-slot=separator]": "group-separator",
    "[data-slot=group] > :not([data-slot])": "group-item",
  },
  render: () => (
    <Group aria-label="Text alignment">
      <GroupItem>Left</GroupItem>
      <GroupSeparator />
      <GroupItem>Right</GroupItem>
    </Group>
  ),
})
