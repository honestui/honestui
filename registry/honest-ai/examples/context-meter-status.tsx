import { ContextMeter } from "@/registry/honest-ai/ai/context-meter"

// Sample figures.
const SAMPLE_LIMIT = 200_000
const sampleConversations = [
  { title: "Refund for order 1042", used: 48_000 },
  { title: "Billing export rounding", used: 172_000 },
  { title: "March reconciliation", used: 200_000 },
]

/** One conversation below the threshold, one near the limit, and one at it. */
export default function ContextMeterStatusExample() {
  return (
    <ul className="m-0 flex w-full max-w-sm min-w-0 list-none flex-col gap-[var(--hui-space-3)] p-0">
      {sampleConversations.map((conversation) => (
        <li key={conversation.title} className="flex min-w-0 items-center justify-between gap-[var(--hui-space-4)]">
          <span className="min-w-0 truncate text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)]">
            {conversation.title}
          </span>
          <ContextMeter used={conversation.used} limit={SAMPLE_LIMIT} />
        </li>
      ))}
    </ul>
  )
}
