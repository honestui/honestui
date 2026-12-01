import { Textarea } from "@/registry/default/ui/textarea"

import { fixture } from "../fixture"

export default fixture({
  name: "textarea",
  axes: {
    size: ["large", "small"],
    variant: ["default", "borderless"],
  },
  render: ({ size, variant }) => (
    <Textarea size={size as never} variant={variant as never} placeholder="Tell us what happened" />
  ),
})
