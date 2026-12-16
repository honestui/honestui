"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import {
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ListOrdered as ListOrderedIcon,
  Pencil as PencilIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { TextShimmer } from "../../components/animated/text-shimmer.js"
import { Button } from "../../components/ui/button.js"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "../../components/ui/collapsible.js"

export type PlanStep = {
  id: string
  title: string
  /** A line or two on how the step will be done. */
  detail?: React.ReactNode
}

/**
 * "streaming" while the agent is still writing the plan, "proposed" once it
 * waits on the person, and "approved" or "revising" after they answer.
 */
export type PlanStatus = "streaming" | "proposed" | "approved" | "revising"

export type PlanLabels = {
  approve: string
  revise: string
  streaming: string
  approved: string
  revising: string
  /** The step count in the header, such as "4 steps". */
  stepCount: (count: number) => string
  /** Names a step for screen readers, such as "Step 2". */
  step: (index: number) => string
}

export const defaultPlanLabels: PlanLabels = {
  approve: "Approve plan",
  revise: "Revise",
  streaming: "Planning",
  approved: "Approved",
  revising: "Revising",
  stepCount: (count) => `${count} ${count === 1 ? "step" : "steps"}`,
  step: (index) => `Step ${index}`,
}

export type PlanProps = Omit<React.ComponentProps<"section">, "title" | "children"> & {
  title: React.ReactNode
  /** What the plan sets out to do, in a sentence or two. */
  summary?: React.ReactNode
  /** The steps, in order. Append to the array as the plan streams in. */
  steps: PlanStep[]
  status?: PlanStatus
  /** Passing it shows Approve while the plan is proposed. */
  onApprove?: () => void
  /** Passing it shows Revise while the plan is proposed. */
  onRevise?: () => void
  /** Whether the steps start open. */
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  labels?: Partial<PlanLabels>
}

const regularText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

const metaText =
  "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"

/**
 * A plan the agent proposes before it acts: a title, a summary, and ordered
 * steps, with Approve and Revise. It shows the plan and status you pass; use
 * Task Rows to track the work once it runs.
 */
function Plan({
  title,
  summary,
  steps,
  status = "proposed",
  onApprove,
  onRevise,
  defaultOpen = true,
  open,
  onOpenChange,
  labels: labelsProp,
  className,
  ...props
}: PlanProps) {
  const labels = { ...defaultPlanLabels, ...labelsProp }
  const titleId = React.useId()
  const reduceMotion = useReducedMotion()
  const isStreaming = status === "streaming"
  const showActions = status === "proposed" && (onApprove || onRevise)

  // Steps present on the first render appear at once; later ones fade in as they stream.
  const [initialIds] = React.useState(() => new Set(steps.map((step) => step.id)))

  const meta = isStreaming
    ? labels.streaming
    : status === "approved"
      ? labels.approved
      : status === "revising"
        ? labels.revising
        : labels.stepCount(steps.length)

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={isStreaming || undefined}
      data-hui-ai=""
      data-slot="plan"
      data-status={status}
      className={cn(
        "w-full min-w-0 overflow-hidden text-[var(--hui-color-foreground-base-primary)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]",
        regularText,
        className
      )}
      {...props}
    >
      <Collapsible defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
        <CollapsibleTrigger
          data-slot="plan-trigger"
          className="group/plan flex min-h-14 w-full min-w-0 items-center gap-2.5 rounded-none border-0 bg-[var(--hui-color-background-base-secondary)] px-4 py-3.5 text-start outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]"
        >
          <ListOrderedIcon
            aria-hidden="true"
            strokeWidth={1.85}
            className="size-5 shrink-0 text-[var(--hui-attention-11)]"
          />
          <span id={titleId} className="min-w-0 flex-1 text-pretty [overflow-wrap:anywhere] [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375]">
            {title}
          </span>
          <span
            data-slot="plan-meta"
            className={cn(
              "flex shrink-0 items-center gap-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)]",
              status === "approved" && "text-[var(--hui-color-foreground-success-primary)] [font-weight:var(--hui-font-weight-medium)]",
              metaText
            )}
          >
            {status === "approved" && <CheckIcon aria-hidden="true" className="size-3.5" />}
            {isStreaming ? (
              <TextShimmer duration={1.6}>{meta}</TextShimmer>
            ) : (
              <span className="tabular-nums">{meta}</span>
            )}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-[var(--hui-color-foreground-base-tertiary)] motion-safe:transition-transform motion-safe:duration-200 group-data-panel-open/plan:rotate-180"
          />
        </CollapsibleTrigger>

        <CollapsiblePanel className="text-[var(--hui-color-foreground-base-primary)]">
          <div className="border-t border-[var(--hui-color-border-base-primary)]">
            {summary && (
              <p
                data-slot="plan-summary"
                className="m-0 px-5 pt-4 text-pretty text-[var(--hui-color-foreground-base-secondary)] [line-height:1.5]"
              >
                {summary}
              </p>
            )}
            <ol
              data-slot="plan-steps"
              className="m-0 flex list-none flex-col gap-4 px-5 py-5"
            >
              {steps.map((step, index) => {
                const isNew = !initialIds.has(step.id) && !reduceMotion
                return (
                  <motion.li
                    key={step.id}
                    data-slot="plan-step"
                    initial={isNew ? { opacity: 0, y: 4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
                    className="relative flex min-w-0 gap-3 not-last:before:absolute not-last:before:start-[11.5px] not-last:before:top-7 not-last:before:-bottom-3 not-last:before:w-px not-last:before:bg-[var(--hui-color-border-base-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-full border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-base-secondary)] text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-semibold)]"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="m-0 break-words [font-size:15px] [font-weight:560] [letter-spacing:-0.016em] [line-height:22px]">
                        <span className="sr-only">{labels.step(index + 1)}: </span>
                        {step.title}
                      </p>
                      {step.detail && (
                        <div className="mt-0.5 break-words text-pretty text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">
                          {step.detail}
                        </div>
                      )}
                    </div>
                  </motion.li>
                )
              })}
              {isStreaming && (
                <li aria-hidden="true" data-slot="plan-step-pending" className="flex min-w-0 items-center gap-[var(--hui-space-4)]">
                  <span className="size-6 shrink-0 rounded-full border-[0.5px] border-dashed border-[var(--hui-color-border-base-secondary)]" />
                  <span className="h-2 w-40 max-w-[60%] rounded-full bg-[var(--hui-color-background-neutral-secondary)] motion-safe:animate-pulse" />
                </li>
              )}
            </ol>
          </div>
        </CollapsiblePanel>
      </Collapsible>

      {showActions && (
        <div
          data-slot="plan-actions"
          className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--hui-color-border-base-primary)] px-4 py-3"
        >
          {onRevise && (
            <Button variant="ghost" onClick={onRevise}>
              <PencilIcon aria-hidden="true" />
              {labels.revise}
            </Button>
          )}
          {onApprove && (
            <Button onClick={onApprove}>
              {labels.approve}
            </Button>
          )}
        </div>
      )}

      {/* Announces when the plan finishes streaming and when it is decided. */}
      <span role="status" className="sr-only">
        {isStreaming ? labels.streaming : status === "proposed" ? labels.stepCount(steps.length) : meta}
      </span>
    </section>
  )
}

export { Plan }
