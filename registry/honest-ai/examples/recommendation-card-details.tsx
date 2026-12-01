"use client"

import { RecommendationCard } from "@/registry/honest-ai/ai/recommendation-card"

const lines = [
  { label: "Oat milk, 1 L", value: "48 cartons" },
  { label: "House espresso, 1 kg", value: "12 bags" },
  { label: "Total", value: "$612.00" },
]

/** This preview orders nothing. */
export default function RecommendationCardDetails() {
  return (
    <div className="w-full max-w-md min-w-0">
      <RecommendationCard
        title="Place this restock order?"
        labels={{ accepted: "Order placed with Northwind Dairy.", alternatives: "Other ideas" }}
        options={[
          {
            id: "order",
            body: (
              <div className="flex min-w-0 flex-col gap-[var(--hui-space-3)]">
                <p className="m-0">Two items run out before Friday. The last delivery took three days.</p>
                <dl className="m-0 flex min-w-0 flex-col gap-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)]">
                  {lines.map((line) => (
                    <div key={line.label} className="flex min-w-0 justify-between gap-[var(--hui-space-4)]">
                      <dt className="min-w-0 truncate">{line.label}</dt>
                      <dd className="m-0 shrink-0 tabular-nums">{line.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ),
            summary: "Order both items now",
            confidence: 2,
            confidenceLabel: "Based on 6 weeks of sales",
            actionLabel: "Place order",
          },
          {
            id: "wait",
            body: "Wait for Monday's delivery and limit oat milk to one carton per order until then.",
            summary: "Wait until Monday",
            confidence: 1,
            confidenceLabel: "Little evidence",
            actionLabel: "Wait",
          },
        ]}
        onAccept={() => {}}
      />
    </div>
  )
}
