import { Button } from "@/registry/default/ui/button"

import { fixture } from "../fixture"

export default fixture({
  name: "button",
  axes: {
    variant: ["default", "accent", "destructive", "secondary", "outline", "destructive-outline", "ghost", "link"],
    size: ["default", "xs", "sm", "lg", "xl", "icon", "icon-sm", "icon-lg"],
  },
  render: ({ variant, size }) => (
    <Button variant={variant as never} size={size as never}>
      Save changes
    </Button>
  ),
})
