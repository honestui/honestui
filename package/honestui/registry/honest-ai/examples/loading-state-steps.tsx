"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { LoadingState } from "@/registry/honest-ai/ai/loading-state"

const labels = ["Reading 3 files", "Comparing totals", "Building the export"]
const STEP_MILLISECONDS = 2000

/** Nothing is built. A timer changes the label, as your app would. */
export default function LoadingStateSteps() {
  const [step, setStep] = React.useState<number | null>(0)

  React.useEffect(() => {
    if (step === null) return
    const timer = window.setTimeout(
      () => setStep(step + 1 < labels.length ? step + 1 : null),
      STEP_MILLISECONDS
    )
    return () => window.clearTimeout(timer)
  }, [step])

  return (
    <div className="flex w-full max-w-[32rem] min-w-0 flex-col items-start gap-[var(--hui-space-4)]">
      {step === null ? (
        <p role="status" className="m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [line-height:20px]">
          The export is ready.
        </p>
      ) : (
        <LoadingState label={labels[step]} />
      )}
      <Button variant="secondary" size="sm" disabled={step !== null} onClick={() => setStep(0)}>
        Build again
      </Button>
    </div>
  )
}
