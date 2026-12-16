import { cn } from "@/lib/utils"

import { CAST, SceneAvatar, SceneMeta, SceneRoot, SceneStatus, type CastMember, type Status } from "./parts"

const STEPS: { title: string; who: CastMember; detail: string; status: Status; label: string }[] = [
  { title: "Draft", who: "jonas", detail: "Version 4 shared", status: "approved", label: "Done" },
  {
    title: "Legal review",
    who: "ines",
    detail: "Both changes accepted",
    status: "approved",
    label: "Approved",
  },
  { title: "Finance review", who: "tomas", detail: "Cost confirmed", status: "approved", label: "Approved" },
  { title: "Support review", who: "priya", detail: "One question open", status: "waiting", label: "Due Thu" },
  { title: "Publish", who: "jonas", detail: "Help center, 14 languages", status: "draft", label: "Next" },
]

/** The path a document takes. The order is the point, so the rule connects it. */
function WorkflowStepsScene({ limit = STEPS.length }: { limit?: number }) {
  return (
    <SceneRoot className="px-3 py-3 @xs:px-5 @xs:py-4">
      {STEPS.slice(0, limit).map((step, index, list) => (
        <div key={step.title} className="relative flex items-center gap-2 py-2.5 @xs:gap-3.5">
          {index < list.length - 1 && (
            <span
              className={cn(
                "absolute start-[calc(0.875rem-0.5px)] top-[calc(50%+0.875rem)] h-[calc(100%-1.75rem)] w-px",
                list[index + 1].status === "approved" ? "bg-(--mkt-accent)" : "bg-(--mkt-line-strong)"
              )}
            />
          )}
          <SceneAvatar who={step.who} className="size-7" />
          <span className="min-w-0 leading-4.5">
            <span className="block truncate [font-weight:500]">
              <span className="hidden @xs:inline">{step.title}</span>
              <span className="@xs:hidden">{step.title.split(" ")[0]}</span>
            </span>
            <span className="block truncate text-[0.8125rem] text-(--mkt-ink-soft)">
              {CAST[step.who].name.split(" ")[0]}
              <span className="hidden @sm:inline"> · {step.detail}</span>
            </span>
          </span>
          <SceneStatus
            status={step.status}
            label={step.label}
            className="ms-auto"
            labelClassName="hidden @xs:inline"
          />
        </div>
      ))}
      <SceneMeta className="sr-only">Five steps, three complete</SceneMeta>
    </SceneRoot>
  )
}

export { WorkflowStepsScene }
