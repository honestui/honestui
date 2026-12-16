import { Check } from "honestui/icons"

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
      <div className="grid grid-cols-5 border-b border-(--mkt-line)">
        {DAYS.map((day, index) => (
          <SceneMeta
            key={day}
            className={cn(
              "flex flex-col items-center border-e border-(--mkt-line) py-2 text-center tabular-nums last:border-e-0 @sm:flex-row @sm:justify-center @sm:gap-1",
              index === 2 && "text-(--mkt-ink) [font-weight:500]"
            )}
          >
            <span className="hidden @xs:inline">{day.split(" ")[0]}</span>
            <span className="@xs:hidden">{day[0]}</span>
            <span>{day.split(" ")[1]}</span>
          </SceneMeta>
        ))}
      </div>
      <div className="relative flex-1 py-3">
        <div className="absolute inset-0 grid grid-cols-5">
          {DAYS.map((day) => (
            <span key={day} className="border-e border-(--mkt-line) last:border-e-0" />
          ))}
        </div>
        <div className="relative grid grid-cols-5 gap-y-2">
          {REVIEWS.map((review) => (
            <div
              key={review.label}
              style={{ gridColumn: `${review.start} / span ${review.span}` }}
              className={cn(
                "mx-0.5 flex h-9 items-center justify-center gap-1.5 rounded-(--mkt-radius-control) border border-transparent text-[0.8125rem] @sm:mx-1 @sm:px-2 [font-weight:500]",
                review.tone === "done" &&
                  "bg-[color-mix(in_oklch,var(--mkt-ink)_7%,var(--mkt-frame))] text-(--mkt-ink-soft)",
                review.tone === "now" && "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
                review.tone === "next" && "border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink)"
              )}
            >
              <SceneAvatar who={review.who} className={cn("hidden", review.span > 1 && "@sm:inline-flex")} />
              {review.tone === "next" && <Check aria-hidden="true" className="size-4 @xs:hidden" />}
              <span className={cn("truncate", review.tone === "next" && "hidden @xs:inline")}>
                {review.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SceneRoot>
  )
}

export { ReviewScheduleScene }
