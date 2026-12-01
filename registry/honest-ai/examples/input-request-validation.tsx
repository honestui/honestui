"use client"

import * as React from "react"

import { InputRequest, type InputRequestField } from "@/registry/honest-ai/ai/input-request"

const fields: InputRequestField[] = [
  {
    id: "ticket",
    type: "text",
    label: "Change ticket",
    help: "The ticket that approves this migration.",
    placeholder: "OPS-1204",
    required: true,
    pattern: "OPS-[0-9]+",
    patternMessage: "Enter a ticket such as OPS-1204.",
  },
  {
    id: "reason",
    type: "textarea",
    label: "Why it has to run today",
    required: true,
    minLength: 20,
    defaultValue: "It is urgent.",
  },
]

/** There is no server here. The first valid send is rejected on purpose; the next one succeeds. */
export default function InputRequestValidation() {
  const attempts = React.useRef(0)

  return (
    <div className="w-full max-w-lg min-w-0">
      <InputRequest
        agent="Migration agent"
        title="Which ticket approves running this outside the maintenance window?"
        fields={fields}
        onSubmit={async () => {
          attempts.current += 1
          await new Promise((resolve) => window.setTimeout(resolve, 700))
          if (attempts.current === 1) throw new Error("This preview rejects the first send.")
        }}
      />
    </div>
  )
}
