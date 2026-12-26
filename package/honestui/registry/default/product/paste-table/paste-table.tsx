"use client"

import * as React from "react"
import {
  LoaderCircle as LoaderCircleIcon,
  ClipboardPaste,
  Undo2,
  TriangleAlert as TriangleAlertIcon,
  X as CloseIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"
import { Switch } from "@/registry/default/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"
import { Textarea } from "@/registry/default/ui/textarea"

import type {
  PasteTableCellResult,
  PasteTableColumn,
  PasteTableLabels,
  PasteTableMapping,
  PasteTableRowResult,
  PasteTableSourceRow,
} from "./paste-table-types"
import {
  defaultPasteTableLabels,
  evaluateRows,
  getMissingColumns,
  mapColumnsByPosition,
  matchColumns,
  parseClipboardTable,
} from "./paste-table-utils"

export type {
  PasteTableCellResult,
  PasteTableColumn,
  PasteTableDateColumn,
  PasteTableDateOrder,
  PasteTableDecimalSeparator,
  PasteTableLabels,
  PasteTableMapping,
  PasteTableNumberColumn,
  PasteTableParseResult,
  PasteTableRowResult,
  PasteTableSourceRow,
  PasteTableTextColumn,
  PasteTableValidateContext,
} from "./paste-table-types"
export {
  defaultPasteTableLabels,
  evaluateRows,
  getMissingColumns,
  matchColumns,
  parseClipboardTable,
  parseDateCell,
  parseNumberCell,
} from "./paste-table-utils"

const bodyText =
  "[font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"
/** Table headings default to the tertiary text color, which is too faint for 12px text. */
const headText = "text-[var(--hui-color-foreground-base-secondary)]"
/** The danger color is 3.8:1 on the base background: enough for an icon, too faint for small text. */
const dangerText = "text-[var(--hui-color-foreground-danger-primary)]"
/** Filled buttons lose their fill in forced colors, so they get an edge instead. */
const forcedColorsBorder = "forced-colors:border forced-colors:border-[ButtonText]"

const regularText =
  "[font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]"
/** Cell padding that lands a single 20px line in a 40px row. */
const cellPad = "px-[var(--hui-space-4)] py-[calc(var(--hui-space-3)+var(--hui-space-1))]"

/** Rows rendered at first, and added by each press of "Show more rows". */
const ROW_PAGE = 50

type PasteSession = {
  /** Every pasted row, including the header row when there is one. */
  rows: PasteTableSourceRow[]
  hasHeaderRow: boolean
  mapping: PasteTableMapping
}

/** Reads a parsed table: a first row that names any field is taken as the header row. */
function createSession(table: string[][], columns: PasteTableColumn[]): PasteSession {
  const headerMapping = matchColumns(table[0] ?? [], columns)
  const hasHeaderRow = headerMapping.some((key) => key !== null)
  return {
    rows: table.map((cells, id) => ({ id, cells })),
    hasHeaderRow,
    mapping: hasHeaderRow ? headerMapping : mapColumnsByPosition(table[0]?.length ?? 0, columns),
  }
}

type CellAddress = { rowId: number; column: number }

function cellKey({ rowId, column }: CellAddress) {
  return `${rowId}:${column}`
}

function displayValue(cell: PasteTableCellResult): string {
  if (cell.error) return cell.raw
  // Show the value that will be imported, so "3/4/2026" is seen as the date it was read as.
  return typeof cell.value === "string" || typeof cell.value === "number"
    ? String(cell.value)
    : cell.raw
}

export type PasteTableProps = Omit<React.ComponentProps<"section">, "onPaste"> & {
  /** The fields a pasted column can be mapped to. Define them outside the component. */
  columns: PasteTableColumn[]
  /**
   * Receives the valid rows when Import is pressed. Return a promise to keep
   * the rows on screen until it settles; a rejection leaves them in place.
   */
  onImport: (rows: Record<string, unknown>[]) => void | Promise<void>
  /** Character between cells. Spreadsheets copy with tabs. */
  delimiter?: string
  /** A paste with more data rows than this is refused with a message. */
  maxRows?: number
  /**
   * Rows to open the review step with, as if they had been pasted. Read once on
   * mount: change the component's `key` to load different rows. Useful after a
   * step such as CSV Column Mapper, whose `table` puts field labels in the first row.
   */
  defaultRows?: string[][] | undefined
  disabled?: boolean
  labels?: Partial<PasteTableLabels> | undefined
}

function PasteTable({
  columns,
  onImport,
  delimiter = "\t",
  maxRows = 1000,
  defaultRows,
  disabled = false,
  labels: labelsProp,
  className,
  ...props
}: PasteTableProps) {
  const labels = React.useMemo(() => ({ ...defaultPasteTableLabels, ...labelsProp }), [labelsProp])

  const [session, setSession] = React.useState<PasteSession | null>(() =>
    defaultRows && defaultRows.length > 0 ? createSession(defaultRows, columns) : null
  )
  const [removals, setRemovals] = React.useState<PasteTableSourceRow[][]>([])
  const [draft, setDraft] = React.useState("")
  const pasteErrorId = React.useId()
  const [pasteError, setPasteError] = React.useState<string | null>(null)
  const [importedCount, setImportedCount] = React.useState<number | null>(null)
  const [visibleCount, setVisibleCount] = React.useState(ROW_PAGE)
  const [editing, setEditing] = React.useState<CellAddress | null>(null)
  const [importState, setImportState] = React.useState<
    { status: "idle" | "blocked" | "importing" } | { status: "failed"; reason: string | undefined }
  >({ status: "idle" })

  const rootRef = React.useRef<HTMLElement>(null)
  /** A `data-focus` target to move to once the render that produces it has committed. */
  const [focusRequest, setFocusRequest] = React.useState<{ target: string } | null>(null)
  const requestFocus = (target: string) => setFocusRequest({ target })
  const lastProblem = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (!focusRequest) return
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-focus="${focusRequest.target}"]`)
      ?.focus()
  }, [focusRequest])

  const dataRows = React.useMemo(
    () => (session ? session.rows.slice(session.hasHeaderRow ? 1 : 0) : []),
    [session]
  )
  const results = React.useMemo(
    () => (session ? evaluateRows(dataRows, session.mapping, columns, labels) : []),
    [session, dataRows, columns, labels]
  )
  const missingColumns = React.useMemo(
    () => (session ? getMissingColumns(session.mapping, columns) : []),
    [session, columns]
  )

  const problemCells = React.useMemo(
    () =>
      results.flatMap((row) =>
        row.cells.flatMap((cell, column) => (cell?.error ? [{ rowId: row.id, column }] : []))
      ),
    [results]
  )
  const problemRowCount = results.filter((row) => !row.isValid).length
  const hasProblems = missingColumns.length > 0 || problemCells.length > 0
  const isImporting = importState.status === "importing"
  const isLocked = disabled || isImporting

  function readText(text: string) {
    const table = parseClipboardTable(text, delimiter)
    if (table.length === 0) {
      setPasteError(labels.emptyPaste)
      return
    }

    const next = createSession(table, columns)
    const rowCount = next.rows.length - (next.hasHeaderRow ? 1 : 0)
    if (rowCount > maxRows) {
      setPasteError(labels.tooManyRows({ rows: rowCount, maxRows }))
      return
    }

    setSession(next)
    setDraft("")
    setPasteError(null)
    setImportedCount(null)
    setVisibleCount(ROW_PAGE)
    setImportState({ status: "idle" })
    // The paste field is about to unmount, so move focus to the result of the paste.
    requestFocus("summary")
  }

  function closeSession(imported: number | null) {
    setRemovals([])
    setSession(null)
    setEditing(null)
    setImportedCount(imported)
    setImportState({ status: "idle" })
    lastProblem.current = null
    requestFocus("paste")
  }

  function updateSession(update: (current: PasteSession) => PasteSession) {
    setSession((current) => (current ? update(current) : current))
    setImportState({ status: "idle" })
  }

  function setHeaderRow(hasHeaderRow: boolean) {
    setRemovals([])
    updateSession((current) => {
      if (!hasHeaderRow) return { ...current, hasHeaderRow }
      // Headers that match a field take it; other columns keep the choice already made.
      const matched = matchColumns(current.rows[0]?.cells ?? [], columns)
      const taken = new Set(matched)
      return {
        ...current,
        hasHeaderRow,
        mapping: matched.map((key, index) => {
          const previous = current.mapping[index]
          return key ?? (previous !== null && !taken.has(previous) ? previous : null)
        }),
      }
    })
  }

  function mapColumn(column: number, key: string | null) {
    updateSession((current) => ({
      ...current,
      // A field holds one column, so choosing it here releases it from any other column.
      mapping: current.mapping.map((existing, index) =>
        index === column ? key : existing === key ? null : existing
      ),
    }))
  }

  function commitCell(address: CellAddress, value: string) {
    updateSession((current) => ({
      ...current,
      rows: current.rows.map((row) =>
        row.id === address.rowId
          ? { ...row, cells: row.cells.map((cell, index) => (index === address.column ? value : cell)) }
          : row
      ),
    }))
  }

  function restoreRows() {
    const removed = removals.at(-1)
    if (!removed) return
    // Row ids are the original clipboard offsets. Preserve edits made after removal.
    updateSession((current) => ({
      ...current,
      rows: [...current.rows, ...removed].sort((a, b) => a.id - b.id),
    }))
    setRemovals((history) => history.slice(0, -1))
    requestFocus("summary")
  }

  function removeRows(ids: Set<number>) {
    if (!session) return
    const batch = session.rows.filter((row) => ids.has(row.id))
    if (!batch.length) return
    setRemovals((history) => [...history, batch])
    updateSession((current) => ({ ...current, rows: current.rows.filter((row) => !ids.has(row.id)) }))
    requestFocus("summary")
  }

  function focusNextProblem() {
    if (missingColumns.length > 0) {
      requestFocus("problems")
    } else if (problemCells.length > 0) {
      const keys = problemCells.map(cellKey)
      const next = keys[(keys.indexOf(lastProblem.current ?? "") + 1) % keys.length]
      const rowIndex = results.findIndex((row) => row.id === Number(next.split(":")[0]))
      lastProblem.current = next
      setVisibleCount((count) => Math.max(count, rowIndex + 1))
      requestFocus(next)
    }
  }

  async function runImport() {
    if (isLocked || results.length === 0) return
    if (hasProblems) {
      setImportState({ status: "blocked" })
      focusNextProblem()
      return
    }

    setImportState({ status: "importing" })
    try {
      await onImport(results.map((row) => row.values))
      closeSession(results.length)
    } catch (error) {
      setImportState({
        status: "failed",
        reason: error instanceof Error && error.message ? error.message : undefined,
      })
      requestFocus("summary")
    }
  }

  return (
    <section
      ref={rootRef}
      data-slot="paste-table-root"
      data-step={session ? "review" : "paste"}
      className={cn("@container flex w-full min-w-0 flex-col gap-[var(--hui-space-3)]", className)}
      {...props}
    >
      {session ? (
        <div
          data-slot="paste-table-surface"
          className="flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-4)] shadow-[var(--hui-shadow-soft)] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-panel)]"
        >
          <ReviewHeader
            labels={labels}
            rowCount={results.length}
            missingColumnCount={missingColumns.length}
            problemRowCount={problemRowCount}
            problemCellCount={problemCells.length}
            hasHeaderRow={session.hasHeaderRow}
            onHeaderRowChange={setHeaderRow}
            disabled={isLocked}
          />

          {(missingColumns.length > 0 || importState.status === "blocked" || importState.status === "failed") && (
            <div
              data-slot="paste-table-problems"
              data-focus="problems"
              role="alert"
              tabIndex={-1}
              className={cn(
                "flex items-start gap-[var(--hui-space-3)] border-b-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-primary)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:[outline-offset:-2px]",
                bodyText
              )}
            >
              <TriangleAlertIcon aria-hidden="true" className={cn("mt-0.5 size-3.5 shrink-0", dangerText)} />
              <ul className="m-0 flex min-w-0 list-none flex-col gap-[var(--hui-space-1)] p-0">
                {importState.status === "failed" && <li>{labels.importFailed(importState.reason)}</li>}
                {importState.status === "blocked" && missingColumns.length === 0 && (
                  <li>{labels.importBlocked}</li>
                )}
                {missingColumns.map((label) => (
                  <li key={label}>{labels.missingColumn(label)}</li>
                ))}
              </ul>
            </div>
          )}

          <div
            data-slot="paste-table-preview"
            className="w-full min-w-0"
          >
            <Table
              containerClassName="scroll-ps-14"
              onFocus={(event) => {
                // Native Tab scrolling can leave a focused field under the pinned
                // row label. Ignore select options rendered outside the table.
                if (event.currentTarget.contains(event.target)) {
                  event.target.scrollIntoView({ block: "nearest", inline: "nearest" })
                }
              }}
            >
              <TableHeader className="static bg-[var(--hui-color-background-base-secondary)]">
                <TableRow className="bg-[var(--hui-color-background-base-secondary)]">
                  <TableHead
                    scope="col"
                    className={cn(
                      "sticky start-0 z-10 w-px bg-inherit whitespace-nowrap py-[var(--hui-space-4)] ps-[var(--hui-space-5)] pe-[var(--hui-space-2)] align-bottom tabular-nums",
                      headText,
                      bodyText
                    )}
                  >
                    {labels.rowHeading}
                  </TableHead>
                  {session.mapping.map((key, column) => {
                    const pastedName = session.hasHeaderRow ? session.rows[0]?.cells[column] : ""
                    const name = pastedName || labels.columnName(column + 1)
                    return (
                      <TableHead
                        key={column}
                        scope="col"
                        className={cn(
                          "min-w-28 px-[var(--hui-space-3)] py-[var(--hui-space-4)] align-top",
                          headText,
                          bodyText
                        )}
                      >
                        <span className="flex flex-col gap-[var(--hui-space-2)]">
                          <span className="truncate px-[var(--hui-space-2)] [font-weight:var(--hui-font-weight-regular)]" title={name}>
                            {name}
                          </span>
                          <ColumnSelect
                            label={labels.mapColumn(name)}
                            skipLabel={labels.skipColumn}
                            columns={columns}
                            value={key}
                            onValueChange={(next) => mapColumn(column, next)}
                            disabled={isLocked}
                          />
                        </span>
                      </TableHead>
                    )
                  })}
                  <TableHead scope="col" className="w-px pe-[var(--hui-space-4)]">
                    <span className="sr-only">{labels.actionsHeading}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={session.mapping.length + 2}
                      className={cn("py-[var(--hui-space-9)] text-center text-[var(--hui-color-foreground-base-secondary)]", bodyText)}
                    >
                      {labels.noRows}
                    </TableCell>
                  </TableRow>
                )}
                {results.slice(0, visibleCount).map((row, rowIndex) => (
                  <PreviewRow
                    key={row.id}
                    row={row}
                    rowNumber={rowIndex + 1}
                    source={dataRows[rowIndex]}
                    mapping={session.mapping}
                    columns={columns}
                    labels={labels}
                    editing={editing?.rowId === row.id ? editing.column : null}
                    disabled={isLocked}
                    onEdit={(column) => setEditing({ rowId: row.id, column })}
                    onCommit={(column, value, returnFocus) => {
                      const address = { rowId: row.id, column }
                      if (value !== null) commitCell(address, value)
                      if (returnFocus) requestFocus(cellKey(address))
                      setEditing(null)
                    }}
                    onRemove={() => removeRows(new Set([row.id]))}
                  />
                ))}
              </TableBody>
            </Table>
          </div>

          {results.length > visibleCount && (
            <Button
              variant="ghost"
              size="sm"
              className="mx-[var(--hui-space-4)] my-[var(--hui-space-3)] self-start"
              onClick={() => setVisibleCount((count) => count + ROW_PAGE)}
            >
              {labels.showMoreRows(Math.min(ROW_PAGE, results.length - visibleCount))}
            </Button>
          )}

          <div
            data-slot="paste-table-actions"
            className="pointer-coarse:[&_button]:min-h-[44px] pointer-coarse:[&_button]:after:hidden flex flex-wrap items-center justify-between gap-[var(--hui-space-2)] bg-[var(--hui-color-background-base-secondary)] border-t-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-4)]"
          >
            <div className="flex flex-wrap items-center gap-1">
              <Button
                variant="ghost"
                className="-ms-[var(--hui-space-3)]"
                size="sm"
                disabled={isLocked}
                onClick={() => closeSession(null)}
              >
                {labels.discard}
              </Button>
              {removals.length > 0 && (
                <Button size="sm" variant="secondary" disabled={isLocked} onClick={restoreRows}>
                  <Undo2 aria-hidden="true" className="size-3.5" />
                  {labels.undoRemoval}
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-[var(--hui-space-2)]">
              {problemCells.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className={forcedColorsBorder}
                  disabled={isLocked}
                  onClick={() =>
                    removeRows(new Set(results.filter((row) => !row.isValid).map((row) => row.id)))
                  }
                >
                  {labels.removeProblemRows(problemRowCount)}
                </Button>
              )}
              {hasProblems && (
                <Button
                  size="sm"
                  className={forcedColorsBorder}
                  disabled={isLocked}
                  onClick={focusNextProblem}
                >
                  {labels.nextProblem}
                </Button>
              )}
              <Button
                variant={hasProblems ? "outline" : "default"}
                size="sm"
                className={forcedColorsBorder}
                disabled={isLocked || results.length === 0}
                onClick={runImport}
              >
                {isImporting && (
                  <LoaderCircleIcon aria-hidden="true" className="size-3.5 motion-safe:animate-spin" />
                )}
                {isImporting ? labels.importing : labels.import(results.length)}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <Field disabled={disabled} className="gap-3 rounded-[var(--hui-radius-4)] border-[length:var(--hui-border-width-surface,1px)] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-panel)] p-4 shadow-[var(--hui-shadow-soft)]">
            <FieldLabel className="flex flex-wrap items-center gap-2">
              <ClipboardPaste aria-hidden="true" className="size-4" />
              {labels.pasteLabel}
            </FieldLabel>
            <FieldControl
              value={draft}
              onValueChange={(value) => {
                setDraft(value)
                setPasteError(null)
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.key !== "Enter") return
                if ((event.metaKey || event.ctrlKey) && draft.trim()) {
                  event.preventDefault()
                  readText(draft)
                }
              }}
              onPaste={(event) => {
                // Allow native insertion into an existing draft. A full
                // selection still means "replace everything and preview".
                const { value, selectionStart, selectionEnd } = event.currentTarget
                if (value.trim() && (selectionStart !== 0 || selectionEnd !== value.length)) return
                const text = event.clipboardData.getData("text/plain")
                if (text.trim() === "") return
                event.preventDefault()
                readText(text)
              }}
              render={(controlProps) => (
                <Textarea
                  rows={6}
                  className="min-h-32 resize-y border-dashed bg-[var(--hui-color-background-base-secondary)] p-3 font-mono [tab-size:4]"
                  placeholder={labels.pastePlaceholder}
                  data-focus="paste"
                  {...controlProps}
                  aria-invalid={pasteError ? true : controlProps["aria-invalid"]}
                  aria-errormessage={pasteError ? pasteErrorId : undefined}
                  aria-keyshortcuts="Control+Enter Meta+Enter"
                />
              )}
            />
            <div aria-hidden="true" className="flex flex-wrap items-center gap-1.5">
              {columns.map(column => (
                <span key={column.key} className="max-w-full rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-primary)] px-2 py-1 text-xs [overflow-wrap:anywhere]">
                  {column.label}{column.required && <span className="ms-1">*</span>}
                </span>
              ))}
            </div>
            <FieldDescription>
              {labels.pasteDescription(columns.map(column => column.label))}
            </FieldDescription>
          </Field>
          {pasteError && (
            <p
              role="alert"
              data-slot="paste-table-paste-error"
              id={pasteErrorId}
              className={cn(
                "m-0 flex items-start gap-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)]",
                bodyText
              )}
            >
              <TriangleAlertIcon aria-hidden="true" className={cn("mt-0.5 size-3.5 shrink-0", dangerText)} />
              {pasteError}
            </p>
          )}
          {/* Text that arrived without a paste event, such as typed or dictated rows. */}
          {draft.trim() !== "" && (
            <Button
              variant="secondary"
              size="sm"
              className={cn("self-start", forcedColorsBorder)}
              disabled={disabled}
              onClick={() => readText(draft)}
            >
              {labels.readDraft}
            </Button>
          )}
          <p
            role="status"
            data-slot="paste-table-result"
            className={cn("m-0 text-[var(--hui-color-foreground-base-primary)] empty:hidden", bodyText)}
          >
            {importedCount !== null && labels.imported(importedCount)}
          </p>
        </>
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Review header                                                              */
/* -------------------------------------------------------------------------- */

function ReviewHeader({
  labels,
  rowCount,
  missingColumnCount,
  problemRowCount,
  problemCellCount,
  hasHeaderRow,
  onHeaderRowChange,
  disabled,
}: {
  labels: PasteTableLabels
  rowCount: number
  missingColumnCount: number
  problemRowCount: number
  problemCellCount: number
  hasHeaderRow: boolean
  onHeaderRowChange: (hasHeaderRow: boolean) => void
  disabled: boolean
}) {
  const labelId = React.useId()

  return (
    <div
      data-slot="paste-table-header"
      className="flex min-h-14 flex-wrap items-center justify-between bg-[var(--hui-color-background-base-secondary)] gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)] border-b-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-5)] py-[var(--hui-space-3)]"
    >
      <p
        role="status"
        tabIndex={-1}
        data-slot="paste-table-summary"
        data-focus="summary"
        className={cn(
          "m-0 inline-flex items-center gap-[var(--hui-space-3)] rounded-[var(--hui-radius-1)] text-[var(--hui-color-foreground-base-primary)] outline-none [font-weight:var(--hui-font-weight-semibold)] focus-visible:[outline:var(--hui-focus-ring)]",
          regularText
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-1.5 shrink-0 rounded-full",
            rowCount === 0
              ? "bg-[var(--hui-color-foreground-base-tertiary)]"
              : problemRowCount > 0 || missingColumnCount > 0
                ? "bg-[var(--hui-color-foreground-danger-primary)]"
                : "bg-[var(--hui-color-foreground-success-primary)]"
          )}
        />
        {rowCount === 0
          ? labels.noRows
          : labels.summary({
              rows: rowCount,
              problemRows: problemRowCount,
              problemCells: problemCellCount,
              missingColumns: missingColumnCount,
            })}
      </p>
      <div
        className={cn(
          "inline-flex min-h-6 items-center gap-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-secondary)]",
          bodyText
        )}
      >
        {/* The switch is not a form control a <label> can name, so it is named by reference. */}
        <Switch
          aria-labelledby={labelId}
          checked={hasHeaderRow}
          onCheckedChange={onHeaderRowChange}
          disabled={disabled}
          // Forced colors removes the track and thumb fills, so draw both with system colors.
          className={cn(
            forcedColorsBorder,
            "data-checked:bg-[var(--hui-color-foreground-base-primary)]! data-checked:[&>span]:bg-[var(--hui-color-background-base-primary)]!",
            "forced-colors:box-content forced-colors:[&>span]:bg-[ButtonText]"
          )}
        />
        <span
          id={labelId}
          className={disabled ? undefined : "cursor-pointer"}
          onClick={disabled ? undefined : () => onHeaderRowChange(!hasHeaderRow)}
        >
          {labels.headerRow}
        </span>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Column mapping                                                             */
/* -------------------------------------------------------------------------- */

function ColumnSelect({
  label,
  skipLabel,
  columns,
  value,
  onValueChange,
  disabled,
}: {
  label: string
  skipLabel: string
  columns: PasteTableColumn[]
  value: string | null
  onValueChange: (key: string | null) => void
  disabled: boolean
}) {
  const items = React.useMemo(
    () => [
      { label: skipLabel, value: null },
      ...columns.map((column) => ({ label: column.label, value: column.key })),
    ],
    [skipLabel, columns]
  )

  return (
    <Select items={items} value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger size="sm" aria-label={label} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectPopup sticky>
        {items.map((item) => (
          <SelectItem key={item.value ?? ""} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  )
}

/* -------------------------------------------------------------------------- */
/* Rows and cells                                                             */
/* -------------------------------------------------------------------------- */

function PreviewRow({
  row,
  rowNumber,
  source,
  mapping,
  columns,
  labels,
  editing,
  disabled,
  onEdit,
  onCommit,
  onRemove,
}: {
  row: PasteTableRowResult
  rowNumber: number
  source: PasteTableSourceRow | undefined
  mapping: PasteTableMapping
  columns: PasteTableColumn[]
  labels: PasteTableLabels
  /** Index of the column being edited in this row. */
  editing: number | null
  disabled: boolean
  onEdit: (column: number) => void
  /** `value` is `null` when the edit was cancelled. */
  onCommit: (column: number, value: string | null, returnFocus: boolean) => void
  onRemove: () => void
}) {
  return (
    <TableRow data-slot="paste-table-row" data-invalid={row.isValid ? undefined : ""}>
      <th
        scope="row"
        className={cn(
          "sticky start-0 z-10 bg-inherit border-b-[0.5px] border-[var(--hui-color-border-base-primary)] py-[calc(var(--hui-space-3)+var(--hui-space-1))] ps-[var(--hui-space-5)] pe-[var(--hui-space-2)] text-left align-top tabular-nums text-[var(--hui-color-foreground-base-tertiary)] [font-weight:var(--hui-font-weight-regular)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] leading-5"
        )}
      >
        {rowNumber}
      </th>
      {row.cells.map((cell, column) => {
        if (!cell) {
          return (
            <TableCell
              key={column}
              data-slot="paste-table-skipped-cell"
              className={cn(
                "max-w-80 align-top break-words whitespace-normal text-[var(--hui-color-foreground-base-tertiary)]",
                cellPad,
                regularText
              )}
            >
              {source?.cells[column]}
            </TableCell>
          )
        }

        const columnLabel = columns.find((candidate) => candidate.key === mapping[column])?.label ?? ""
        return (
          <PreviewCell
            key={column}
            cell={cell}
            focusKey={cellKey({ rowId: row.id, column })}
            rowNumber={rowNumber}
            columnLabel={columnLabel}
            labels={labels}
            isEditing={editing === column}
            disabled={disabled}
            onEdit={() => onEdit(column)}
            onCommit={(value, returnFocus) => onCommit(column, value, returnFocus)}
          />
        )
      })}
      <TableCell className="w-px py-[var(--hui-space-2)] ps-[var(--hui-space-2)] pe-[var(--hui-space-4)] align-top">
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-[var(--hui-color-foreground-base-tertiary)] hover:text-[var(--hui-color-foreground-base-primary)]"
          aria-label={labels.removeRow(rowNumber)}
          disabled={disabled}
          onClick={onRemove}
        >
          <CloseIcon aria-hidden="true" className="size-3.5" />
        </Button>
      </TableCell>
    </TableRow>
  )
}

function PreviewCell({
  cell,
  focusKey,
  rowNumber,
  columnLabel,
  labels,
  isEditing,
  disabled,
  onEdit,
  onCommit,
}: {
  cell: PasteTableCellResult
  focusKey: string
  rowNumber: number
  columnLabel: string
  labels: PasteTableLabels
  isEditing: boolean
  disabled: boolean
  onEdit: () => void
  onCommit: (value: string | null, returnFocus: boolean) => void
}) {
  const errorId = React.useId()
  /** Enter and Escape settle the edit themselves, so the blur they cause must not settle it again. */
  const settled = React.useRef(false)
  const editorRef = React.useRef<HTMLSpanElement>(null)
  const shown = displayValue(cell)

  React.useEffect(() => {
    if (!isEditing) return
    settled.current = false
    const input = editorRef.current?.querySelector("input")
    input?.focus()
    input?.select()
  }, [isEditing])

  return (
    <TableCell
      data-slot="paste-table-cell"
      data-invalid={cell.error ? "" : undefined}
      className={cn(
        "max-w-80 px-[var(--hui-space-3)] py-[var(--hui-space-3)] align-top whitespace-normal text-[var(--hui-color-foreground-base-primary)]",
        regularText
      )}
    >
      {isEditing ? (
        <span ref={editorRef} className="block">
          <Input
            size="sm"
            defaultValue={cell.raw}
            aria-label={labels.cellInput({ row: rowNumber, column: columnLabel })}
            aria-invalid={cell.error ? true : undefined}
            aria-describedby={cell.error ? errorId : undefined}
            onBlur={(event) => {
              if (!settled.current) onCommit(event.currentTarget.value.trim(), false)
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return
              event.preventDefault()
              settled.current = true
              onCommit(event.key === "Enter" ? event.currentTarget.value.trim() : null, true)
            }}
          />
        </span>
      ) : (
        <button
          type="button"
          data-focus={focusKey}
          disabled={disabled}
          aria-label={labels.editCell({
            row: rowNumber,
            column: columnLabel,
            value: shown || labels.emptyCell,
          })}
          aria-describedby={cell.error ? errorId : undefined}
          onClick={onEdit}
          className={cn(
            "flex min-h-6 w-full cursor-text items-center rounded-[var(--hui-radius-1)] border-0 bg-transparent px-[var(--hui-space-2)] py-[var(--hui-space-1)] text-start break-words text-inherit outline-none [font:inherit] motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out)] hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-not-allowed",
            cell.error &&
              "bg-[var(--hui-danger-3)] [box-shadow:inset_0_0_0_1px_var(--hui-color-border-danger-emphasis)]",
            shown === "" && "text-[var(--hui-color-foreground-base-secondary)]"
          )}
        >
          {shown || labels.emptyCell}
        </button>
      )}
      {cell.error && (
        <span
          id={errorId}
          data-slot="paste-table-cell-error"
          className={cn(
            "mt-[var(--hui-space-1)] flex items-start gap-[var(--hui-space-2)] px-[var(--hui-space-2)] pb-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)]",
            bodyText
          )}
        >
          <TriangleAlertIcon aria-hidden="true" className={cn("mt-[3px] size-3 shrink-0", dangerText)} />
          {cell.error}
        </span>
      )}
    </TableCell>
  )
}

export { PasteTable }
