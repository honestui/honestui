"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { ApprovalCard, type ApprovalQuestion } from "@/registry/honest-ai/ai/approval-card"
import { ChatMessage } from "@/registry/honest-ai/ai/chat-thread"

// Sample question.
const question: ApprovalQuestion = {
  id: "duplicates",
  prompt: "I found 18 duplicate contacts. What should I do with them?",
  type: "single",
  required: true,
  options: [
    { value: "merge", label: "Merge each pair into one contact" },
    { value: "keep", label: "Leave them as they are" },
  ],
}

const replies: Record<string, string> = {
  merge: "Merging 18 pairs now. The older contact in each pair keeps its notes.",
  keep: "Left all 18 pairs as they are. Nothing changed.",
}

/** No agent runs here. The reply after the card is chosen from two sample sentences. */
export default function ApprovalCardThreadExample() {
  const [answer, setAnswer] = React.useState<string | null>(null)
  const chosen = question.options.find((option) => option.value === answer)

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-[var(--hui-space-5)]">
      <ChatMessage role="user" author="You">Clean up the contacts list.</ChatMessage>
      <ChatMessage role="assistant" author="Contacts agent">
        {chosen ? (
          <>
            <p className="m-0 mb-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-secondary)]">
              You chose: {chosen.label}
            </p>
            <p className="m-0 mb-[var(--hui-space-4)]">{replies[chosen.value]}</p>
            <Button variant="secondary" size="sm" onClick={() => setAnswer(null)}>
              Ask again
            </Button>
          </>
        ) : (
          <ApprovalCard
            questions={[question]}
            onSubmit={(answers) => setAnswer(answers.duplicates.selected[0] ?? null)}
          />
        )}
      </ChatMessage>
    </div>
  )
}
