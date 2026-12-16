"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  Ban as BanIcon,
  ChevronDown as ChevronDownIcon,
  CircleCheck as CircleCheckIcon,
  LoaderCircle as LoaderCircleIcon,
  Paperclip as PaperclipIcon,
  Undo2 as Undo2Icon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"

export type HandoffStatus = "pending" | "accepted" | "declined" | "returned"

export type HandoffAgent = {
  name: string
  /** What the agent does, such as "Billing" or "Refunds specialist". */
  role?: string
  /** A decorative mark to show in place of initials. */
  icon?: React.ReactNode
  /** An image URL. Takes precedence over the icon and initials. */
  avatar?: string
}

export type HandoffFact = {
  label: string
  value: React.ReactNode
}

export type HandoffItem = {
  name: string
  /** A short type or size, such as "PDF · 240 KB". */
  meta?: string
}

export type AgentHandoffLabels = {
  /** The card's heading for each status. */
  title: (status: HandoffStatus, from: HandoffAgent, to: HandoffAgent) => string
  statuses: Record<HandoffStatus, string>
  reason: string
  context: string
  /** The inline variant's toggle. */
  contextButton: string
  summary: string
  facts: string
  items: string
  tokens: (count: number) => string
  showContext: string
  hideContext: string
  viewFullContext: string
  accept: string
  decline: string
}

const numberFormat = new Intl.NumberFormat("en-US")

export const defaultAgentHandoffLabels: AgentHandoffLabels = {
  title: (status, from, to) =>
    status === "pending"
      ? `Handing off to ${to.name}`
      : status === "accepted"
        ? `Handed off to ${to.name}`
        : status === "declined"
          ? `${to.name} declined the handoff`
          : `${to.name} handed back to ${from.name}`,
  statuses: {
    pending: "Waiting",
    accepted: "Accepted",
    declined: "Declined",
    returned: "Returned",
  },
  reason: "Reason",
  context: "Context passed",
  contextButton: "Context",
  summary: "Summary",
  facts: "Facts",
  items: "Attached",
  tokens: (count) => `${numberFormat.format(count)} tokens`,
  showContext: "Show context",
  hideContext: "Hide context",
  viewFullContext: "View full context",
  accept: "Accept",
  decline: "Decline",
}

const rowText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"
const metaText =
  "[font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"

const statusIcon: Record<HandoffStatus, { Icon: typeof CircleCheckIcon; className: string }> = {
  pending: {
    Icon: LoaderCircleIcon,
    className: "text-[var(--hui-color-foreground-base-secondary)] motion-safe:animate-spin",
  },
  accepted: { Icon: CircleCheckIcon, className: "text-[var(--hui-color-foreground-success-primary)]" },
  declined: { Icon: BanIcon, className: "text-[var(--hui-color-foreground-danger-primary)]" },
  returned: { Icon: Undo2Icon, className: "text-[var(--hui-color-foreground-base-secondary)]" },
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = (word?: string) => Array.from(word ?? "")[0] ?? ""
  return (first(words[0]) + (words.length > 1 ? first(words.at(-1)) : "")).toUpperCase()
}

function AgentAvatar({ agent, size = "md" }: { agent: HandoffAgent; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      data-slot="agent-handoff-avatar"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] [font-weight:var(--hui-font-weight-semibold)]",
        size === "sm"
          ? "size-6 rounded-full [font-size:11px] [&_svg]:size-3.5"
          : "size-9 [font-size:14px] [&_svg]:size-[18px]"
      )}
    >
      {agent.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={agent.avatar} alt="" className="size-full object-cover" />
      ) : (
        agent.icon ?? initials(agent.name)
      )}
    </span>
  )
}

function AgentChip({ agent }: { agent: HandoffAgent }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <AgentAvatar agent={agent} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={cn("[overflow-wrap:anywhere] [font-weight:var(--hui-font-weight-semibold)]", rowText)}>{agent.name}</span>
        {agent.role && (
          <span className={cn("[overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)]", metaText)}>{agent.role}</span>
        )}
      </span>
    </span>
  )
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value !== undefined ? value : uncontrolled
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setUncontrolled(next)
      onChange?.(next)
    },
    [value, onChange]
  )
  return [current, set] as const
}

export type AgentHandoffProps = Omit<React.ComponentProps<"div">, "children"> & {
  from: HandoffAgent
  to: HandoffAgent
  status: HandoffStatus
  /** Why the first agent handed the conversation over. */
  reason?: React.ReactNode
  /** What the receiving agent was told, in a sentence or two. */
  summary?: React.ReactNode
  /** Named values passed along, such as an order number or the customer's plan. */
  facts?: HandoffFact[]
  /** Files or records passed along. */
  items?: HandoffItem[]
  /** The size of the handoff payload, in tokens. */
  tokens?: number
  /** When the handoff happened, as shown text, such as "2:14 PM". */
  time?: React.ReactNode
  /** "card" is a plate in the conversation. "inline" is one line between messages. */
  variant?: "card" | "inline"
  /** Whether the context is shown. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Shows a "View full context" button, such as to open the payload in a panel. */
  onViewContext?: () => void
  /** Shows Accept and Decline while the handoff is pending. */
  onAccept?: () => void
  onDecline?: () => void
  labels?: Partial<Omit<AgentHandoffLabels, "statuses">> & { statuses?: Partial<AgentHandoffLabels["statuses"]> }
}

/**
 * The moment one agent hands a conversation to another: who handed it over,
 * who took it, why, and the context that went with it.
 */
function AgentHandoff({
  from,
  to,
  status,
  reason,
  summary,
  facts,
  items,
  tokens,
  time,
  variant = "card",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onViewContext,
  onAccept,
  onDecline,
  labels: labelsProp,
  className,
  ...props
}: AgentHandoffProps) {
  const labels = React.useMemo<AgentHandoffLabels>(
    () => ({
      ...defaultAgentHandoffLabels,
      ...labelsProp,
      statuses: { ...defaultAgentHandoffLabels.statuses, ...labelsProp?.statuses },
    }),
    [labelsProp]
  )
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange)
  const panelId = React.useId()
  const titleId = React.useId()
  const title = labels.title(status, from, to)
  const { Icon: StatusIcon, className: statusClassName } = statusIcon[status]
  const hasContext = Boolean(summary || facts?.length || items?.length)
  // The inline line has no room for the reason, so it opens with the context.
  const hasDetails = hasContext || (variant === "inline" && Boolean(reason))
  const showDecision = status === "pending" && (onAccept || onDecline)

  const context = hasContext && (
    <div
      id={variant === "card" ? panelId : undefined}
      data-slot="agent-handoff-context"
      className="flex min-w-0 flex-col gap-4"
    >
      {summary && (
        <div className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
          <span className={cn("text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)]", metaText)}>{labels.summary}</span>
          <p className={cn("m-0 text-pretty [overflow-wrap:anywhere]", rowText)}>{summary}</p>
        </div>
      )}
      {facts && facts.length > 0 && (
        <div className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
          <span className={cn("text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)]", metaText)}>{labels.facts}</span>
          <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-3">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex min-w-0 items-baseline gap-3"
              >
                <dt className={cn("w-2/5 shrink-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)]", metaText)}>
                  {fact.label}
                </dt>
                <dd className={cn("m-0 min-w-0 break-words text-end tabular-nums ms-auto", metaText, "text-[var(--hui-color-foreground-base-primary)]")}>
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {items && items.length > 0 && (
        <div className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
          <span className={cn("text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)]", metaText)}>{labels.items}</span>
          <ul role="list" className="m-0 flex min-w-0 list-none flex-wrap gap-2 p-0">
            {items.map((item) => (
              <li
                key={item.name}
                className={cn(
                  "flex min-h-8 max-w-full min-w-0 items-center gap-1.5 rounded-[var(--hui-radius-2)] @max-[17rem]/handoff:grid @max-[17rem]/handoff:grid-cols-[auto_minmax(0,1fr)] @max-[17rem]/handoff:gap-y-0 border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-2.5 py-1 text-[var(--hui-color-foreground-base-primary)]",
                  metaText
                )}
              >
                <PaperclipIcon aria-hidden="true" className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
                {item.meta && <span className="col-start-2 min-w-0 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">{item.meta}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )

  const toggle = hasDetails && (
    <Button
      variant="ghost"
      size={variant === "inline" ? "xs" : "sm"}
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      onClick={() => setOpen(!open)}
      className="text-[var(--hui-color-foreground-base-secondary)]"
    >
      {variant === "inline" ? labels.contextButton : open ? labels.hideContext : labels.showContext}
      <ChevronDownIcon aria-hidden="true" className={cn("motion-safe:transition-transform", open && "rotate-180")} />
    </Button>
  )

  if (variant === "inline") {
    return (
      <div
        role="group"
        aria-labelledby={titleId}
        data-hui-ai=""
        data-slot="agent-handoff"
        data-variant="inline"
        data-status={status}
        className={cn("not-prose flex w-full min-w-0 flex-col gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)]", className)}
        {...props}
      >
        <div className="flex min-w-0 items-center gap-[var(--hui-space-4)]">
          <span aria-hidden="true" className="h-0 min-w-[var(--hui-space-5)] flex-1 border-t-[0.5px] border-[var(--hui-color-border-base-primary)]" />
          <span className="flex min-w-0 items-center gap-[var(--hui-space-2)]">
            <AgentAvatar agent={from} size="sm" />
            <ArrowRightIcon aria-hidden="true" className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-tertiary)] rtl:-scale-x-100" />
            <AgentAvatar agent={to} size="sm" />
            {/* The title names the status, so a change is announced. */}
            <span id={titleId} role="status" className={cn("ms-[var(--hui-space-1)] min-w-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)]", metaText)}>
              {title}
              {time && <span className="tabular-nums"> · {time}</span>}
            </span>
            {status === "declined" && <span className="sr-only">, {labels.statuses.declined}</span>}
            {status === "declined" && (
              <BanIcon aria-hidden="true" className="size-3.5 shrink-0 text-[var(--hui-color-foreground-danger-primary)]" />
            )}
          </span>
          {toggle && <span className="shrink-0">{toggle}</span>}
          <span aria-hidden="true" className="h-0 min-w-[var(--hui-space-5)] flex-1 border-t-[0.5px] border-[var(--hui-color-border-base-primary)]" />
        </div>
        {open && hasDetails && (
          <div id={panelId} className="mx-auto w-full max-w-md min-w-0 p-4 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
            {reason && (
              <p className={cn("m-0 text-pretty [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-secondary)]", hasContext && "mb-[var(--hui-space-5)]", rowText)}>{reason}</p>
            )}
            {context}
          </div>
        )}
      </div>
    )
  }

  return (
    <section
      aria-labelledby={titleId}
      data-hui-ai=""
      data-slot="agent-handoff"
      data-variant="card"
      data-status={status}
      className={cn(
        "not-prose @container/handoff w-full min-w-0 overflow-hidden [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col items-start gap-1 @min-[25rem]/handoff:flex-row @min-[25rem]/handoff:items-center @min-[25rem]/handoff:gap-[var(--hui-space-3)] bg-[var(--hui-color-background-base-secondary)] border-b border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-3.5">
        {/* The title names the status, so a change is announced. */}
        <span id={titleId} role="status" className="min-w-0 flex-1 text-pretty [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375]">
          {title}
        </span>
        <span
          data-slot="agent-handoff-status"
          className={cn(
            "flex max-w-full flex-wrap items-center gap-1.5 tabular-nums",
            metaText,
            status === "declined" ? "text-[var(--hui-color-foreground-danger-primary)]" : "text-[var(--hui-color-foreground-base-secondary)]"
          )}
        >
          <StatusIcon aria-hidden="true" className={cn("size-4", statusClassName)} />
          {labels.statuses[status]}
          {time && <span className="text-[var(--hui-color-foreground-base-secondary)]">· {time}</span>}
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-5">
        <div className="grid min-w-0 grid-cols-1 items-center gap-x-4 gap-y-1.5 border-b border-[var(--hui-color-border-base-primary)] pb-4 @min-[21rem]/handoff:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <AgentChip agent={from} />
          <ArrowRightIcon aria-hidden="true" className="ms-2.5 size-4 shrink-0 rotate-90 text-[var(--hui-color-foreground-base-tertiary)] @min-[21rem]/handoff:ms-0 @min-[21rem]/handoff:rotate-0 @min-[21rem]/handoff:rtl:-scale-x-100" />
          <AgentChip agent={to} />
        </div>

        {reason && (
          <div className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
            <span className={cn("text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)]", metaText)}>{labels.reason}</span>
            <p className={cn("m-0 text-pretty [overflow-wrap:anywhere]", rowText)}>{reason}</p>
          </div>
        )}

        {open && context}
      </div>

      {(hasContext || onViewContext || showDecision || tokens !== undefined) && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-2 border-t border-[var(--hui-color-border-base-primary)] px-3.5 py-3">
          {toggle}
          {tokens !== undefined && (
            <span className={cn("text-[var(--hui-color-foreground-base-secondary)] tabular-nums @max-[30rem]/handoff:order-first @max-[30rem]/handoff:basis-full", metaText)}>
              {labels.context} · {labels.tokens(tokens)}
            </span>
          )}
          <span className="flex-1 @max-[18rem]/handoff:hidden" />
          {onViewContext && (
            <Button variant="outline" size="sm" onClick={onViewContext}>
              {labels.viewFullContext}
            </Button>
          )}
          {showDecision && onDecline && (
            <Button variant="secondary" size="sm" onClick={onDecline}>
              {labels.decline}
            </Button>
          )}
          {showDecision && onAccept && (
            <Button size="sm" onClick={onAccept}>
              {labels.accept}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

export { AgentHandoff }
