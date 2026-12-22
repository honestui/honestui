import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchCardDemo() {
  const id = React.useId()

  return (
    <Label
      htmlFor={id}
      className="flex items-center gap-6 rounded-[var(--hui-radius-3)] border-[0.5px] p-3 border-[var(--hui-color-border-base-primary)] motion-safe:transition-colors hover:bg-[var(--hui-color-background-base-secondary)] has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[color-mix(in_oklab,var(--hui-accent-9)_6%,transparent)] has-data-checked:hover:bg-[color-mix(in_oklab,var(--hui-accent-9)_9%,transparent)]"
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
