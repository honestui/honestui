import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"

import { fixture } from "../fixture"

export default fixture({
  name: "group",
  parts: {
    "[data-slot=group] > [data-slot=separator]": "group-separator",
    "[data-slot=group] > :not([data-slot])": "group-item",
  },
  axes: {
    orientation: { values: ["horizontal", "vertical"], on: "group" },
  },
  render: ({ orientation }) => (
    <Group aria-label="Text alignment" orientation={orientation as never}>
      <GroupItem>Left</GroupItem>
      <GroupSeparator orientation={orientation === "vertical" ? "horizontal" : "vertical"} />
      <GroupItem>Right</GroupItem>
    </Group>
  ),
})
