import { InsightCard, InsightCards } from "@/registry/honest-ai/ai/insight-cards"

const figure =
  "m-0 text-[var(--hui-color-foreground-base-primary)] tabular-nums [font-size:32px] [font-weight:var(--hui-font-weight-medium)] [line-height:40px]"
const summary = "m-0 text-[var(--hui-color-foreground-base-secondary)]"

/** Sample figures. */
export default function InsightCardsFiguresExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <InsightCards
        title="This week"
        labels={{ previous: "Previous finding", next: "Next finding" }}
      >
        <InsightCard title="The agent closed more tickets without help.">
          <p className={figure}>64%</p>
          <p className={summary}>184 of 288 tickets, up from 51% last week.</p>
        </InsightCard>
        <InsightCard title="Refund requests take the longest to answer.">
          <p className={figure}>1h 12m</p>
          <p className={summary}>The median across all other requests is 18 minutes.</p>
        </InsightCard>
      </InsightCards>
    </div>
  )
}
