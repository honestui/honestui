import { ContextCards } from "@/registry/honest-ai/ai/context-cards"

/** Nothing was searched. These are sample passages. */
export default function ContextCardsSourcesExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <ContextCards
        title="Sources for this answer"
        chunks={[
          {
            id: "contrast",
            title: "Contrast (Minimum)",
            meta: "Score 0.91",
            body: "Text needs a contrast ratio of at least 4.5:1 against its background. Large text needs at least 3:1.",
            source: { label: "Understanding contrast", href: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum" },
          },
          {
            id: "audit",
            title: "Findings from the November accessibility review",
            meta: "Score 0.84",
            body: "Four of the six secondary labels on the invoice page are below 4.5:1 in the dark theme.",
            source: { label: "accessibility-review-2026-11.pdf" },
          },
          {
            id: "thread",
            title: "Earlier in this conversation",
            meta: "Score 0.62",
            body: "You asked to keep the current brand color for links.",
          },
        ]}
      />
    </div>
  )
}
