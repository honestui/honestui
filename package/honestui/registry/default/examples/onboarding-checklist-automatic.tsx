"use client"

import * as React from "react"

import {
  getOnboardingProgress,
  OnboardingChecklist,
  type OnboardingStep,
} from "@/registry/default/product/onboarding-checklist/onboarding-checklist"
import { Badge } from "@/registry/default/ui/badge"
import { Button } from "@/registry/default/ui/button"

const steps: OnboardingStep[] = [
  {
    id: "key",
    title: "Create an API key",
    description: "Completes when the key exists.",
    completion: "auto",
  },
  {
    id: "request",
    title: "Send a test request",
    description: "Completes when the first request arrives.",
    completion: "auto",
  },
  {
    id: "webhook",
    title: "Receive a webhook",
    description: "Completes when your server answers with 200.",
    completion: "auto",
  },
]

const events = ["key", "request", "webhook"]

/** The button stands in for your server noticing the next event. */
export default function OnboardingChecklistAutomatic() {
  const [completed, setCompleted] = React.useState<string[]>(["key"])
  const progress = getOnboardingProgress(steps, completed)

  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-[var(--hui-space-4)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--hui-space-4)]">
        <span className="flex items-center gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
          Setup
          <Badge variant="secondary" size="sm">
            {progress.complete ? "Done" : `${progress.total - progress.done} left`}
          </Badge>
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setCompleted(progress.complete ? ["key"] : events.slice(0, completed.length + 1))
          }
        >
          {progress.complete ? "Start over" : "Simulate the next event"}
        </Button>
      </div>
      <OnboardingChecklist
        title="Connect the API"
        steps={steps}
        completed={completed}
        headingLevel={4}
      />
    </div>
  )
}
