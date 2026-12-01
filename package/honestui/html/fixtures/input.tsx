import { Input } from "@/registry/default/ui/input"

import { fixture } from "../fixture"

export default fixture({
  name: "input",
  axes: {
    size: ["default", "sm", "lg"],
    variant: ["default", "borderless"],
    type: { values: ["text", "search", "file"], on: "input", attr: "type", modifier: false },
  },
  render: ({ size, variant, type }) => (
    <Input size={size as never} variant={variant as never} type={type as string} placeholder="name@example.com" />
  ),
})
