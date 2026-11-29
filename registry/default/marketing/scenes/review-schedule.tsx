import { cn } from "@/lib/utils"

import { SceneAvatar, SceneMeta, SceneRoot, type CastMember } from "./parts"

const DAYS = ["Mon 9", "Tue 10", "Wed 11", "Thu 12", "Fri 13"]

const REVIEWS: {
  label: string
  who: CastMember
  start: number
  span: number
  tone: "done" | "now" | "next"
}[] = [
  { label: "Legal", who: "ines", start: 1, span: 2, tone: "done" },
  { label: "Finance", who: "tomas", start: 2, span: 2, tone: "done" },
  { label: "Support", who: "priya", start: 3, span: 2, tone: "now" },
  { label: "Live", who: "jonas", start: 5, span: 1, tone: "next" },
]

/** Who reviews when, and what the publish date depends on. */
function ReviewScheduleScene() {
  return (
    <SceneRoot className="flex flex-col">
      <div className="grid grid-cols-5 border-b-[0.5px] border-(--mkt-line)">
        {DAYS.map((day, index) => (
          <SceneMeta
            key={day}
            className={cn(
              "border-e-[0.5px] border-(--mkt-line) px-2 py-2 whitespace-nowrap tabular-nums @xs:px-2.5 last:border-e-0",
              index === 2 && "text-(--mkt-ink) [font-weight:500]"
            )}
          >
            {day}
          </SceneMeta>
        ))}
      </div>
      <div className="relative flex-1 py-3">
        <div className="absolute inset-0 grid grid-cols-5">
          {DAYS.map((day) => (
            <span
              key={day}
              className="border-e-[0.5px] border-(--mkt-line) last:border-e-0"
            />
          ))}
        </div>
        <div className="relative grid grid-cols-5 gap-y-2">
          {REVIEWS.map((review) => (
            <div
              key={review.label}
              style={{ gridColumn: `${review.start} / span ${review.span}` }}
              className={cn(
                "mx-1 flex h-9 items-center gap-2 rounded-[8px] px-2 text-[0.75rem] [font-weight:500]",
                review.tone === "done" && "bg-[color-mix(in_oklch,var(--mkt-ink)_7%,var(--mkt-frame))] text-(--mkt-ink-soft)",
                review.tone === "now" &&
                  "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
                review.tone === "next" &&
                  "bg-(--mkt-frame) text-(--mkt-ink) shadow-[inset_0_0_0_0.5px_var(--mkt-line-strong)]"
              )}
            >
              <SceneAvatar who={review.who} className={cn("hidden", review.span > 1 && "@xs:inline-flex")} />
              <span className="truncate">{review.label}</span>
            </div>
          ))}
        </div>
      </div>
    </SceneRoot>
  )
}

export { ReviewScheduleScene }
