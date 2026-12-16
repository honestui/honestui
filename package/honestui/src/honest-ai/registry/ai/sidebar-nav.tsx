"use client"

import * as React from "react"
import {
  PanelLeft as PanelLeftIcon,
  Search as SearchIcon,
  SquarePen as SquarePenIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"
import { Tooltip, TooltipPopup, TooltipTrigger } from "../../components/ui/tooltip.js"

export type SidebarNavItem = {
  id: string
  label: string
  icon: React.ReactNode
  /** A short count or state shown at the end of the row. */
  badge?: string
}

export type SidebarNavThread = {
  id: string
  title: string
}

export type SidebarNavLabels = {
  navigation: string
  collapse: string
  expand: string
  newChat: string
  threads: string
  searchThreads: string
  searchPlaceholder: string
  noThreads: string
  noMatches: (query: string) => string
}

export const defaultSidebarNavLabels: SidebarNavLabels = {
  navigation: "Workspace",
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
  newChat: "New chat",
  threads: "Chats",
  searchThreads: "Search chats",
  searchPlaceholder: "Search chats…",
  noThreads: "No chats yet.",
  noMatches: (query) => `No chats match “${query}”.`,
}

const rowText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

const row =
  "flex min-h-9 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-[var(--hui-radius-2)] border-0 bg-transparent px-2.5 text-start text-[var(--hui-color-foreground-base-primary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)] [&_svg]:size-[17px] [&_svg]:shrink-0"

// An active destination and a selected thread can coexist. Reserve the
// accent for navigation and use a neutral inset for the current chat.
const currentPage =
  "aria-[current=page]:text-[var(--hui-accent-11)] aria-[current=page]:[font-weight:var(--hui-font-weight-semibold)]"
const currentThread =
  "aria-[current=true]:bg-[var(--hui-neutral-4)] aria-[current=true]:[font-weight:var(--hui-font-weight-medium)] aria-[current=true]:hover:bg-[var(--hui-neutral-4)]"

/** Names an icon-only rail row for sighted pointer users, as aria-label does for screen readers. */
function RailTooltip({
  label,
  collapsed,
  children,
}: {
  label: string
  collapsed: boolean
  children: React.ReactElement
}) {
  if (!collapsed) return children
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipPopup data-hui-ai="" side="right" showArrow={false} sideOffset={8}>
        {label}
      </TooltipPopup>
    </Tooltip>
  )
}

export type SidebarNavProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** Shown at the top, such as a workspace name or switcher. Hidden when collapsed. */
  header?: React.ReactNode
  items: SidebarNavItem[]
  /** The `id` of the item for the current page. */
  activeItemId?: string
  onNavigate: (itemId: string) => void
  /** Past conversations, newest first. */
  threads: SidebarNavThread[]
  activeThreadId?: string
  onThreadSelect: (threadId: string) => void
  /** Passing it adds the New chat button. */
  onNewChat?: () => void
  /** Shown at the bottom. Hidden when collapsed. */
  footer?: React.ReactNode
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  labels?: Partial<SidebarNavLabels>
}

/**
 * Navigation for a chat product: primary destinations, a searchable list of
 * past conversations, and a collapse to an icon rail.
 */
function SidebarNav({
  header,
  items,
  activeItemId,
  onNavigate,
  threads,
  activeThreadId,
  onThreadSelect,
  onNewChat,
  footer,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  labels: labelsProp,
  className,
  ...props
}: SidebarNavProps) {
  const labels = { ...defaultSidebarNavLabels, ...labelsProp }
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = React.useState(defaultCollapsed)
  const isCollapsed = collapsedProp ?? uncontrolledCollapsed
  const [query, setQuery] = React.useState("")
  const threadsId = React.useId()

  const normalizedQuery = query.trim().toLowerCase()
  const visibleThreads = normalizedQuery
    ? threads.filter((thread) => thread.title.toLowerCase().includes(normalizedQuery))
    : threads

  const toggleCollapsed = () => {
    if (collapsedProp === undefined) setUncontrolledCollapsed(!isCollapsed)
    onCollapsedChange?.(!isCollapsed)
  }

  return (
    <nav
      aria-label={labels.navigation}
      data-hui-ai=""
      data-slot="sidebar-nav"
      data-collapsed={isCollapsed ? "" : undefined}
      className={cn(
        "flex h-full min-h-0 shrink-0 flex-col gap-3 border-e border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] p-2.5 text-[var(--hui-color-foreground-base-primary)] motion-safe:transition-[width] motion-safe:duration-200",
        rowText,
        isCollapsed ? "w-[58px]" : "w-60",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-1 ps-0.5">
        {!isCollapsed && header && <div className="min-w-0 flex-1 truncate">{header}</div>}
        <Button
          variant="ghost"
          size="icon"
          className={cn("shrink-0", !isCollapsed && "ms-auto")}
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? labels.expand : labels.collapse}
          onClick={toggleCollapsed}
        >
          <PanelLeftIcon aria-hidden="true" />
        </Button>
      </div>

      <ul role="list" className="m-0 flex list-none flex-col gap-[var(--hui-space-1)] p-0">
        {onNewChat && (
          <li>
            <RailTooltip label={labels.newChat} collapsed={isCollapsed}>
              <button
                type="button"
                className={cn(row, !isCollapsed && "border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] [font-weight:var(--hui-font-weight-medium)] shadow-[var(--hui-shadow-feather)]")}
                aria-label={isCollapsed ? labels.newChat : undefined}
                onClick={onNewChat}
              >
                <SquarePenIcon aria-hidden="true" />
                {!isCollapsed && <span className="min-w-0 truncate">{labels.newChat}</span>}
              </button>
            </RailTooltip>
          </li>
        )}
        {items.map((item) => (
          <li key={item.id}>
            <RailTooltip label={item.label} collapsed={isCollapsed}>
              <button
                type="button"
                className={cn(row, currentPage)}
                aria-current={item.id === activeItemId ? "page" : undefined}
                aria-label={isCollapsed ? item.label : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <span aria-hidden="true" className="flex shrink-0">
                  {item.icon}
                </span>
                {!isCollapsed && (
                  <>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="shrink-0 rounded-[var(--hui-radius-1)] bg-[var(--hui-neutral-3)] px-1.5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [line-height:18px]">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            </RailTooltip>
          </li>
        ))}
      </ul>

      {/* The rail has no room for titles, so the thread list is left out when collapsed. */}
      {!isCollapsed && (
        <div className="flex min-h-0 flex-1 flex-col gap-1.5">
          <p
            id={threadsId}
            className="m-0 px-2.5 text-[var(--hui-color-foreground-base-secondary)] [font-weight:var(--hui-font-weight-medium)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"
          >
            {labels.threads}
          </p>
          {threads.length > 0 && (
            // A filled field, quieter than a bordered one at rest. On focus it
            // takes the Honest UI field surface, accent edge, and halo.
            <label className="flex min-h-9 cursor-text items-center gap-[var(--hui-space-3)] rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-2.5 motion-safe:[transition:var(--hui-transition-interactive)] not-focus-within:hover:border-[var(--hui-color-border-base-tertiary)] focus-within:border-[var(--hui-color-border-accent-emphasis)] focus-within:bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] focus-within:shadow-[var(--hui-focus-ring-field)]">
              <SearchIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label={labels.searchThreads}
                placeholder={labels.searchPlaceholder}
                className={cn(
                  "min-w-0 flex-1 border-0 bg-transparent text-[var(--hui-color-foreground-base-primary)] outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)] [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
                  rowText,
                "[font-size:max(var(--hui-entry-min-size,0px),var(--hui-font-size-regular))]"
                )}
              />
            </label>
          )}
          {visibleThreads.length > 0 ? (
            // A fade at the bottom shows more chats below. It follows the
            // scroll position and clears at the end; where scroll-driven
            // animation is unsupported, or nothing overflows, it stays hidden.
            <div className="relative flex min-h-0 flex-col [timeline-scope:--sidebar-nav-scroll]">
              <ul
                role="list"
                aria-labelledby={threadsId}
                className="m-0 flex min-h-0 list-none flex-col gap-[var(--hui-space-1)] overflow-y-auto p-0 [scroll-timeline:--sidebar-nav-scroll_block]"
              >
                {visibleThreads.map((thread) => (
                  <li key={thread.id}>
                    <button
                      type="button"
                      className={cn(row, currentThread)}
                      aria-current={thread.id === activeThreadId ? "true" : undefined}
                      onClick={() => onThreadSelect(thread.id)}
                    >
                      <span title={thread.title} className="min-w-0 truncate">{thread.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[var(--hui-space-7)] bg-[linear-gradient(to_top,var(--hui-color-background-base-secondary),transparent)] opacity-0"
                style={{ animation: "hui-scroll-cue linear both", animationTimeline: "--sidebar-nav-scroll" }}
              />
            </div>
          ) : (
            <p role="status" className="m-0 px-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-secondary)]">
              {threads.length === 0 ? labels.noThreads : labels.noMatches(query.trim())}
            </p>
          )}
        </div>
      )}

      {!isCollapsed && footer && <div className="mt-auto min-w-0">{footer}</div>}
    </nav>
  )
}

export { SidebarNav }
