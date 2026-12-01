"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { StackTrace, type ParsedStackTrace } from "@/registry/honest-ai/ai/stack-trace"

// A Python error, read by the app rather than by parseStackTrace.
const trace: ParsedStackTrace = {
  name: "KeyError",
  message: "'currency'",
  frames: [
    { functionName: "to_row", file: "billing/export.py", line: 41 },
    { functionName: "export_month", file: "billing/export.py", line: 18 },
    { functionName: "__call__", file: "site-packages/celery/app/task.py", line: 411, library: true },
  ],
}

/** No agent runs here. The button shows where your own action goes. */
export default function StackTracePython() {
  const [asked, setAsked] = React.useState(false)

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-3)]">
      <StackTrace
        trace={trace}
        actions={
          <Button variant="secondary" size="sm" onClick={() => setAsked(true)}>
            Fix this
          </Button>
        }
      />
      <p
        role="status"
        className="m-0 min-h-4 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
      >
        {asked ? "Sent the error to the agent." : ""}
      </p>
    </div>
  )
}
