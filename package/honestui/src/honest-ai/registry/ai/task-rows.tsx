"use client"

import * as React from "react"
import {
  ChevronDown as ChevronDownIcon,
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  CircleDashed as CircleDashedIcon,
  LoaderCircle as LoaderCircleIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "../../components/ui/collapsible.js"

export type TaskStatus = "queued" | "running" | "done" | "error"

export type TaskDetail = {
  label: string
  /** A count, a percentage, or a short state, shown at the end of the line. */
  value?: string
}

export type Task = {
  id: string
  label: string
  status: TaskStatus
  /** A short quantity shown after the label, such as "12 suppliers". */
  summary?: string
  /** What the task is made of. A task with details can be expanded. */
  details?: TaskDetail[]
}

export type TaskRowsLabels = Record<TaskStatus, string> & {
  retry: string
}

export const defaultTaskRowsLabels: TaskRowsLabels = {
  queued: "Queued",
  running: "Running",
  done: "Completed",
  error: "Failed",
  retry: "Try again",
}

const rowText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

const metaText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"

const statusIcon: Record<TaskStatus, { Icon: typeof CircleCheckIcon; className: string }> = {
  queued: { Icon: CircleDashedIcon, className: "text-[var(--hui-color-foreground-base-tertiary)]" },
  running: {
    Icon: LoaderCircleIcon,
    className: "text-[var(--hui-color-foreground-accent-primary)] motion-safe:animate-spin",
  },
  done: { Icon: CircleCheckIcon, className: "text-[var(--hui-color-foreground-success-primary)]" },
  error: { Icon: CircleAlertIcon, className: "text-[var(--hui-color-foreground-danger-primary)]" },
}

export type TaskRowsProps = Omit<React.ComponentProps<"ul">, "children"> & {
  tasks: Task[]
  /** "cards" separates the tasks. "list" joins them in one bordered block. */
  variant?: "cards" | "list"
  /** Passing it shows Retry on every failed task. */
  onRetry?: (taskId: string) => void
  labels?: Partial<TaskRowsLabels>
}

/**
 * The tasks in an agent run and where each one stands. It shows the status
 * you pass for each task; update the array as your agent reports progress.
 */
function TaskRows({
  tasks,
  variant = "cards",
  onRetry,
  labels: labelsProp,
  className,
  ...props
}: TaskRowsProps) {
  const labels = React.useMemo(
    () => ({ ...defaultTaskRowsLabels, ...labelsProp }),
    [labelsProp]
  )
  const isList = variant === "list"

  return (
    <ul
      role="list"
      data-hui-ai=""
      data-slot="task-rows"
      data-variant={variant}
      className={cn(
        "m-0 flex w-full min-w-0 list-none flex-col p-0 text-[var(--hui-color-foreground-base-primary)]",
        rowText,
        isList
          ? "overflow-hidden rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]"
          : "gap-[var(--hui-space-3)]",
        className
      )}
      {...props}
    >
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} isList={isList} labels={labels} onRetry={onRetry} />
      ))}
    </ul>
  )
}

function TaskRow({
  task,
  isList,
  labels,
  onRetry,
}: {
  task: Task
  isList: boolean
  labels: TaskRowsLabels
  onRetry?: (taskId: string) => void
}) {
  const { Icon, className: iconClassName } = statusIcon[task.status]
  const hasDetails = Boolean(task.details?.length)
  const canRetry = task.status === "error" && onRetry !== undefined

  const summary = (
    <>
      <Icon strokeWidth={1.5} strokeLinecap="round" aria-hidden="true" className={cn("size-4 shrink-0", iconClassName)} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 @min-[24rem]/task:flex-row @min-[24rem]/task:items-center @min-[24rem]/task:gap-[var(--hui-space-4)]">
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere] [font-weight:var(--hui-font-weight-semibold)]">
          {task.label}
        </span>
        <span className={cn("flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[var(--hui-color-foreground-base-secondary)]", metaText)}>
          <span
            data-slot="task-status"
            className={cn(
              "inline-flex min-h-5 items-center rounded-full px-2 py-0.5 [overflow-wrap:anywhere] [font-weight:var(--hui-font-weight-medium)]",
              task.status === "done" && "bg-[var(--hui-color-background-success-primary)] text-[var(--hui-color-foreground-success-primary-hover)]",
              task.status === "queued" && "bg-[var(--hui-color-background-neutral-primary)]",
              task.status === "error" && "bg-[var(--hui-color-background-danger-primary)] text-[var(--hui-color-foreground-danger-primary)]",
              task.status === "running" && "bg-[var(--hui-accent-3)] text-[var(--hui-accent-11)]"
            )}
          >
            {labels[task.status]}
          </span>
          {task.summary && (
            <span className="min-w-0 [overflow-wrap:anywhere] @min-[24rem]/task:order-first">
              {task.summary}
            </span>
          )}
        </span>
      </span>
    </>
  )

  const rowLayout =
    "flex min-h-[var(--hui-space-11)] min-w-0 flex-1 items-center gap-[var(--hui-space-4)] px-[var(--hui-space-5)] py-[var(--hui-space-3)] text-start"
  const disclosureSlot = "size-3.5 shrink-0"

  // Retry is a separate action. Its natural width stays reserved at every text size.
  const retry = canRetry && (
    <div className="flex shrink-0 items-center pe-[var(--hui-space-4)]">
      <RetryButton task={task} labels={labels} onRetry={onRetry} />
    </div>
  )

  return (
    <li
      data-slot="task-row"
      data-status={task.status}
      className={cn(
        "@container/task min-w-0",
        isList
          ? "border-b-[0.5px] border-[var(--hui-color-border-base-primary)] last:border-b-0"
          : "overflow-hidden rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]"
      )}
    >
      {hasDetails ? (
        <Collapsible>
          <div className="flex min-w-0 items-stretch">
            <CollapsibleTrigger
              className={cn(
                "group/task [font-weight:var(--hui-font-weight-regular)] cursor-pointer border-0 bg-transparent outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]",
                rowLayout
              )}
            >
              {summary}
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  disclosureSlot,
                  "text-[var(--hui-color-foreground-base-tertiary)] motion-safe:transition-transform motion-safe:duration-200 group-data-panel-open/task:rotate-180"
                )}
              />
            </CollapsibleTrigger>
            {retry}
          </div>
          <CollapsiblePanel>
            <ul
              role="list"
              // The rail starts under the status icon's center.
              className={cn(
                "m-0 ms-[calc(var(--hui-space-5)+var(--hui-space-3))] mb-[var(--hui-space-4)] flex list-none flex-col gap-[var(--hui-space-3)] border-s-[0.5px] border-[var(--hui-color-border-base-secondary)] py-[var(--hui-space-1)] ps-[var(--hui-space-6)] pe-[var(--hui-space-5)]",
                metaText
              )}
            >
              {task.details?.map((detail) => (
                <li key={detail.label} className="flex min-w-0 items-baseline justify-between gap-[var(--hui-space-4)]">
                  <span className="min-w-0 break-words text-[var(--hui-color-foreground-base-secondary)]">
                    {detail.label}
                  </span>
                  {detail.value && (
                    <span className="min-w-0 text-end [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)]">
                      <TabularDigits text={detail.value} />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </CollapsiblePanel>
        </Collapsible>
      ) : (
        <div className="flex min-w-0 items-stretch">
          <div className={rowLayout}>
            {summary}
            <span aria-hidden="true" className={disclosureSlot} />
          </div>
          {retry}
        </div>
      )}
    </li>
  )
}

/** Tabular figures on the digits only; the tabular feature would space the letters too. */
function TabularDigits({ text }: { text: string }) {
  return text.split(/(\d+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="tabular-nums">
        {part}
      </span>
    ) : (
      part
    )
  )
}

function RetryButton({
  task,
  labels,
  onRetry,
}: {
  task: Task
  labels: TaskRowsLabels
  onRetry?: (taskId: string) => void
}) {
  return (
    <Button
      variant="secondary"
      size="xs"
      className="shrink-0"
      aria-label={`${labels.retry}: ${task.label}`}
      onClick={() => onRetry?.(task.id)}
    >
      {labels.retry}
    </Button>
  )
}

export { TaskRows }
