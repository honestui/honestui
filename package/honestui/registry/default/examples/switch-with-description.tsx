import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchWithDescription() {
  const id = React.useId()

  return (
    <div className="flex items-start gap-3">
      <Switch id={id} defaultChecked aria-describedby={`${id}-description`} />
      <div className="flex flex-col gap-1">
        <Label htmlFor={id}>Marketing emails</Label>
        <p
          id={`${id}-description`}
          className="text-xs text-muted-foreground"
        >
          Product news and offers, about twice a month.
        </p>
      </div>
    </div>
  )
}
