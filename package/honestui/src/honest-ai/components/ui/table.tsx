import * as React from "react"
import type { ComponentPropsWithoutRef } from "react"
import {
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"

function Table({
  className,
  containerClassName,
  containerTabIndex = 0,
  striped = false,
  ...props
}: ComponentPropsWithoutRef<"table"> & {
  /** Tint every other body row. Helps in wide tables without row actions. */
  striped?: boolean
  /**
   * Classes for the scrolling wrapper. The header sticks to it, so limit its
   * height, or pass `overflow-visible` to stick to the page instead.
   */
  containerClassName?: string
  /** Set to -1 when another element handles keyboard scrolling. */
  containerTabIndex?: 0 | -1
}) {
  return (
    <div
      data-slot="table-container"
      tabIndex={containerTabIndex}
      className={cn("relative w-full min-w-0 overflow-x-auto focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2", containerClassName)}
    >
      {/* Separate borders travel with sticky headers and pinned columns.
          Keep tabular figures on numeric cells to avoid widening ordinary text. */}
      <table
        data-slot="table"
        className={cn(
          "w-full caption-bottom border-separate border-spacing-0 overflow-visible text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
          striped &&
            "[&>[data-slot=table-body]>tr:nth-child(even)]:[--table-row-background:var(--hui-color-background-base-secondary)]",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: ComponentPropsWithoutRef<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "sticky top-0 z-2 m-0 bg-[var(--hui-color-background-base-secondary)] [&>tr]:bg-inherit",
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: ComponentPropsWithoutRef<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&>tr:last-child>*]:border-b-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: ComponentPropsWithoutRef<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-[var(--hui-color-background-base-secondary)] [&>tr]:bg-inherit [&>tr:last-child>*]:border-b-0 [&>tr:first-child>*]:border-t [&>tr:first-child>*]:border-[var(--hui-color-border-base-primary)] [&>tr>*]:text-[var(--hui-color-foreground-base-primary)] [&>tr>*]:[font-weight:var(--hui-font-weight-semibold)]",
        className
      )}
      {...props}
    />
  )
}

function TableRow({
  className,
  ...props
}: ComponentPropsWithoutRef<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "h-[var(--hui-density-row-min-height,auto)] bg-[var(--table-row-background,var(--hui-color-background-base-primary))] motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out)] in-data-[slot=table-body]:hover:bg-[var(--hui-color-background-base-primary-hover)] data-[state=selected]:bg-[var(--hui-color-background-row-selected,var(--hui-color-background-accent-primary))] data-[state=selected]:hover:bg-[color-mix(in_oklab,var(--hui-accent-9)_12%,var(--hui-color-background-base-primary))] data-[state=selected]:[&>:first-child]:shadow-[inset_3px_0_var(--hui-color-background-accent-emphasis)] rtl:data-[state=selected]:[&>:first-child]:shadow-[inset_-3px_0_var(--hui-color-background-accent-emphasis)]",
        className
      )}
      {...props}
    />
  )
}

type TableSortDirection = "asc" | "desc"

type TableCellPin = {
  /** Keep the column in view while the table scrolls sideways. */
  pinned?: "start" | "end"
}

function pinnedClassName(pinned: TableCellPin["pinned"]) {
  return cn(
    pinned &&
      "sticky z-1 bg-clip-padding after:pointer-events-none after:absolute after:inset-y-0 after:border-[var(--hui-color-border-base-secondary)] after:content-['']",
    pinned === "start" && "start-0 after:end-0 after:border-e-[0.5px]",
    pinned === "end" && "end-0 after:start-0 after:border-s-[0.5px]"
  )
}

function TableHead({
  className,
  children,
  pinned,
  sort,
  onSort,
  ...props
}: ComponentPropsWithoutRef<"th"> &
  TableCellPin & {
    /** The current direction, or `false` when another column is sorted. */
    sort?: TableSortDirection | false
    /** Turns the heading into a sort button and receives the next direction. */
    onSort?: (direction: TableSortDirection) => void
  }) {
  const SortIcon =
    sort === "asc" ? ArrowUpIcon : sort === "desc" ? ArrowDownIcon : ChevronsUpDownIcon

  return (
    <th
      data-slot="table-head"
      aria-sort={
        sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined
      }
      className={cn(
        "border-b-[0.5px] border-[var(--hui-color-border-base-primary)] bg-inherit px-[var(--hui-density-cell-padding-inline,var(--hui-space-4))] py-[var(--hui-density-header-padding-block,10px)] text-start align-middle text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-style:normal] [font-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-small)] [&[scope=row]]:[font-size:var(--hui-font-size-table-row-head,var(--hui-font-size-small))] [&[scope=row]]:[line-height:var(--hui-line-height-table-row-head,var(--hui-line-height-small))]",
        // Anchor the button's hit area to the heading. A pinned cell already
        // establishes its own positioning context.
        !pinned && "has-[>[data-slot=table-sort]]:relative",
        "has-[>[data-slot=table-sort]:hover]:bg-[var(--hui-color-background-neutral-secondary)] motion-safe:transition-colors",
        pinnedClassName(pinned),
        className
      )}
      {...props}
    >
      {onSort ? (
        <button
          type="button"
          data-slot="table-sort"
          data-sorted={sort ? "" : undefined}
          onClick={() => onSort(sort === "asc" ? "desc" : "asc")}
          className="group/table-sort [.text-end_&]:flex-row-reverse -mx-1.5 -my-1 inline-flex cursor-pointer items-center gap-1 align-middle rounded-[var(--hui-radius-1)] border-0 bg-transparent px-1.5 py-1 text-inherit outline-none motion-safe:transition-colors [font:inherit] [letter-spacing:inherit] after:absolute after:inset-0 after:content-[''] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:after:[outline:var(--hui-focus-ring)] focus-visible:after:-outline-offset-2 data-sorted:text-[var(--hui-color-foreground-base-primary)]"
        >
          {children}
          <SortIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-tertiary)] group-hover/table-sort:text-[var(--hui-color-foreground-base-secondary)] group-data-sorted/table-sort:text-[var(--hui-accent-11)]"
          />
        </button>
      ) : (
        children
      )}
    </th>
  )
}

// The row's identifying cell (the first, or the one after a selection
// checkbox) is set in the primary text color so rows scan by name; the other
// cells stay secondary. The color goes through a variable so a text color
// passed in className still wins.
function TableCell({
  className,
  pinned,
  ...props
}: ComponentPropsWithoutRef<"td"> & TableCellPin) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "border-b-[0.5px] border-[var(--hui-color-border-base-primary)] bg-inherit px-[var(--hui-density-cell-padding-inline,var(--hui-space-4))] py-[var(--hui-density-cell-padding-block,var(--hui-space-4))] whitespace-normal [overflow-wrap:anywhere] text-[var(--table-cell-color,var(--hui-color-foreground-base-secondary))] in-data-[slot=table-body]:not-[[colspan]]:first:[--table-cell-weight:var(--hui-font-weight-control,var(--hui-font-weight-medium))] in-data-[slot=table-body]:not-[[colspan]]:first:[--table-cell-color:var(--hui-color-foreground-base-primary)] in-data-[slot=table-body]:[td:first-child:has([data-slot=checkbox])+&]:[--table-cell-color:var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [font-style:normal] [font-weight:var(--table-cell-weight,var(--hui-font-weight-value,400))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-regular)]",
        pinnedClassName(pinned),
        className
      )}
      {...props}
    />
  )
}

function TableSectionHeader({
  className,
  ...props
}: ComponentPropsWithoutRef<"tr">) {
  return (
    <tr
      data-slot="table-section-header"
      className={cn(
        "bg-[var(--hui-color-background-neutral-primary)] text-start [&>th]:bg-inherit [&>th]:border-b-[0.5px] [&>th]:border-[var(--hui-color-border-base-primary)] [&>th]:px-[var(--hui-density-cell-padding-inline,var(--hui-space-4))] [&>th]:py-[var(--hui-space-3)] [&>th]:text-[var(--hui-color-foreground-base-primary)] [&>th]:[font-size:var(--hui-font-size-small)] [&>th]:[font-style:normal] [&>th]:[font-weight:var(--hui-font-weight-semibold)] [&>th]:[letter-spacing:var(--hui-letter-spacing-control)] [&>th]:[line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: ComponentPropsWithoutRef<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "mt-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableSectionHeader,
  TableCell,
  TableCaption,
  type TableSortDirection,
}
