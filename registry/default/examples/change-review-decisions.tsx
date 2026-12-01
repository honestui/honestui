"use client"

import * as React from "react"

import {
  applyAcceptedChanges,
  ChangeReview,
  type ChangeReviewDecisions,
  type ChangeReviewFieldNode,
} from "@/registry/default/product/change-review/change-review"
import { Button } from "@/registry/default/ui/button"

// Sample profile update that a teammate submitted for approval.
const current = {
  displayName: "Dee Park",
  title: "Support lead",
  phone: "",
  timezone: "Europe/London",
}

const requested = {
  displayName: "Dee Park-Osei",
  title: "Head of support",
  phone: "+44 20 7946 0958",
  timezone: "Europe/London",
}

const fields: ChangeReviewFieldNode[] = [
  { key: "displayName", label: "Display name" },
  { key: "title", label: "Job title" },
  { key: "phone", label: "Phone" },
  { key: "timezone", label: "Time zone" },
]

/**
 * The parent owns the decisions and applies the accepted ones once, from the
 * button. There is no server behind this preview; the save is a timer.
 */
export default function ChangeReviewDecisionsExample() {
  const [decisions, setDecisions] = React.useState<ChangeReviewDecisions>({})
  const [status, setStatus] = React.useState<"reviewing" | "saving" | "saved">("reviewing")
  const result = applyAcceptedChanges(current, requested, decisions)

  React.useEffect(() => {
    if (status !== "saving") return
    const timer = window.setTimeout(() => setStatus("saved"), 1200)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-4)]">
      <ChangeReview
        aria-label="Requested profile changes"
        before={current}
        after={requested}
        fields={fields}
        decisions={decisions}
        onDecisionsChange={(next) => {
          setDecisions(next)
          setStatus("reviewing")
        }}
        disabled={status === "saving"}
      />
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-[var(--hui-space-4)]">
        <p
          role="status"
          className="m-0 min-w-0 flex-1 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
        >
          {status === "saved" ? "Saved: " : "Profile after approval: "}
          {result.displayName}, {result.title}, phone {result.phone || "not set"}.
        </p>
        <Button size="sm" disabled={status === "saving"} onClick={() => setStatus("saving")}>
          {status === "saving" ? "Saving…" : "Apply accepted changes"}
        </Button>
      </div>
    </div>
  )
}
