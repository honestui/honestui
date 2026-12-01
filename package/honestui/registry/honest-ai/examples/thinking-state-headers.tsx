import { BookOpen as BookOpenIcon } from "honestui/icons"

import { ThinkingState, ThinkingStep, ThinkingText } from "@/registry/honest-ai/ai/thinking-state"

export default function ThinkingStateHeaders() {
  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-5)]">
      <ThinkingState status="running" label="Waiting for the export" />
      <ThinkingState status="done" label="Read 3 files" icon={<BookOpenIcon />}>
        <ThinkingStep detail="export.ts" detailIsCode>Read</ThinkingStep>
        <ThinkingStep detail="round.ts" detailIsCode>Read</ThinkingStep>
        <ThinkingStep detail="schema.sql" detailIsCode>Read</ThinkingStep>
      </ThinkingState>
      <ThinkingState status="done" label="Thought for 4 seconds">
        <ThinkingText>The totals differ by a cent, so rounding is the likely cause.</ThinkingText>
      </ThinkingState>
    </div>
  )
}
