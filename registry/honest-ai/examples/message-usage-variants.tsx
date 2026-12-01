"use client"

import { MessageUsage, type MessageUsageItem, type ModelPricing } from "@/registry/honest-ai/ai/message-usage"

// Sample figures for one reply.
const usage = { input: 6_210, cachedInput: 4_096, output: 742 }
const pricing: ModelPricing = { input: 0.25, cachedInput: 0.025, output: 2 }

const rows: {
  label: string
  show: MessageUsageItem[]
  cost?: number
  pricing?: ModelPricing
}[] = [
  { label: "Tokens only", show: ["tokens"] },
  { label: "Billed cost", show: ["cost"], cost: 0.0298 },
  { label: "Estimated cost", show: ["cost"], pricing },
  { label: "Model and latency", show: ["model", "latency"], pricing },
]

/** The same reply, showing different figures. */
export default function MessageUsageVariants() {
  return (
    <ul className="m-0 flex w-full max-w-sm min-w-0 list-none flex-col gap-[var(--hui-space-2)] p-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)]">
      {rows.map((row) => (
        <li key={row.label} className="flex min-w-0 flex-wrap items-center justify-between gap-x-[var(--hui-space-4)]">
          <span>{row.label}</span>
          <MessageUsage
            className="-me-[var(--hui-space-2)]"
            usage={usage}
            cost={row.cost}
            pricing={row.pricing}
            latency={3_120}
            model="gpt-5-mini"
            show={row.show}
          />
        </li>
      ))}
    </ul>
  )
}
