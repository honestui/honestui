import { Badge } from "@/registry/default/ui/badge"

import { fixture } from "../fixture"

export default fixture({
  name: "badge",
  axes: {
    variant: ["default", "destructive", "outline", "secondary", "info", "success", "warning", "error"],
    appearance: ["soft", "outline", "plain"],
    dot: [false, true],
    size: ["default", "sm", "lg"],
  },
  render: ({ variant, appearance, dot, size }) => (
    <Badge variant={variant as never} appearance={appearance as never} dot={Boolean(dot)} size={size as never}>
      Beta
    </Badge>
  ),
})
