"use client"

import * as React from "react"
import { FileText as FileTextIcon, Search as SearchIcon } from "honestui/icons"

import { ChatMessage, ChatThread } from "@/registry/honest-ai/ai/chat-thread"
import { StreamingText, type StreamingTextFeedback } from "@/registry/honest-ai/ai/streaming-text"
import { ToolChips, type ToolCall } from "@/registry/honest-ai/ai/tool-chips"

// Sample run.
const sampleCalls: ToolCall[] = [
  {
    id: "search",
    label: "Search",
    detail: "March invoices",
    icon: <SearchIcon />,
    output: [{ text: "412 invoices, 1 with a different total." }],
  },
  {
    id: "read",
    label: "Read",
    detail: "INV-2041",
    icon: <FileTextIcon />,
    output: [{ text: "Invoice total $10.01. Export total $10.02." }],
  },
]

const sampleReply =
  "Invoice INV-2041 is the one that does not match. The export rounds each of its three rows, so the total is a cent too high."

/** A finished reply built from other components. Nothing is sent or generated here. */
export default function ChatThreadReplyExample() {
  const [feedback, setFeedback] = React.useState<StreamingTextFeedback>(null)

  return (
    <div className="w-full max-w-lg min-w-0">
      <ChatThread className="h-auto max-h-[32rem]" label="Conversation about the March export">
        <ChatMessage role="user" author="You">
          Which invoice is wrong in the March export?
        </ChatMessage>
        <ChatMessage role="assistant" author="Billing agent" meta="Used 2 tools">
          <div className="flex min-w-0 flex-col gap-[var(--hui-space-4)]">
            <ToolChips summary="2 tool calls" calls={sampleCalls} />
            <StreamingText
              announce={false}
              copyText={sampleReply}
              feedback={feedback}
              onFeedbackChange={setFeedback}
            >
              {sampleReply}
            </StreamingText>
          </div>
        </ChatMessage>
      </ChatThread>
    </div>
  )
}
