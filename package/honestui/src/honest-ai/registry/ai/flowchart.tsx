import * as React from "react"

import { cn } from "../../lib/utils.js"

export type FlowchartProps = React.ComponentProps<"ol"> & {
  /** Names the workflow for screen readers. */
  label: string
}

/**
 * A workflow as a top-to-bottom sequence of steps joined by connectors. The
 * steps are an ordered list, so the order is available without the lines.
 */
function Flowchart({ label, className, ...props }: FlowchartProps) {
  return (
    <ol
      role="list"
      aria-label={label}
      data-hui-ai=""
      data-slot="flowchart"
      className={cn(
        "m-0 flex w-full min-w-0 list-none flex-col items-center gap-8 p-0",
        className
      )}
      {...props}
    />
  )
}

export type FlowStepProps = Omit<React.ComponentProps<"li">, "title"> & {
  /** The step's role in the flow, such as "Trigger", "Condition", or "Action". */
  kind: string
  /** Optional decorative mark beside the step, for example a trigger or branch icon. */
  icon?: React.ReactNode
  title?: React.ReactNode
  /** One line under the title. */
  caption?: React.ReactNode
}

/** One step. Put controls for the step, such as a condition's fields, in its children. */
function FlowStep({ kind, icon, title, caption, className, children, ...props }: FlowStepProps) {
  return (
    <li
      data-hui-ai=""
      data-slot="flow-step"
      className={cn(
        // A connector with an arrowhead is drawn above every step but the
        // first, pointing into the step it leads to. It stays 1px wide: at
        // the surface hairline width it would disappear on the canvas.
        "relative flex w-full max-w-sm min-w-0 flex-col before:absolute before:bottom-full before:left-1/2 before:mb-1 before:h-7 before:w-px before:-translate-x-1/2 before:bg-[var(--hui-neutral-7)] after:absolute after:bottom-full after:left-1/2 after:mb-1 after:size-1.5 after:-translate-x-1/2 after:rotate-45 after:border-r after:border-b after:border-[var(--hui-neutral-9)] first:before:hidden first:after:hidden forced-colors:before:bg-[CanvasText] forced-colors:after:border-[CanvasText]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-3 p-4 text-[var(--hui-color-foreground-base-primary)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
        <div className="flex min-w-0 items-start gap-3">
          {icon && (
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-base-secondary)] text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-[19px]"
            >
              {icon}
            </span>
          )}
          <div className="flex min-w-0 flex-col gap-0.5 text-pretty [overflow-wrap:anywhere]">
            <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)] [font-size:var(--hui-font-size-small)] [line-height:18px]">{kind}</p>
            {title && <p className="m-0 [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375]">{title}</p>}
            {caption && <p className="m-0 mt-0.5 text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">{caption}</p>}
          </div>
        </div>
        {children}
      </div>
    </li>
  )
}

export { Flowchart, FlowStep }
