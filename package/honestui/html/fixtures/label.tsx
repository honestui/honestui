import { Label } from "@/registry/default/ui/label"

import { fixture } from "../fixture"

export default fixture({
  name: "label",
  render: () => (
    <Label htmlFor="email" required>
      Email address
    </Label>
  ),
})
