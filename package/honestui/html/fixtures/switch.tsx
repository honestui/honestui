import { Switch } from "@/registry/default/ui/switch"

import { fixture } from "../fixture"

export default fixture({
  name: "switch",
  element: "hui-switch",
  axes: {
    size: { values: ["default", "sm", "lg"], on: "switch" },
    thumbIcon: { values: [false, true], on: "switch-thumb", attr: "data-icon" },
  },
  render: ({ size, thumbIcon }) => (
    <Switch
      defaultChecked
      size={size as never}
      thumbIcon={
        thumbIcon ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12l5 5 9-10" />
          </svg>
        ) : undefined
      }
    />
  ),
})
