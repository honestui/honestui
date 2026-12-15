import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchCardDemo() {
  const id = React.useId()

  return (
    <Label
      htmlFor={id}
      className="flex items-center gap-6 rounded-sm border-[0.5px] p-3 border-[var(--hui-color-border-base-primary)] motion-safe:transition-colors hover:bg-[var(--hui-color-background-base-secondary)] has-data-checked:border-transparent has-data-checked:bg-[var(--hui-color-background-neutral-primary)] has-data-checked:hover:bg-[var(--hui-color-background-neutral-secondary)]"
    >
      <div className="flex flex-col gap-1">
        <p className="text-sm leading-4">Notifications</p>
        <p className="text-xs text-muted-foreground">
          Mentions, replies, and direct messages.
        </p>
      </div>
      <Switch id={id} defaultChecked />
    </Label>
  )
}
