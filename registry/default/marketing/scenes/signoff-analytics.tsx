import { SceneMeta, SceneRoot } from "./parts"

const DAYS_TO_SIGN_OFF = [
  { month: "Apr", days: 9.2 },
  { month: "May", days: 8.4 },
  { month: "Jun", days: 8.8 },
  { month: "Jul", days: 6.1 },
  { month: "Aug", days: 4.9 },
  { month: "Sep", days: 3.6 },
  { month: "Oct", days: 3.4 },
]
const MAX = 10

/** One measure over time. Bars start at zero and the first and last are labeled. */
function SignoffAnalyticsScene() {
  return (
    <SceneRoot className="flex flex-col p-5">
      <SceneMeta>Median days to sign-off</SceneMeta>
      <div className="mt-1 flex items-baseline gap-2.5">
        <span className="text-[1.75rem] leading-9 tracking-[-0.03em] tabular-nums [font-weight:500]">
          3.4
        </span>
        <SceneMeta>from 9.2 in April</SceneMeta>
      </div>
      <div className="mt-4 grid min-h-18 flex-1 grid-cols-7 items-end gap-2 border-b-[0.5px] border-(--mkt-line-strong)">
        {DAYS_TO_SIGN_OFF.map((point, index) => {
          const isLast = index === DAYS_TO_SIGN_OFF.length - 1
          return (
            <div key={point.month} className="flex h-full flex-col justify-end">
              {(index === 0 || isLast) && (
                <span className="pb-1 text-center text-[0.6875rem] leading-4 text-(--mkt-ink-soft) tabular-nums">
                  {point.days}
                </span>
              )}
              <span
                style={{ height: `${(point.days / MAX) * 100}%` }}
                className={
                  isLast
                    ? "block rounded-t-[4px] bg-(--mkt-accent)"
                    : "block rounded-t-[4px] bg-[color-mix(in_oklch,var(--mkt-ink)_18%,transparent)]"
                }
              />
            </div>
          )
        })}
      </div>
      <div className="mt-1.5 grid grid-cols-7 gap-2">
        {DAYS_TO_SIGN_OFF.map((point) => (
          <span
            key={point.month}
            className="text-center text-[0.6875rem] leading-4 text-(--mkt-ink-soft)"
          >
            {point.month}
          </span>
        ))}
      </div>
    </SceneRoot>
  )
}

export { SignoffAnalyticsScene }
