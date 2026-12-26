"use client"

import * as React from "react"
import type { Column, Table } from "@tanstack/react-table"
import {
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
  Ellipsis as EllipsisIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
} from "@/registry/default/ui/menu"

import {
  DataGridMenuTrigger,
  getDataGridColumnMeta,
  getDataGridColumnTitle,
  useDataGridContext,
} from "./data-grid-context"
import { moveDataGridColumn } from "./data-grid-utils"

function toggleColumnSorting<TData>(
  column: Column<TData, unknown>,
  multi: boolean,
) {
  const sorted = column.getIsSorted()
  if (!sorted) column.toggleSorting(false, multi)
  else if (sorted === "asc") column.toggleSorting(true, multi)
  else column.clearSorting()
}

// TanStack stores pinned order separately. Moving within one strip must
// leave the other strips and non-reorderable columns unchanged.
function moveTargets<TData>(columns: Column<TData, unknown>[], column: Column<TData, unknown>) {
  const side = column.getIsPinned()
  return columns.filter((item) =>
    item.getIsPinned() === side && getDataGridColumnMeta(item).reorderable !== false
  )
}

export function reorderGridColumn<TData>(
  table: Table<TData>,
  columns: Column<TData, unknown>[],
  source: string,
  target: Column<TData, unknown>,
) {
  const movableIds = moveTargets(columns, target).map((item) => item.id)
  if (!movableIds.includes(source) || !movableIds.includes(target.id)) return
  const side = target.getIsPinned()
  if (side) {
    table.setColumnPinning((current) => ({
      ...current,
      [side]: moveDataGridColumn(current[side] ?? [], source, target.id, movableIds),
    }))
  } else {
    const order = table.getAllLeafColumns().map((item) => item.id)
    table.setColumnOrder(moveDataGridColumn(order, source, target.id, movableIds))
  }
}

export function DataGridColumnHeader<TData>({
  column,
  renderedColumns,
  className,
  draggable,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  column: Column<TData, unknown>
  renderedColumns?: Column<TData, unknown>[]
  className?: string
  draggable?: boolean
  onDragStart?: React.DragEventHandler<HTMLDivElement>
  onDragOver?: React.DragEventHandler<HTMLDivElement>
  onDrop?: React.DragEventHandler<HTMLDivElement>
  onDragEnd?: React.DragEventHandler<HTMLDivElement>
}) {
  const {
    table,
    columnReorderEnabled,
    columnPinningEnabled,
    columnResizeEnabled,
  } = useDataGridContext<TData>()
  const title = getDataGridColumnTitle(column)
  const sorted = column.getIsSorted()
  const sortIndex = column.getSortIndex()
  const columns = moveTargets(renderedColumns ?? table.getVisibleLeafColumns(), column)
  const alignment = getDataGridColumnMeta(column).align ?? "left"
  const header = table.getFlatHeaders().find((item) => item.column.id === column.id)
  const resizeHandler = header?.getResizeHandler()
  const minSize = column.columnDef.minSize ?? 40
  const maxSize = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER
  const currentSize = Math.round(column.getSize())
  const rtl = table.options.columnResizeDirection === "rtl"
  const visibleIndex = columns.findIndex((item) => item.id === column.id)
  const canMove =
    columnReorderEnabled && getDataGridColumnMeta(column).reorderable !== false

  const move = (offset: -1 | 1) => {
    const target = columns[visibleIndex + offset]
    if (!target) return
    reorderGridColumn(table, columns, column.id, target)
  }

  return (
    <div
      data-slot="data-grid-column-header"
      className={cn("flex min-w-0 items-center", className)}
    >
      <div
        data-slot="data-grid-column-drag-region"
        draggable={draggable}
        className={cn(
          "relative flex min-w-0 flex-1 items-center gap-[var(--hui-space-1)]",
          alignment === "right" && "justify-end ps-[var(--hui-space-6)]",
          alignment === "center" && "justify-center px-[var(--hui-space-6)]",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      >
        {column.getCanSort() ? (
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "min-h-6 min-w-0 border-0 px-[var(--hui-space-2)] pointer-coarse:min-h-11 py-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)] no-underline hover:text-[var(--hui-color-foreground-base-primary)] hover:no-underline [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]",
              sorted && "text-[var(--hui-color-foreground-base-primary)]",
              alignment === "left" &&
                "-ms-[var(--hui-space-2)] justify-start",
              alignment === "center" && "justify-center",
              alignment === "right" &&
                "-me-[var(--hui-space-2)] ms-auto justify-end",
            )}
            aria-label={`Sort by ${title}`}
            onClick={(event) => toggleColumnSorting(column, event.shiftKey)}
          >
            <span className="truncate">{title}</span>
            {sorted === "asc" ? (
              <ArrowUpIcon aria-hidden className="size-3 text-[var(--hui-accent-11)]" />
            ) : sorted === "desc" ? (
              <ArrowDownIcon aria-hidden className="size-3 text-[var(--hui-accent-11)]" />
            ) : (
              <ChevronsUpDownIcon aria-hidden className="size-3 opacity-0 pointer-coarse:opacity-80 motion-safe:transition-opacity group-hover/header:opacity-60 group-focus-within/header:opacity-80" />
            )}
            {sortIndex > 0 && (
              <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-micro)]">
                {sortIndex + 1}
              </span>
            )}
          </Button>
        ) : (
          <span
            className={cn(
              "truncate",
              alignment === "center" && "mx-auto",
              alignment === "right" && "ms-auto",
            )}
          >
            {title}
          </span>
        )}

        <Menu>
          <DataGridMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn(
                  "opacity-0 pointer-coarse:opacity-100 focus-visible:opacity-100 group-hover/header:opacity-100 data-popup-open:opacity-100",
                  alignment === "left" && "ms-auto",
                  alignment === "center" && "absolute end-0",
                  alignment === "right" && "absolute start-0",
                )}
                aria-label={`Column options for ${title}`}
              />
            }
          >
            <EllipsisIcon aria-hidden />
          </DataGridMenuTrigger>
          {/* On short screens the option list scrolls before a menu item is highlighted. */}
          <MenuPopup sticky align="start" tabIndex={0}>
            {column.getCanSort() && (
              <>
                <MenuItem onClick={() => column.toggleSorting(false)}>Sort ascending</MenuItem>
                <MenuItem onClick={() => column.toggleSorting(true)}>Sort descending</MenuItem>
                {sorted && <MenuItem onClick={() => column.clearSorting()}>Clear sort</MenuItem>}
              </>
            )}
            {canMove && (
              <>
                <MenuSeparator />
                <MenuItem disabled={visibleIndex <= 0} onClick={() => move(-1)}>{rtl ? "Move right" : "Move left"}</MenuItem>
                <MenuItem disabled={visibleIndex >= columns.length - 1} onClick={() => move(1)}>{rtl ? "Move left" : "Move right"}</MenuItem>
              </>
            )}
            {columnPinningEnabled && column.getCanPin() && (
              <>
                <MenuSeparator />
                <MenuItem onClick={() => column.pin("left")}>{rtl ? "Pin right" : "Pin left"}</MenuItem>
                <MenuItem onClick={() => column.pin("right")}>{rtl ? "Pin left" : "Pin right"}</MenuItem>
                {column.getIsPinned() && <MenuItem onClick={() => column.pin(false)}>Unpin</MenuItem>}
              </>
            )}
            {(column.getCanHide() || (columnResizeEnabled && column.getCanResize())) && <MenuSeparator />}
            {columnResizeEnabled && column.getCanResize() && (
              <MenuItem onClick={() => column.resetSize()}>Reset width</MenuItem>
            )}
            {column.getCanHide() && (
              <MenuItem onClick={() => column.toggleVisibility(false)}>Hide column</MenuItem>
            )}
          </MenuPopup>
        </Menu>
      </div>

      {columnResizeEnabled && column.getCanResize() && (
        <span
          role="separator"
          draggable={false}
          aria-label={`Resize ${title} column`}
          aria-orientation="vertical"
          aria-valuemin={minSize}
          aria-valuemax={maxSize}
          aria-valuenow={currentSize}
          aria-valuetext={`${currentSize} pixels`}
          tabIndex={0}
          data-slot="data-grid-resize-handle"
          className="absolute inset-y-0 end-0 z-2 w-2 cursor-col-resize touch-none select-none after:absolute after:inset-y-0 after:end-0 after:w-px after:bg-transparent hover:after:bg-[var(--hui-color-border-base-focus)] focus-visible:outline-none focus-visible:after:w-0.5 focus-visible:after:bg-[var(--hui-color-border-accent-emphasis)] data-[resizing=true]:after:bg-[var(--hui-color-border-accent-emphasis)] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight]"
          data-resizing={column.getIsResizing() ? "true" : undefined}
          onDoubleClick={() => column.resetSize()}
          onDragStart={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          onMouseDown={(event) => {
            event.stopPropagation()
            resizeHandler?.(event)
          }}
          onTouchStart={(event) => {
            event.stopPropagation()
            resizeHandler?.(event)
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
            event.preventDefault()
            const direction = (event.key === "ArrowRight") !== rtl ? 8 : -8
            table.setColumnSizing((current) => ({
              ...current,
              [column.id]: Math.min(
                maxSize,
                Math.max(
                  minSize,
                  column.getSize() + direction,
                ),
              ),
            }))
          }}
        />
      )}
    </div>
  )
}
