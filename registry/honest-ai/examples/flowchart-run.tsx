import {
  CircleCheck as CircleCheckIcon,
  Clock as ClockIcon,
  LoaderCircle as LoaderCircleIcon,
} from "honestui/icons"

import { Flowchart, FlowStep } from "@/registry/honest-ai/ai/flowchart"

const status =
  "m-0 flex items-center gap-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"

/** Nothing runs here. Each step's status is sample text. */
export default function FlowchartRunExample() {
  return (
    <div className="w-full max-w-md min-w-0">
      <Flowchart label="Invoice follow-up, current run">
        <FlowStep kind="Trigger" title="Invoice #1042 became overdue">
          <p className={status}>
            <CircleCheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
            Started at 9:00 AM
          </p>
        </FlowStep>
        <FlowStep kind="Condition" title="If the amount is over 1,000">
          <p className={status}>
            <CircleCheckIcon aria-hidden="true" className="size-3.5 shrink-0" />
            Yes, the amount is 1,249
          </p>
        </FlowStep>
        <FlowStep kind="Action" title="Draft a reminder email">
          <p className={status}>
            <LoaderCircleIcon aria-hidden="true" className="size-3.5 shrink-0 motion-safe:animate-spin" />
            Writing the draft
          </p>
        </FlowStep>
        <FlowStep kind="Approval" title="Ask the account owner">
          <p className={status}>
            <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
            Not started
          </p>
        </FlowStep>
      </Flowchart>
    </div>
  )
}
