"use client";
import * as React from "react";
import {
  DataGrid,
  type DataGridColumn,
} from "../../../components/product/data-grid/data-grid.js";
import { Button } from "../../../components/ui/button.js";
import { Input } from "../../../components/ui/input.js";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select.js";
import {
  useStateField,
  useIsStreaming,
  useTriggerAction,
  useFormName,
} from "../runtime/react";
import { ChatBusyContext, array, generatedMeta, record, text, type Props } from "./shared";
function optionItems(column: Props) {
  return array(column.options)
    .map(record)
    .map((option) => ({ label: text(option.label), value: text(option.value) }));
}

export function GeneratedEditableTable({ props }: { props: Props }) {
  const busy = React.useContext(ChatBusyContext);
  const field = useStateField<unknown>(text(props.name));
  const streaming = useIsStreaming();
  const trigger = useTriggerAction();
  const formName = useFormName();
  const source = array(field.value ?? props.data).map(record);
  const definitions = array(props.columns).map(record);
  const initial = new Map(array(props.data).map(record).map((row) => [text(row.id), array(row.values)]));
  const edited = source.reduce((count, row) => {
    const original = initial.get(text(row.id));
    return count + array(row.values).filter((value, column) => value !== original?.[column]).length;
  }, 0);
  const rows = source.map((row) =>
    Object.fromEntries([
      ["id", row.id],
      ...definitions.map((column, i) => [
        text(column.key),
        array(row.values)[i],
      ]),
    ]),
  );
  const columns: DataGridColumn<Props>[] = definitions.map((column) => ({
    accessorKey: text(column.key),
    header: text(column.header),
    // The grid distributes spare space across the columns. Short tables
    // fit in a chat panel. Wider ones scroll with room for the editors.
    size:
      definitions.length > 3 ? 128
        : column.type === "date-single" ? 98
        : column.type === "select" ? 86
        : 70,
    // Figures line up at the end, as in a read-only table.
    ...(column.type === "number" && { align: "right" as const }),
    // The stored value is an ID. Display its label outside edit mode, too.
    ...(column.type === "select" && {
      cell: ({ getValue }) => {
        const value = text(getValue());
        return optionItems(column).find((item) => item.value === value)?.label ?? value;
      },
    }),
    editable: !streaming,
    edit: ({ value, onChange, onCommit }) =>
      column.type === "select" ? (
        <Select
          items={optionItems(column)}
          value={text(value)}
          onValueChange={(next) => next && onCommit(next)}
        >
          <SelectTrigger size="sm" aria-label={text(column.header)} className="w-full min-w-0 gap-0.5" autoFocus>
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            {optionItems(column).map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      ) : (
        <Input
          size="sm"
          autoFocus
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onCommit();
            }
          }}
          aria-label={text(column.header)}
          type={
            column.type === "number"
              ? "number"
              : column.type === "date-single"
                ? "date"
                : column.type === "url"
                  ? "url"
                  : "text"
          }
          value={text(value)}
          onChange={(event) =>
            onChange(
              column.type === "number"
                ? Number(event.target.value)
                : event.target.value,
            )
          }
        />
      ),
  }));
  return (
    <div className="@container/editable grid min-w-0 gap-3 [--table-cell-color:var(--hui-color-foreground-base-primary)]">
      <DataGrid
        keyboardNavigation
        className="@max-[24rem]/editable:[--hui-field-padding-inline:2px] @max-[24rem]/editable:[&_th]:px-1.5 @max-[24rem]/editable:[&_td]:px-1.5 @max-[20rem]/editable:[&_td]:px-1 @max-[20rem]/editable:[&_td]:text-[13px] @max-[20rem]/editable:[&_th]:px-1 @max-[24rem]/editable:[&_td[data-editing]]:px-0.5 @max-[24rem]/editable:[&_th_button]:min-w-0! @max-[24rem]/editable:[&_th_button]:gap-0 @max-[24rem]/editable:[&_th_[data-slot=button]]:pe-0 @max-[24rem]/editable:[&_th:not([aria-sort])_[data-slot=button]_svg]:hidden"
        data={rows}
        columns={columns}
        caption={text(props.name) || "Editable table"}
        getRowId={(row) => text(row.id)}
        onCellEdit={({ row: editedRow, columnId, value }) => {
          field.setValue(
            source.map((row) =>
              text(row.id) === text(editedRow.id)
                ? {
                    ...row,
                    values: definitions.map((column, i) =>
                      text(column.key) === columnId
                        ? value
                        : array(row.values)[i],
                    ),
                  }
                : row,
            ),
          );
        }}
      />
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p role="status" className={generatedMeta}>
          {streaming ? "" : edited
            ? `${edited} ${edited === 1 ? "cell" : "cells"} changed`
            : "Double-click a cell or press Enter to edit."}
        </p>
        <div className="ms-auto flex flex-wrap items-center justify-end gap-1.5">
          {edited > 0 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={streaming || busy}
              onClick={() => field.setValue(props.data)}
            >
              Reset
            </Button>
          )}
          <Button
            size="sm"
            // Saving sends the table to the assistant, which waits while another reply runs.
            disabled={streaming || busy || !edited}
            onClick={() => trigger("Save Changes", formName)}
          >
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}
