import { Checkbox, CheckboxGroup } from "@/registry/default/ui/checkbox"

import { fixture } from "../fixture"

export default fixture({
  name: "checkbox",
  element: "hui-checkbox-group",
  parts: {
    "[data-slot=checkbox-indicator] > svg > path": "checkbox-tick",
  },
  axes: {
    size: ["large", "small"],
    orientation: { values: ["vertical", "horizontal"], on: "checkbox-group" },
  },
  render: ({ size, orientation }) => (
    <CheckboxGroup orientation={orientation as never} defaultValue={["email"]}>
      <Checkbox size={size as never} value="email" />
      <Checkbox size={size as never} value="sms" />
    </CheckboxGroup>
  ),
})
