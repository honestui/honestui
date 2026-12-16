"use client"

import * as React from "react"
import {
  ArrowDown as ArrowDownIcon,
  CircleDashed as QueuedIcon,
  Sparkles as GeneratedIcon,
  ArrowUp as ArrowUpIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
  CircleAlert as CircleAlertIcon,
  LoaderCircle as LoaderCircleIcon,
} from "honestui/icons"

import { cn } from "../../lib/utils.js"
import { Button } from "../../components/ui/button.js"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table.js"

// The frame is drawn here rather than by a Table variant, so the component
// keeps it when Table is installed from Honest UI. Let long identifiers wrap
// before they force neighboring columns out of view.
const tableFrame =
  "overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)] [&_th]:h-10 [&_th]:text-[var(--hui-color-foreground-base-secondary)]! [&_th]:[font-size:13px] [&_th]:[font-weight:var(--hui-font-weight-medium)] [&_td]:h-[52px] [&_td]:text-[var(--hui-color-foreground-base-primary)] [&_td]:[overflow-wrap:anywhere] [&_tbody>tr:last-child>td]:border-b-0"

export type RecordsTableColumn = {
  id: string
  header: string
  /** "end" right-aligns a numeric column, so place values line up. */
  align?: "start" | "end"
  /** False for a column of controls, such as row checkboxes, that sorting would not order. */
  sortable?: boolean
  /** Marks a column whose cells an agent fills in. */
  isGenerated?: boolean
  /** Shown in place of `header` in a column that doesn't sort, such as a select-all checkbox. */
  headerContent?: React.ReactNode
}

export type GeneratedCell =
  | { status: "queued" }
  | { status: "running" }
  | { status: "done"; value: React.ReactNode }
  | { status: "error"; message?: string }

export type RecordsTableRow = {
  id: string
  /** Names the row in button labels, such as the record's title. */
  name: string
  /** The cell for each ordinary column `id`. */
  cells: Record<string, React.ReactNode>
  /** The state of each generated column `id`. A missing entry reads as queued. */
  generated?: Record<string, GeneratedCell>
}

export type RecordsTableLabels = {
  generated: string
  queued: string
  running: string
  failed: string
  retry: string
  retryCell: (column: string, row: string) => string
  progress: (done: number, total: number) => string
}

export const defaultRecordsTableLabels: RecordsTableLabels = {
  generated: "Generated",
  queued: "Queued",
  running: "Working…",
  failed: "Failed",
  retry: "Try again",
  retryCell: (column, row) => `Try again: ${column} for ${row}`,
  progress: (done, total) => `${done} of ${total} generated cells done`,
}

export type RecordsTableSort = {
  columnId: string
  direction: "ascending" | "descending"
}

export type RecordsTableProps = {
  /** Names the table for screen readers. */
  label: string
  columns: RecordsTableColumn[]
  /** In display order; sorting them is the caller's. */
  rows: RecordsTableRow[]
  /** The column rows are ordered by, shown in its header. */
  sort?: RecordsTableSort | null
  /** Passing it makes each header a button that asks to sort by its column. */
  onSortChange?: (columnId: string) => void
  /** Passing it shows Try again in every failed cell. */
  onRetry?: (rowId: string, columnId: string) => void
  labels?: Partial<RecordsTableLabels>
  /** Controls for the whole table, such as a filter or export, in the card above the columns. */
  toolbar?: React.ReactNode
  className?: string
}

/**
 * A column's alignment. Text that follows a figure column gets extra room
 * at its start, so "15.7" and "1991" don't read as one value.
 */
function cellAlign(columns: RecordsTableColumn[], index: number) {
  const column = columns[index]
  if (column.align === "end") return "text-end"
  return columns[index - 1]?.align === "end" ? "ps-[var(--hui-space-6)]" : undefined
}

/**
 * A column header that sorts by its column. The arrow shows the current order;
 * an unsorted column shows a faint two-way arrow at rest, so sorting is
 * findable without hovering, and a stronger one on hover and focus.
 */
function SortButton({
  label,
  direction,
  end,
  onClick,
}: {
  label: string
  direction?: "ascending" | "descending"
  end: boolean
  onClick: () => void
}) {
  const Icon = direction === "ascending" ? ArrowUpIcon : direction === "descending" ? ArrowDownIcon : ChevronsUpDownIcon
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        // Middle-aligned, so a header whose icon comes first (an end-aligned
        // column) sits on the same line as one whose label does.
        "group/sort -mx-[var(--hui-space-1)] inline-flex align-middle max-w-full cursor-pointer items-center gap-[var(--hui-space-1)] rounded-[var(--hui-radius-1)] px-[var(--hui-space-1)] text-inherit outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]",
        end && "flex-row-reverse"
      )}
    >
      <span>{label}</span>
      <Icon
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0",
          !direction &&
            "opacity-30 group-hover/sort:opacity-70 group-focus-visible/sort:opacity-70"
        )}
      />
    </button>
  )
}

/**
 * A table of records where some columns are filled in by an agent, cell by
 * cell. Each generated cell shows the state you pass for it: queued, running,
 * done with a value, or failed.
 */
function RecordsTable({
  label,
  columns,
  rows,
  sort,
  onSortChange,
  onRetry,
  labels: labelsProp,
  toolbar,
  className,
}: RecordsTableProps) {
  const labels = { ...defaultRecordsTableLabels, ...labelsProp }
  const generatedColumns = columns.filter((column) => column.isGenerated)
  const total = generatedColumns.length * rows.length
  const generatedMark = (
    <span className="inline-flex items-center gap-1 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-regular)]">
      <GeneratedIcon aria-hidden="true" className="size-3.5 shrink-0 text-[var(--hui-accent-11)]" />
      <span className="@max-[30rem]/records:sr-only">{labels.generated}</span>
    </span>
  )
  const done = rows.reduce(
    (count, row) =>
      count +
      generatedColumns.filter((column) => row.generated?.[column.id]?.status === "done").length,
    0
  )

  return (
    <div data-hui-ai="" data-slot="records-table" className={cn("@container/records flex w-full min-w-0 flex-col gap-3", className)}>
      {total > 0 && (
        // Above the table, next to the columns it counts, and announced as the
        // count changes so progress is heard without reading every cell. The
        // bar repeats the count for sighted readers, so it is hidden from
        // assistive technology.
        <div className="flex min-w-0 items-center gap-3">
          <p
            role="status"
            className="m-0 min-w-0 tabular-nums text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"
          >
            {labels.progress(done, total)}
          </p>
          <span
            aria-hidden="true"
            className="relative h-1.5 w-24 @max-[18rem]/records:w-12 shrink-0 overflow-hidden rounded-full bg-[var(--hui-neutral-4)]"
          >
            <span
              className="absolute inset-y-0 start-0 rounded-full bg-[var(--hui-accent-11)] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
              style={{ width: `${(done / total) * 100}%` }}
            />
          </span>
        </div>
      )}
      {/* The first and last cells clear the card's rounded corner, as the
          other cards inset their content. */}
      <div className={tableFrame}>
        {toolbar && (
          <div
            data-slot="records-table-toolbar"
            className="border-b-[length:var(--hui-border-width-surface)] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-3)]"
          >
            {toolbar}
          </div>
        )}
        <Table
          aria-label={label}
          className="[&_tr>*:first-child]:ps-4 [&_tr>*:last-child]:pe-4 @max-[24rem]/records:[&_tr>*]:px-2.5 @max-[18rem]/records:[&_tr>*]:px-2"
        >
          <TableHeader className="bg-[var(--hui-color-background-base-secondary)]">
            <TableRow>
              {columns.map((column, index) => (
                <TableHead
                  key={column.id}
                  data-column={column.id}
                  scope="col"
                  aria-sort={
                    onSortChange && column.sortable !== false
                      ? sort?.columnId === column.id
                        ? sort.direction
                        : "none"
                      : undefined
                  }
                  className={cellAlign(columns, index)}
                >
                  {onSortChange && column.sortable !== false ? (
                    <span className={column.isGenerated ? "inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-1" : "contents"}>
                      <SortButton
                        label={column.header}
                        direction={sort?.columnId === column.id ? sort.direction : undefined}
                        end={column.align === "end"}
                        onClick={() => onSortChange(column.id)}
                      />
                      {column.isGenerated && generatedMark}
                    </span>
                  ) : column.isGenerated ? (
                    <span className="inline-flex items-center gap-x-1.5 gap-y-1">
                      <span>{column.header}</span>
                      {generatedMark}
                    </span>
                  ) : (
                    column.headerContent ?? column.header
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column, index) => (
                  <TableCell
                    key={column.id}
                    data-column={column.id}
                    data-generated={column.isGenerated ? "" : undefined}
                    className={cellAlign(columns, index)}
                  >
                    {column.isGenerated ? (
                      <GeneratedCellContent
                        cell={row.generated?.[column.id] ?? { status: "queued" }}
                        labels={labels}
                        retryLabel={labels.retryCell(column.header, row.name)}
                        onRetry={onRetry ? () => onRetry(row.id, column.id) : undefined}
                      />
                    ) : (
                      row.cells[column.id]
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function GeneratedCellContent({
  cell,
  labels,
  retryLabel,
  onRetry,
}: {
  cell: GeneratedCell
  labels: RecordsTableLabels
  retryLabel: string
  onRetry?: () => void
}) {
  if (cell.status === "done") return <>{cell.value}</>

  if (cell.status === "error") {
    return (
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">
        <CircleAlertIcon strokeWidth={1.5} strokeLinecap="round"
          aria-hidden="true"
          className="size-4 shrink-0 text-[var(--hui-color-foreground-danger-primary)]"
        />
        <span className="min-w-0 break-words text-[var(--hui-color-foreground-danger-primary)]">{cell.message ?? labels.failed}</span>
        {onRetry && (
          // The negative block margin keeps the 24px button inside the 20px
          // line, so a failed cell does not make its row taller.
          <Button
            variant="outline"
            size="xs"
            aria-label={retryLabel}
            onClick={onRetry}
            className="-my-[var(--hui-space-1)] ms-[var(--hui-space-1)]"
          >
            {labels.retry}
          </Button>
        )}
      </span>
    )
  }

  // Working is louder than Queued, so the cell that is running stands out.
  return cell.status === "running" ? (
    <span className="flex items-center gap-1.5 text-[var(--hui-color-foreground-base-primary)]">
      <LoaderCircleIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-[var(--hui-accent-11)] motion-safe:animate-spin"
      />
      {labels.running}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-[var(--hui-color-foreground-base-secondary)]">
      <QueuedIcon aria-hidden="true" className="size-4 shrink-0" />
      {labels.queued}
    </span>
  )
}

export { RecordsTable }
