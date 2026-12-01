"use client"

import * as React from "react"

import {
  OnboardingChecklist,
  type OnboardingStep,
} from "@/registry/default/product/onboarding-checklist/onboarding-checklist"

const steps: OnboardingStep[] = [
  { id: "workspace", title: "Create your workspace" },
  { id: "invite", title: "Invite your team" },
  { id: "domain", title: "Add a custom domain", optional: true },
]

/** One guide starts collapsed and the other starts dismissed. */
export default function OnboardingChecklistCompact() {
  const [completed, setCompleted] = React.useState<string[]>(["workspace"])
  const [dismissed, setDismissed] = React.useState(true)

  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col items-start gap-[var(--hui-space-5)]">
      <OnboardingChecklist
        title="Get started with Northwind"
        steps={steps}
        completed={completed}
        onCompletedChange={setCompleted}
        defaultOpen={false}
        headingLevel={4}
        className="w-full"
      />
      <OnboardingChecklist
        title="Get started with Northwind"
        steps={steps}
        completed={completed}
        onCompletedChange={setCompleted}
        dismissed={dismissed}
        onDismissedChange={setDismissed}
        headingLevel={4}
      />
    </div>
  )
}
