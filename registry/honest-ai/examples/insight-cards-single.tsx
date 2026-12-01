import { InsightCard, InsightCards } from "@/registry/honest-ai/ai/insight-cards"

export default function InsightCardsSingleExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <InsightCards title="Latest insight">
        <InsightCard title="Export totals now match the ledger on all 1,204 invoices.">
          <p className="m-0 text-[var(--hui-color-foreground-base-secondary)]">
            The last mismatch, invoice #1042, was corrected on Tuesday.
          </p>
        </InsightCard>
      </InsightCards>
    </div>
  )
}
