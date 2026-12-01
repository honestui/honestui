import * as React from "react"

import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

export default function CheckboxWithDescriptionDemo() {
  const id = React.useId()

  return (
    <div className="flex items-start gap-2">
      <Checkbox
        id={id}
        aria-describedby={`${id}-description`}
        defaultChecked
      />
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>Email me about new comments</Label>
        <p id={`${id}-description`} className="text-xs text-muted-foreground">
          One email per thread, sent after 10 minutes without a reply.
        </p>
      </div>
    </div>
  )
}
