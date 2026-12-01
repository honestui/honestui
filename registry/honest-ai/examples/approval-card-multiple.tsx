"use client"

import { ApprovalCard, type ApprovalQuestion } from "@/registry/honest-ai/ai/approval-card"

// Sample question.
const sampleQuestions: ApprovalQuestion[] = [
  {
    id: "recipients",
    prompt: "The outage notice is ready. Who should I email it to?",
    type: "multiple",
    allowCustom: true,
    options: [
      { value: "affected", label: "Customers affected by the outage (212)" },
      { value: "admins", label: "All workspace admins (1,840)" },
      { value: "support", label: "The support team (14)" },
    ],
  },
]

/** This preview emails nobody. */
export default function ApprovalCardMultipleExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <ApprovalCard
        questions={sampleQuestions}
        labels={{
          send: "Choose recipients",
          customAnswer: "Other recipients",
          customPlaceholder: "Names or email addresses",
          submitted: "Recipients chosen. The agent will show you the final email.",
        }}
        onSubmit={() => {}}
      />
    </div>
  )
}
