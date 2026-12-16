"use client"

import { MessageUsage } from "@/registry/honest-ai/ai/message-usage"

/** A reply with its usage underneath. The figures are a sample of what a provider reports. */
export default function MessageUsageDemo() {
  return (
    <div className="@container/usage-demo flex w-full max-w-lg min-w-0 flex-col gap-3 text-[var(--hui-color-foreground-base-primary)]">
      <p className="m-0 [font-size:15px] [letter-spacing:-0.012em] [line-height:1.55]">
        Three invoices are overdue. I drafted a reminder for each, starting with the oldest.
      </p>
      <ul className="m-0 list-none divide-y divide-[var(--hui-color-border-base-primary)] overflow-hidden p-0 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
        {[
          ["INV-2041", "18 days", "$1,240"],
          ["INV-2052", "9 days", "$860"],
          ["INV-2060", "3 days", "$2,115"],
        ].map(([invoice, age, amount]) => (
          <li key={invoice} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-0.5 px-4 py-3 tabular-nums @min-[18rem]/usage-demo:grid-cols-3">
            <span className="[font-weight:var(--hui-font-weight-medium)]">{invoice}</span>
            <span className="col-start-1 row-start-2 text-[var(--hui-color-foreground-base-secondary)] @min-[18rem]/usage-demo:col-auto @min-[18rem]/usage-demo:row-auto [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">{age} late</span>
            <span className="text-end [font-weight:var(--hui-font-weight-medium)]">{amount}</span>
          </li>
        ))}
      </ul>
      <MessageUsage
        className="-ms-[var(--hui-space-2)] self-start"
        model="gpt-5-mini"
        usage={{ input: 18_420, cachedInput: 12_288, output: 1_184, reasoning: 640 }}
        pricing={{ input: 0.25, cachedInput: 0.025, output: 2 }}
        latency={2_380}
        show={["tokens", "cost", "latency", "model"]}
      />
    </div>
  )
}
