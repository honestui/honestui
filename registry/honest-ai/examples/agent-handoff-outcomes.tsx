import { AgentHandoff } from "@/registry/honest-ai/ai/agent-handoff"

const triage = { name: "Triage", role: "Routes new conversations" }
const billing = { name: "Billing", role: "Refunds and invoices" }

export default function AgentHandoffOutcomes() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-5)]">
      <AgentHandoff
        from={triage}
        to={billing}
        status="declined"
        time="2:15 PM"
        reason="Billing handles orders placed in the last 90 days. This one is from March."
      />
      <AgentHandoff
        from={triage}
        to={billing}
        status="returned"
        time="2:21 PM"
        reason="The refund is done. The customer now has a question about shipping."
      />
      <AgentHandoff variant="inline" from={triage} to={billing} status="pending" />
      <AgentHandoff variant="inline" from={triage} to={billing} status="declined" time="2:15 PM" />
      <AgentHandoff variant="inline" from={triage} to={billing} status="returned" time="2:21 PM" />
    </div>
  )
}
