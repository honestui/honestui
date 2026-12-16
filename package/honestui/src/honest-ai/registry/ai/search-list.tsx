"use client"

import * as React from "react"
import { CornerDownLeft as ReturnIcon, Search as SearchIcon } from "honestui/icons"

import { cn } from "../../lib/utils.js"
import {
  Command,
  CommandContent,
  CommandEmpty,
  CommandInput,
  CommandItem,
} from "../../components/ui/command.js"

export type SearchListItem = {
  id: string
  /** Shown in the list and matched against what is typed. */
  label: string
  description?: string
  icon?: React.ReactNode
}

export type SearchListProps = {
  items: SearchListItem[]
  onSelect: (item: SearchListItem) => void
  /** Names the search field for screen readers. */
  label: string
  placeholder?: string
  /** Shown when nothing matches. */
  emptyMessage?: string
  className?: string
}

/**
 * A search field over a short list, such as saved prompts or recent threads.
 * It is the Honest UI Command, arranged for one flat list.
 */
function SearchList({
  items,
  onSelect,
  label,
  placeholder,
  emptyMessage = "No results. Try a different search.",
  className,
}: SearchListProps) {
  return (
    <div
      data-hui-ai=""
      data-slot="search-list"
      className={cn(
        "@container/results w-full min-w-0 overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[0_2px_5px_#00000006,0_6px_20px_#00000006]",
        // A hairline under the field separates what is typed from what matches.
        "[&_[data-slot=command-input-container]]:border-b [&_[data-slot=command-input-container]]:border-[var(--hui-color-border-base-primary)] [&_[data-slot=command-content]]:p-1.5",
        className
      )}
    >
      <Command>
        <CommandInput
          aria-label={label}
          // The list is always shown, and a combobox must say whether its list is open.
          aria-expanded
          placeholder={placeholder}
          leadingIcon={<SearchIcon className="size-[18px]" />}
          className="[font-size:max(var(--hui-entry-min-size,0px),15px)] [letter-spacing:var(--hui-letter-spacing-regular)] placeholder:text-[var(--hui-color-foreground-base-secondary)]"
        />
        <CommandContent>
          <CommandEmpty>{emptyMessage}</CommandEmpty>
          {items.map((item) => (
            <CommandItem
              key={item.id}
              value={item.label}
            leadingIcon={item.icon}
            trailingIcon={
              <ReturnIcon
                aria-hidden="true"
                className="size-3.5 opacity-0 group-data-highlighted/search:opacity-100"
              />
            }
              onClick={() => onSelect(item)}
            className="group/search min-h-11 items-center gap-2.5 rounded-[var(--hui-radius-2)] px-3 py-2.5 [line-height:var(--hui-line-height-regular)] data-highlighted:bg-[var(--hui-neutral-3)] data-highlighted:text-[var(--hui-color-foreground-base-primary)] [&>[data-slot=command-item-label]]:whitespace-normal"
            >
              <span className="flex min-w-0 flex-1 items-baseline justify-between gap-x-[var(--hui-space-4)] @max-[20rem]/results:flex-col">
                {/* Long labels wrap to two lines before truncating, so close matches stay comparable. */}
                <span title={item.label} className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">
                  {item.label}
                </span>
                {item.description && (
                  <span title={item.description} className="max-w-[40%] shrink-0 truncate text-[var(--hui-color-foreground-base-secondary)] @max-[20rem]/results:max-w-full [font-size:var(--hui-font-size-small)] [line-height:18px]">
                    {item.description}
                  </span>
                )}
              </span>
            </CommandItem>
          ))}
        </CommandContent>
      </Command>
    </div>
  )
}

export { SearchList }
