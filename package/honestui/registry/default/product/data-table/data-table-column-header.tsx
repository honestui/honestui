"use client"

import * as React from "react"
import type { Column } from "@tanstack/react-table"
import {
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.ComponentProps<"div"> {
  column: Column<TData, TValue>
  title: string
}

function toggleDataTableColumnSorting<TData, TValue>(
  column: Column<TData, TValue>,
) {
  const sorted = column.getIsSorted()

  if (!sorted) {
    column.toggleSorting(false)
  } else if (sorted === "asc") {
    column.toggleSorting(true)
  } else {
    column.clearSorting()
  }
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className,
  ...props
}: DataTableColumnHeaderProps<TData, TValue>) {
  const sorted = column.getIsSorted()

  return (
    <div className={cn("flex items-center gap-[var(--hui-space-1)]", className)} {...props}>
      <Button
        variant="ghost"
        size="sm"
        data-sorted={sorted ? "" : undefined}
        className="group/sort -ms-[var(--hui-space-2)] h-auto border-0 px-[var(--hui-space-2)] py-[var(--hui-space-1)] font-medium [font-size:var(--hui-font-size-small)] text-[var(--hui-color-foreground-base-secondary)] data-sorted:text-[var(--hui-color-foreground-base-primary)]"
        aria-label={`Sort by ${title}`}
        onClick={() => toggleDataTableColumnSorting(column)}
      >
        <span>{title}</span>
        {sorted === "asc" ? (
          <ArrowUpIcon aria-hidden className="size-3 text-[var(--hui-accent-11)]" />
        ) : sorted === "desc" ? (
          <ArrowDownIcon aria-hidden className="size-3 text-[var(--hui-accent-11)]" />
        ) : (
          <ChevronsUpDownIcon
            aria-hidden
            className="size-3 opacity-0 pointer-coarse:opacity-80 motion-safe:transition-opacity group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60"
          />
        )}
      </Button>
    </div>
  )
}
