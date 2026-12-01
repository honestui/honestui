import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

import { fixture } from "../fixture"

export default fixture({
  name: "radio-group",
  element: "hui-radio-group",
  render: () => (
    <RadioGroup defaultValue="email">
      <Radio value="email" />
      <Radio value="sms" />
    </RadioGroup>
  ),
})
