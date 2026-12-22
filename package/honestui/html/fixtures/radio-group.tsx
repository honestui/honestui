import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

import { fixture } from "../fixture"

export default fixture({
  name: "radio-group",
  element: "hui-radio-group",
  axes: {
    size: { values: ["large", "small"], on: "radio" },
    orientation: { values: ["vertical", "horizontal"], on: "radio-group" },
  },
  render: ({ size, orientation }) => (
    <RadioGroup orientation={orientation as never} defaultValue="email">
      <Radio size={size as never} value="email" />
      <Radio size={size as never} value="sms" />
    </RadioGroup>
  ),
})
