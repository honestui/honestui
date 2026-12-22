import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

const settings = [
  {
    title: "Mentions",
    description: "Someone mentions you in a comment.",
    enabled: true,
  },
  {
    title: "Assigned tasks",
    description: "A task is assigned to you.",
    enabled: true,
  },
  {
    title: "Weekly summary",
    description: "What changed in your projects, every Monday.",
    enabled: false,
  },
]

export default function SwitchSettingsList() {
  const id = React.useId()

  return (
    <div className="w-full max-w-md divide-y rounded-md border">
      {settings.map((setting, index) => (
        <Label
          htmlFor={`${id}-${index}`}
          key={setting.title}
          className="flex w-full cursor-pointer items-center justify-between gap-6 p-4"
        >
          <span className="grid gap-0.5 text-sm">
            <span id={`${id}-title-${index}`} className="font-medium">{setting.title}</span>
            <span id={`${id}-description-${index}`} className="text-[var(--hui-font-size-control-sm,13px)] font-normal text-muted-foreground">
              {setting.description}
            </span>
          </span>
          <Switch
            id={`${id}-${index}`}
            aria-labelledby={`${id}-title-${index}`}
            aria-describedby={`${id}-description-${index}`}
            defaultChecked={setting.enabled}
          />
        </Label>
      ))}
    </div>
  )
}
