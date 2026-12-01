"use client"

import * as React from "react"
import { Square as StopIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { TerminalOutput } from "@/registry/honest-ai/ai/terminal-output"

/** No server runs here. Stop sets an exit code, as your app would. */
export default function TerminalOutputActions() {
  const [isRunning, setIsRunning] = React.useState(true)

  return (
    <div className="w-full max-w-2xl min-w-0">
      <TerminalOutput
        command="npm run dev"
        cwd="~/honest-app"
        lines={[
          { text: "   ▲ Next.js 16.0.0" },
          { text: "   Local:  http://localhost:3000" },
          { text: " ✓ Ready in 1.1s" },
          ...(isRunning ? [] : [{ text: "^C" }]),
        ]}
        exitCode={isRunning ? undefined : 130}
        actions={
          isRunning ? (
            <Button variant="ghost" size="icon-sm" aria-label="Stop" title="Stop" onClick={() => setIsRunning(false)}>
              <StopIcon aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setIsRunning(true)}>
              Run again
            </Button>
          )
        }
      />
    </div>
  )
}
