"use client"

import * as React from "react"

import { AgentScreen } from "@/registry/honest-ai/ai/agent-screen"
import { Button } from "@/registry/default/ui/button"

/** No agent is connected. The capture is a saved sample screenshot. */
export default function AgentScreenDemo() {
  const [inControl, setInControl] = React.useState(false)

  return (
    <div className="w-full max-w-[40rem] min-w-0">
      <AgentScreen
        title="Research agent's screen"
        src="/examples/crm-client-workspace.png"
        alt="A CRM workspace with Brightwell Studio selected. Its client profile shows a $96,500 annual value and an April 13 renewal."
        labels={{ live: inControl ? "You have control" : "Live" }}
        actions={
          <>
            <span role="status" className="text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">
              {inControl && "You have control"}
            </span>
            <Button variant="secondary" size="sm" onClick={() => setInControl((current) => !current)}>
              {inControl ? "Hand back" : "Take over"}
            </Button>
          </>
        }
      />
    </div>
  )
}
