"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { ArtifactCard, ArtifactPanel } from "@/registry/honest-ai/ai/artifact-panel"
import { ChatMessage } from "@/registry/honest-ai/ai/chat-thread"
import { Markdown } from "@/registry/honest-ai/ai/markdown"

const documentText = `## Release note

Export totals are now rounded once, after the rows are summed.

### What changes

- Totals on 1,204 past invoices change by one cent.
- New exports match the totals on the invoice page.

### What to do

Nothing. Exports you already downloaded are not changed.`

const CHARACTERS_PER_STEP = 6
const STEP_MILLISECONDS = 40

/** No agent wrote this document. Write again replays it from a timer. */
export default function ArtifactPanelDocumentExample() {
  const [length, setLength] = React.useState(documentText.length)
  const isWriting = length < documentText.length
  const status = isWriting ? "streaming" : "complete"

  React.useEffect(() => {
    if (!isWriting) return
    const timer = window.setTimeout(
      () => setLength((current) => Math.min(current + CHARACTERS_PER_STEP, documentText.length)),
      STEP_MILLISECONDS
    )
    return () => window.clearTimeout(timer)
  }, [isWriting, length])

  return (
    <div className="grid w-full max-w-3xl min-w-0 gap-[var(--hui-space-5)] sm:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-[var(--hui-space-5)]">
        <ChatMessage role="user" author="You">Write a release note for the rounding fix.</ChatMessage>
        <ChatMessage role="assistant" author="Billing agent">
          <ArtifactCard title="Release note" description="Document" status={status} isOpen />
        </ChatMessage>
        <div>
          <Button variant="secondary" size="sm" disabled={isWriting} onClick={() => setLength(0)}>
            Write again
          </Button>
        </div>
      </div>
      <div className="h-80 min-w-0">
        <ArtifactPanel title="Release note" description="Document" status={status}>
          <Markdown isStreaming={isWriting}>{documentText.slice(0, length)}</Markdown>
        </ArtifactPanel>
      </div>
    </div>
  )
}
