import { Toggle, ToggleGroup, ToggleGroupSeparator } from "@/registry/default/ui/toggle"

import { fixture } from "../fixture"

const sizes = ["default", "1", "2", "3", "4", "sm", "lg"]

export default fixture({
  name: "toggle",
  axes: {
    size: { values: sizes, on: "toggle", attr: "data-size" },
    variant: { values: ["default", "outline"], on: "toggle" },
  },
  render: ({ size, variant }) => (
    <Toggle size={size as never} variant={variant as never} defaultPressed aria-label="Bold">
      Bold
    </Toggle>
  ),
  groups: [
    {
      parts: {
        // A Toggle inside a group gets the group's classes merged into its own.
        "[data-slot=toggle-group] > [data-slot=toggle]": "toggle-group-item",
        // A Separator with the group's margins merged into its classes.
        "[data-slot=toggle-group] > [data-slot=separator]": "toggle-group-separator",
      },
      axes: {
        // Named apart from the Toggle's own `size`: both select by `data-size`.
        "group-size": { values: sizes, on: "toggle-group", attr: "data-size" },
        "group-variant": { values: ["default", "outline"], on: "toggle-group", attr: "data-variant" },
        orientation: {
          values: ["horizontal", "vertical"],
          on: "toggle-group",
          attr: "data-orientation",
          modifier: false,
        },
        "separator-orientation": {
          values: ["vertical", "horizontal"],
          on: "toggle-group-separator",
          attr: "data-orientation",
        },
      },
      render: (values) => (
        <ToggleGroup
          size={values["group-size"] as never}
          variant={values["group-variant"] as never}
          orientation={values.orientation as never}
          defaultValue={["left"]}
        >
          <Toggle value="left">Left</Toggle>
          <ToggleGroupSeparator orientation={values["separator-orientation"] as never} />
          <Toggle value="right">Right</Toggle>
        </ToggleGroup>
      ),
    },
  ],
})
