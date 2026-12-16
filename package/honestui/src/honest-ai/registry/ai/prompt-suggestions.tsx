"use client"

import * as React from "react"
import { ArrowUpRight as ArrowUpRightIcon } from "honestui/icons"

import { cn } from "../../lib/utils.js"

export type PromptSuggestion = {
  id: string
  /** The words on the chip. */
  label: string
  /** The prompt to send, when it is longer than the label. Defaults to the label. */
  prompt?: string
  /** A small decorative icon before the label. */
  icon?: React.ReactNode
}

export type PromptSuggestionsLabels = {
  /** Names the group for screen readers. */
  group: string
}

export const defaultPromptSuggestionsLabels: PromptSuggestionsLabels = {
  group: "Suggested prompts",
}

export type PromptSuggestionsProps = Omit<React.ComponentProps<"ul">, "children" | "onSelect"> & {
  suggestions: PromptSuggestion[]
  /** Called with the chosen suggestion. Its `prompt` falls back to its `label`. */
  onSelect: (suggestion: PromptSuggestion & { prompt: string }) => void
  /**
   * "wrap" lets the chips flow onto more lines. "scroll" keeps them on one
   * line that scrolls sideways. "list" stacks full-width rows. "grid"
   * offers larger tiles that adapt to the available width.
   */
  layout?: "wrap" | "scroll" | "list" | "grid"
  /** Turns every chip off, such as while a reply is streaming. */
  disabled?: boolean
  labels?: Partial<PromptSuggestionsLabels>
}

const regularText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"

/**
 * Prompt starters a person can send with one click. It renders the
 * suggestions you pass; Arrow keys move between them once one has focus.
 */
function PromptSuggestions({
  suggestions,
  onSelect,
  layout = "wrap",
  disabled = false,
  labels: labelsProp,
  className,
  onKeyDown,
  ...props
}: PromptSuggestionsProps) {
  const labels = { ...defaultPromptSuggestionsLabels, ...labelsProp }
  const isList = layout === "list"
  const isGrid = layout === "grid"
  // Three starters make a single row. In a small panel they collapse
  // together instead of leaving one orphan tile on a second row.
  const triplet = isGrid && suggestions.length === 3

  // One stop in the Tab order; the arrow keys move along the row.
  const [activeIndex, setActiveIndex] = React.useState(0)
  const buttonRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const tabIndexFor = Math.min(activeIndex, Math.max(suggestions.length - 1, 0))

  function moveFocus(next: number) {
    const count = suggestions.length
    if (count === 0) return
    const index = (next + count) % count
    setActiveIndex(index)
    const button = buttonRefs.current[index]
    button?.focus()
    button?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const forward = isList ? "ArrowDown" : "ArrowRight"
    const backward = isList ? "ArrowUp" : "ArrowLeft"
    const keys: Record<string, () => void> = {
      [forward]: () => moveFocus(tabIndexFor + 1),
      [backward]: () => moveFocus(tabIndexFor - 1),
      Home: () => moveFocus(0),
      End: () => moveFocus(suggestions.length - 1),
    }
    if (isGrid && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      // Read the rendered row so keyboard navigation also works in narrow panels.
      const first = buttonRefs.current[0]
      const wrap = buttonRefs.current.findIndex((button) => button && button.offsetTop !== first?.offsetTop)
      const columns = wrap < 1 ? suggestions.length : wrap
      const column = tabIndexFor % columns
      const lastRow = Math.floor((suggestions.length - 1 - column) / columns)
      keys.ArrowUp = () => moveFocus(tabIndexFor < columns ? lastRow * columns + column : tabIndexFor - columns)
      keys.ArrowDown = () => moveFocus(tabIndexFor + columns >= suggestions.length ? column : tabIndexFor + columns)
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  if (suggestions.length === 0) return null

  return (
    <ul
      role="list"
      aria-label={labels.group}
      data-hui-ai=""
      data-slot="prompt-suggestions"
      data-layout={layout}
      onKeyDown={handleKeyDown}
      className={cn(
        "m-0 min-w-0 list-none p-0",
        isGrid ? "@container/starters grid gap-2.5" : "flex",
        isGrid && (triplet ? "grid-cols-3" : "grid-cols-[repeat(auto-fit,minmax(min(100%,clamp(8.5rem,45%,12rem)),1fr))]"),
        layout === "wrap" && "flex-wrap gap-[var(--hui-space-3)]",
        // Room for the focus ring and the shadow inside the scroller.
        layout === "scroll" &&
          "-ms-[var(--hui-space-2)] gap-[var(--hui-space-3)] overflow-x-auto p-[var(--hui-space-2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        isList &&
          "flex-col",
        className
      )}
      {...props}
    >
      {suggestions.map((suggestion, index) => (
        <li
          key={suggestion.id}
          className={cn(
            "min-w-0",
            layout === "scroll" && "shrink-0",
            triplet && "@max-[30rem]/starters:col-span-full",
            isList && "border-b border-[var(--hui-color-border-base-primary)] last:border-b-0"
          )}
        >
          <button
            ref={(node) => {
              buttonRefs.current[index] = node
            }}
            type="button"
            data-slot="prompt-suggestion"
            disabled={disabled}
            tabIndex={index === tabIndexFor ? 0 : -1}
            onFocus={() => setActiveIndex(index)}
            onClick={() => onSelect({ ...suggestion, prompt: suggestion.prompt ?? suggestion.label })}
            className={cn(
              "group/suggestion flex min-w-0 cursor-pointer items-center gap-[var(--hui-space-3)] text-start [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50",
              regularText,
              isGrid
                ? "relative h-full min-h-24 w-full flex-col items-start justify-between gap-4 rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] p-4 shadow-[var(--hui-shadow-feather)] not-disabled:hover:border-[var(--hui-color-border-base-tertiary)] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]"
                : isList
                  ? "min-h-12 w-full gap-3 rounded-[var(--hui-radius-2)] border-0 bg-transparent px-3 py-2.5 not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]"
                  : "min-h-10 max-w-full rounded-full border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] px-[var(--hui-space-5)] py-2 motion-safe:not-disabled:active:scale-[0.98] not-disabled:hover:border-[var(--hui-color-border-base-tertiary)] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
              isGrid && (triplet
                ? "@max-[30rem]/starters:min-h-12 @max-[30rem]/starters:flex-row @max-[30rem]/starters:items-center @max-[30rem]/starters:justify-start @max-[30rem]/starters:gap-3 @max-[30rem]/starters:p-3 @max-[30rem]/starters:pe-9"
                : "@max-[22rem]/starters:min-h-20 @max-[22rem]/starters:gap-2 @max-[22rem]/starters:p-3 @max-[17.625rem]/starters:min-h-11 @max-[17.625rem]/starters:flex-row @max-[17.625rem]/starters:items-center @max-[17.625rem]/starters:justify-start @max-[17.625rem]/starters:pe-9"),
              suggestion.icon && !isList && !isGrid && "ps-[var(--hui-space-4)]"
            )}
          >
            {suggestion.icon && (
              <span
                aria-hidden="true"
                className={cn(
                  "flex shrink-0 text-[var(--hui-color-foreground-base-secondary)]",
                  isGrid ? "[&_svg]:size-5" : "[&_svg]:size-[17px]"
                )}
              >
                {suggestion.icon}
              </span>
            )}
            <span
              className={cn(
                "min-w-0",
                layout === "scroll" ? "whitespace-nowrap" : "[overflow-wrap:anywhere]",
                isGrid && "text-pretty [font-size:15px] [letter-spacing:-0.015em]",
                isGrid && !suggestion.icon && "pe-5"
              )}
            >
              {suggestion.label}
            </span>
            {(isList || isGrid) && (
              <ArrowUpRightIcon
                aria-hidden="true"
                className={cn(
                  "ms-auto size-4 shrink-0 text-[var(--hui-color-foreground-base-tertiary)] group-hover/suggestion:text-[var(--hui-color-foreground-base-primary)] group-focus-visible/suggestion:text-[var(--hui-color-foreground-base-primary)]",
                isGrid && "absolute end-4 top-4",
                isGrid && (triplet
                  ? "@max-[30rem]/starters:top-1/2 @max-[30rem]/starters:-translate-y-1/2"
                  : "@max-[22rem]/starters:end-3 @max-[22rem]/starters:top-3 @max-[17.625rem]/starters:top-1/2 @max-[17.625rem]/starters:-translate-y-1/2")
                )}
              />
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

export { PromptSuggestions }
