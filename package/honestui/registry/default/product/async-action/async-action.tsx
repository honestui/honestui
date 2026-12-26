"use client"

import * as React from "react"
import {
  CircleAlert as CircleAlertIcon,
  CircleCheck as CircleCheckIcon,
  CircleSlash as CircleSlashIcon,
  LoaderCircle as LoaderCircleIcon,
  RotateCcw as RetryIcon,
  Undo2 as UndoIcon,
  X as CloseIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"

import type {
  ActionStatusLabels,
  AsyncAction,
  AsyncActionHandle,
  AsyncActionPhase,
} from "./async-action-types"
import { defaultActionStatusLabels, getActionStatusMessage } from "./async-action-utils"

export type {
  ActionStatusLabels,
  AsyncAction,
  AsyncActionCapabilities,
  AsyncActionHandle,
  AsyncActionOptions,
  AsyncActionOutcome,
  AsyncActionPhase,
  AsyncActionState,
} from "./async-action-types"
export { defaultActionStatusLabels } from "./async-action-utils"
export { useAsyncAction } from "./use-async-action"

const bodyText =
  "[font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:20px]"

/** Compact recovery buttons: a hairline edge on the bar, 12px medium label. */
const statusButton =
  "min-h-8 pointer-coarse:min-h-11 gap-[6px] px-[var(--hui-space-3)] shadow-none [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] [&_svg]:size-3.5 [&_svg]:text-[var(--hui-color-foreground-base-secondary)]"

/** Filled buttons lose their fill in forced colors, so they get an edge instead. */
const forcedColorsBorder = "forced-colors:border forced-colors:border-[ButtonText]"

/* -------------------------------------------------------------------------- */
/* Button                                                                     */
/* -------------------------------------------------------------------------- */

type ActionButtonInput<TInput> = undefined extends TInput
  ? { /** Passed to `run`. */ input?: TInput }
  : { /** Passed to `run`. */ input: TInput }

export type ActionButtonProps<TInput = void> = React.ComponentProps<typeof Button> &
  ActionButtonInput<TInput> & {
    action: Pick<AsyncAction<TInput, unknown>, "state" | "isBusy" | "run">
    /** Match inputs by a stable identifier when the parent rebuilds objects on each render. */
    isInputEqual?: (running: TInput, current: TInput) => boolean
    /** Replaces the children while this button's own run is pending. */
    pendingLabel?: React.ReactNode
  }

/**
 * Starts the action. While any run is in flight it stays focusable but
 * inactive, so keyboard focus is not thrown back to the page.
 */
function ActionButton<TInput = void>(props: ActionButtonProps<TInput>) {
  const { action, input, isInputEqual = Object.is, pendingLabel, className, children, onClick, ...buttonProps } =
    props as React.ComponentProps<typeof Button> & {
      action: ActionButtonProps<TInput>["action"]
      input?: TInput
      isInputEqual?: ActionButtonProps<TInput>["isInputEqual"]
      pendingLabel?: React.ReactNode
    }
  const { state } = action
  const [restWidth, setRestWidth] = React.useState<number>()
  // One hook can serve several buttons; only the one that started the run shows progress.
  const isPending = state.phase === "pending" && isInputEqual(state.input, input as TInput)

  return (
    <Button
      data-slot="action-button"
      data-pending={isPending ? "" : undefined}
      aria-disabled={action.isBusy || undefined}
      aria-busy={isPending || undefined}
      className={cn(
        forcedColorsBorder,
        "aria-disabled:cursor-not-allowed aria-disabled:not-aria-busy:opacity-50 aria-busy:cursor-progress aria-disabled:active:scale-100!",
        className
      )}
      onClick={(event) => {
        if (action.isBusy) {
          event.preventDefault()
          return
        }
        onClick?.(event)
        if (event.defaultPrevented) return
        setRestWidth(event.currentTarget.getBoundingClientRect().width)
        void action.run(input as TInput)
      }}
      {...buttonProps}
      style={isPending && restWidth ? { minWidth: restWidth, ...buttonProps.style } : buttonProps.style}
    >
      {isPending && (
        <LoaderCircleIcon aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
      )}
      {isPending && pendingLabel !== undefined ? pendingLabel : children}
    </Button>
  )
}

/* -------------------------------------------------------------------------- */
/* Status                                                                     */
/* -------------------------------------------------------------------------- */

const phaseIcon: Partial<Record<AsyncActionPhase, typeof CircleCheckIcon>> = {
  pending: LoaderCircleIcon,
  undoing: LoaderCircleIcon,
  success: CircleCheckIcon,
  undone: CircleCheckIcon,
  error: CircleAlertIcon,
  undoError: CircleAlertIcon,
  cancelled: CircleSlashIcon,
}

const phaseTone: Partial<Record<AsyncActionPhase, string>> = {
  pending: "text-[var(--hui-color-foreground-base-secondary)] motion-safe:animate-spin",
  undoing: "text-[var(--hui-color-foreground-base-secondary)] motion-safe:animate-spin",
  success: "text-[var(--hui-color-foreground-success-primary)]",
  undone: "text-[var(--hui-color-foreground-success-primary)]",
  error: "text-[var(--hui-color-foreground-danger-primary)]",
  undoError: "text-[var(--hui-color-foreground-danger-primary)]",
  cancelled: "text-[var(--hui-color-foreground-base-tertiary)]",
}

export type ActionStatusProps = Omit<React.ComponentProps<"div">, "children" | "ref"> & {
  action: AsyncActionHandle
  /** Replacement wording. Write the outcome messages for your action. */
  labels?: Partial<ActionStatusLabels> | undefined
}

/**
 * States the phase in words and offers the recovery that applies to it:
 * Cancel while pending, Retry after a failure, Undo after success. Keep it
 * mounted; it is an empty live region while the action is idle, which is what
 * lets screen readers announce the first message.
 */
function ActionStatus({ action, labels: labelsProp, className, ...props }: ActionStatusProps) {
  const { state } = action
  const labels = React.useMemo(
    () => ({ ...defaultActionStatusLabels, ...labelsProp }),
    [labelsProp]
  )
  const message = getActionStatusMessage(state, labels)
  const Icon = phaseIcon[state.phase]

  const rootRef = React.useRef<HTMLDivElement>(null)
  const lastFocused = React.useRef<Element | null>(null)

  React.useEffect(() => {
    lastFocused.current = document.activeElement
    const remember = (event: FocusEvent) => {
      lastFocused.current = event.target instanceof Element ? event.target : null
    }
    document.addEventListener("focusin", remember)
    return () => document.removeEventListener("focusin", remember)
  }, [])

  // A phase change can remove the focused control: a used Retry button, or the
  // row an optimistic update took away. Hold focus on the status so it does
  // not fall back to the top of the page.
  React.useEffect(() => {
    const root = rootRef.current
    const previous = lastFocused.current
    if (!root || !previous || previous === document.body || previous.isConnected) return
    if (document.activeElement && document.activeElement !== document.body) return
    root.focus()
  }, [state.phase])

  return (
    <div
      ref={rootRef}
      data-slot="action-status"
      data-phase={state.phase}
      tabIndex={-1}
      className={cn(
        "flex min-h-12 w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-[var(--hui-radius-3)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel)] p-2 ps-3 text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)] outline-none focus-visible:[outline:var(--hui-focus-ring)]",
        "data-[phase=idle]:min-h-0 data-[phase=idle]:border-0 data-[phase=idle]:p-0 data-[phase=idle]:shadow-none",
        "data-[phase=error]:border-[var(--hui-color-border-danger-primary)] data-[phase=undoError]:border-[var(--hui-color-border-danger-primary)]",
        bodyText,
        className
      )}
      {...props}
    >
      <p
        role="status"
        data-slot="action-status-message"
        className="m-0 flex min-w-0 flex-[1_1_11rem] items-center gap-2.5"
      >
        {Icon && (
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--hui-color-background-neutral-primary)]">
            <Icon aria-hidden="true" className={cn("size-4", phaseTone[state.phase])} />
          </span>
        )}
        {message !== null && <span className="min-w-0 [overflow-wrap:anywhere]">{message}</span>}
      </p>
      {/* Outside the status region, so the buttons are not read out as part of the message. */}
      {(action.canCancel || action.canRetry || action.canUndo || action.canDismiss) && (
        <div
          data-slot="action-status-actions"
          className="ms-auto flex flex-wrap items-center justify-end gap-1"
        >
          {action.canCancel && (
            <Button
              variant="secondary"
              size="sm"
              className={cn(statusButton, forcedColorsBorder)}
              onClick={action.cancel}
            >
              {labels.cancel}
            </Button>
          )}
          {action.canRetry && (
            <Button
              variant="secondary"
              size="sm"
              className={cn(statusButton, forcedColorsBorder)}
              onClick={action.retry}
            >
              <RetryIcon aria-hidden="true" />
              {labels.retry}
            </Button>
          )}
          {action.canUndo && (
            <Button
              variant="secondary"
              size="sm"
              className={cn(statusButton, forcedColorsBorder)}
              onClick={action.undo}
            >
              <UndoIcon aria-hidden="true" />
              {labels.undo}
            </Button>
          )}
          {action.canDismiss && (
            <Button
              variant="link"
              size="icon-sm"
              aria-label={labels.dismiss}
              className="size-7 pointer-coarse:size-11 rounded-[var(--hui-radius-control-sm)] text-[var(--hui-color-foreground-base-secondary)] not-disabled:hover:text-[var(--hui-color-foreground-base-primary)]"
              onClick={action.reset}
            >
              <CloseIcon aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export { ActionButton, ActionStatus }
