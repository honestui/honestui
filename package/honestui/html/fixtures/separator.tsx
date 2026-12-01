import { Separator } from "@/registry/default/ui/separator"

import { fixture } from "../fixture"

export default fixture({
  name: "separator",
  axes: {
    orientation: ["horizontal", "vertical"],
    size: ["full", "small", "half"],
    variant: ["primary", "secondary", "tertiary"],
  },
  render: ({ orientation, size, variant }) => (
    <Separator orientation={orientation as never} size={size as never} variant={variant as never} />
  ),
})
