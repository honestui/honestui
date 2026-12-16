import { GitBranch, Mail, Zap } from "honestui/icons"

import { Flowchart, FlowStep } from "@/registry/honest-ai/ai/flowchart"

export default function FlowchartDemo() {
  return (
    <div className="w-full min-w-0 rounded-[var(--hui-radius-5)] bg-[radial-gradient(@n5_0.7px,transparent_0.8px)] bg-size-[14px_14px] bg-center px-2 py-4">
      <Flowchart label="Invoice follow-up workflow">
        <FlowStep
          kind="Trigger"
          icon={<Zap className="text-[var(--hui-attention-11)]" />}
          title="Invoice becomes overdue"
          caption="Run the day after the payment is due."
        />
        <FlowStep
          kind="Condition"
          icon={<GitBranch className="text-[var(--hui-accent-11)]" />}
          title="If the amount is over 1,000"
          caption="Route larger invoices to the billing team."
        />
        <FlowStep
          kind="Action"
          icon={<Mail className="text-[var(--hui-success-11)]" />}
          title="Draft a reminder email"
          caption="Wait for approval before sending."
        />
      </Flowchart>
    </div>
  )
}
