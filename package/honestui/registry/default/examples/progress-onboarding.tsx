"use client"

import * as React from "react"

import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@/registry/default/ui/progress"

const steps = ["Create a workspace", "Invite your team", "Import a project"]

export default function ProgressOnboarding() {
  const [done, setDone] = React.useState<string[]>([steps[0]])

  return (
    <div className="grid w-full max-w-xs gap-5">
      <Progress
        value={done.length}
        max={steps.length}
        getAriaValueText={(_formatted, value) => `${value} of ${steps.length} steps done`}
      >
        <div className="flex items-center justify-between gap-2">
          <ProgressLabel>Set up your workspace</ProgressLabel>
          <ProgressValue>{(_formatted, value) => `${value} of ${steps.length}`}</ProgressValue>
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
      <div className="grid gap-3">
        {steps.map((step) => (
          <Label key={step}>
            <Checkbox
              checked={done.includes(step)}
              onCheckedChange={(checked) =>
                setDone((current) =>
                  checked ? [...current, step] : current.filter((item) => item !== step)
                )
              }
            />
            {step}
          </Label>
        ))}
      </div>
    </div>
  )
}
