import { Badge, BadgeClose } from "@/registry/default/ui/badge"

import { fixture } from "../fixture"

export default fixture({
  name: "badge",
  axes: {
    variant: ["default", "destructive", "outline", "secondary", "info", "success", "warning", "error", "purple", "iris", "sky", "cyan", "grass", "lime", "gold", "pink", "crimson"],
    appearance: ["soft", "outline", "plain"],
    dot: [false, true],
    size: ["default", "sm", "lg"],
  },
  render: ({ variant, appearance, dot, size }) => (
    <Badge variant={variant as never} appearance={appearance as never} dot={Boolean(dot)} size={size as never}>
      Beta
    </Badge>
  ),
  groups: [
    {
      parts: { "[data-slot=badge-close] > svg": "badge-close-icon" },
      render: () => (
        <Badge>
          Design
          <BadgeClose aria-label="Remove Design" />
        </Badge>
      ),
    },
  ],
})
