import { Plan, type PlanStep } from "@/registry/honest-ai/ai/plan"

// A sample plan.
const sampleSteps: PlanStep[] = [
  { id: "list", title: "List the 18 duplicate contacts" },
  { id: "merge", title: "Merge each pair, keeping the older notes" },
  { id: "report", title: "Send you a summary of what changed" },
]

/** No agent runs here. Each plan shows one state. */
export default function PlanStates() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-4)]">
      <Plan title="Clean up the contacts list" steps={sampleSteps} status="revising" />
      <Plan title="Archive old contacts" steps={sampleSteps} status="approved" defaultOpen={false} />
      <Plan title="Merge duplicate companies" steps={sampleSteps} defaultOpen={false} />
    </div>
  )
}
