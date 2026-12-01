import { Badge } from "@/registry/default/ui/badge"

import { fixture } from "../fixture"

export default fixture({
  name: "badge",
  axes: {
    variant: ["default", "destructive", "outline", "secondary", "info", "success", "warning", "error"],
    size: ["default", "sm", "lg"],
  },
  render: ({ variant, size }) => (
    <Badge variant={variant as never} size={size as never}>
      Beta
    </Badge>
  ),
})
