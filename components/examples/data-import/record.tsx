"use client";

import { ArrowRight, Check, ChevronLeft, ChevronRight, RotateCcw } from "honestui/icons";
import { useId, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { FIELDS, PLANS, plural, type Field } from "./data";
import { formatValue, rowsAlike, type Row } from "./model";
import { Key, SECONDARY, TEXT_LINK } from "./ui";
import type { Import } from "./use-import";

const STATUS: Record<Row["status"], string> = {
  new: "New customer",
  update: "Updates a customer",
  problem: "Needs a fix",
  skip: "Left out",
};

/** Reads as plain text until it is pointed at, edited, or wrong. */
const QUIET =
  "border-transparent bg-transparent shadow-none hover:bg-[var(--wash)] focus-within:bg-[var(--page)]";

/** One row, editable. Problems come with the likely fix, and the fix can cover every row like it. */
export function Record({
  flow,
  row,
  onSelect,
  className,
}: {
  flow: Import;
  row: Row;
  onSelect: (index: number) => void;
  className?: string;
}) {
  const { rows } = flow;
  const problems = rows.filter((other) => other.status === "problem");
  const next =
    problems.find((other) => other.index > row.index) ?? problems.find((other) => other.index !== row.index);

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex h-14 shrink-0 items-center gap-1 ps-6 pe-3">
        <p className={cn("flex flex-1 items-center gap-2.5 tabular-nums", SECONDARY)}>
          <Key tone={row.status} />
          <span>
            Row {row.index + 1}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">, </span>
            {STATUS[row.status]}
          </span>
        </p>
        <Button
          aria-label="Previous row"
          disabled={row.index === 0}
          onClick={() => onSelect(row.index - 1)}
          size="icon-sm"
          variant="link"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          aria-label="Next row"
          disabled={row.index === rows.length - 1}
          onClick={() => onSelect(row.index + 1)}
          size="icon-sm"
          variant="link"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-2 pb-6">
        <div className="flex flex-col">
          {FIELDS.map((field) => (
            <FieldRow field={field} flow={flow} key={`${row.index}-${field.key}`} row={row} />
          ))}
        </div>
      </div>

      <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-t-[0.5px] border-[var(--rule)] px-6 py-3">
        {row.skippedByHand ? (
          <Button className="-ms-3" onClick={() => flow.skip([row.index], false)} variant="link">
            Include this row
          </Button>
        ) : (
          <Button
            className="-ms-3 text-[var(--hui-color-foreground-base-secondary)]"
            disabled={row.status === "skip"}
            onClick={() => flow.skip([row.index], true)}
            variant="link"
          >
            {row.status === "skip" ? row.reason : "Skip this row"}
          </Button>
        )}
        {next ? (
          <Button onClick={() => onSelect(next.index)} variant="outline">
            Next fix
            <ArrowRight aria-hidden="true" />
          </Button>
        ) : (
          problems.length === 0 && (
            <span className={cn("flex items-center gap-1.5", SECONDARY)}>
              <Check aria-hidden="true" className="size-4" strokeWidth={1.75} />
              Nothing left to fix
            </span>
          )
        )}
      </div>
    </div>
  );
}

function FieldRow({ flow, row, field }: { flow: Import; row: Row; field: Field }) {
  const id = useId();
  const noteId = useId();
  const box = useRef<HTMLDivElement>(null);
  const key = field.key;
  const title = key === "company";
  const cell = row.cells[key];
  const edited = flow.edits[row.index]?.[key] !== undefined && cell.raw !== cell.source;
  const error = row.skippedByHand ? undefined : cell.error;
  const shown = formatValue(key, cell.value);
  const reads = !error && key !== "email" && cell.value && cell.raw !== shown && cell.raw !== cell.value;
  const differs = row.differs.includes(key) && row.existing && !row.skippedByHand && flow.updateExisting;
  const keeping = differs && !row.changes.includes(key);
  const alike = error && cell.suggestion ? rowsAlike(flow.rows, row, key) : [];

  // The button that fixed the cell goes away, so focus moves to what it fixed.
  const focusControl = () =>
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("input, [role=combobox]")?.focus());

  return (
    <div className={cn("flex gap-x-4", title ? "flex-col pb-2" : "py-0.5")} ref={box}>
      <label
        className={cn(title ? "sr-only" : "w-27 shrink-0 py-2", SECONDARY)}
        htmlFor={id}
        id={`${id}-label`}
      >
        {field.label}
      </label>

      <div className="flex min-w-0 flex-1 flex-col">
      {key === "plan" ? (
        <Select
          disabled={row.skippedByHand}
          items={PLANS.map((plan) => ({ value: plan, label: plan }))}
          onValueChange={(next) => {
            if (next) flow.edit([row.index], key, String(next));
          }}
          value={cell.value || cell.raw || null}
        >
          <SelectTrigger
            style={{ width: "calc(100% + 12px)", marginInlineStart: -12 }}
            aria-describedby={error ? noteId : undefined}
            aria-invalid={error ? true : undefined}
            aria-labelledby={`${id}-label`}
            className={cn(QUIET, "ps-3", error && "border-[var(--warn)]!")}
            id={id}
          >
            <SelectValue placeholder="None">{cell.value || cell.raw || undefined}</SelectValue>
          </SelectTrigger>
          <SelectPopup>
            {PLANS.map((plan) => (
              <SelectItem key={plan} value={plan}>
                {plan}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
      ) : (
        <div className="relative -ms-3">
          <Input
            aria-describedby={error || reads ? noteId : undefined}
            aria-invalid={error ? true : undefined}
            className={cn(
              QUIET,
              title && "[&_input]:text-xl! [&_input]:font-medium! [&_input]:tracking-[-0.018em]!",
              error && "border-[var(--warn)]!",
            )}
            disabled={row.skippedByHand}
            id={id}
            inputMode={key === "seats" ? "numeric" : key === "email" ? "email" : undefined}
            onChange={(event) => flow.edit([row.index], key, event.currentTarget.value)}
            placeholder={field.required ? "Required" : "Empty"}
            value={flow.edits[row.index]?.[key] ?? cell.raw}
          />
          {reads && (
            <span
              className="pointer-events-none absolute inset-y-0 end-2 flex items-center text-[13px] text-[var(--hui-color-foreground-base-secondary)]"
              id={noteId}
            >
              <span className="sr-only">Saved as </span>
              {shown}
            </span>
          )}
        </div>
      )}

      {error && (
        <div className="flex flex-col items-start gap-2 pt-1.5 pb-2">
          <p className="text-[13px] leading-5 text-[var(--caution)]" id={noteId}>
            {error}
          </p>
          {cell.suggestion && (
            <span className="flex max-w-full flex-wrap gap-1.5">
              <Button
                onClick={() => {
                  flow.edit([row.index], key, cell.suggestion!.raw);
                  focusControl();
                }}
                className="max-w-full"
                size="xs"
                variant="secondary"
              >
                <span className="truncate">Use {cell.suggestion.label}</span>
              </Button>
              {alike.length > 1 && (
                <Button
                  onClick={() => {
                    flow.edit(alike.map((other) => other.index), key, cell.suggestion!.raw);
                    focusControl();
                  }}
                  aria-label={`Use in all ${plural(alike.length, "row")}`}
                  size="xs"
                  variant="secondary"
                >
                  In all {alike.length}
                </Button>
              )}
            </span>
          )}
        </div>
      )}

      {!error && edited && (
        <p className={cn("flex items-center gap-2 pb-1", SECONDARY)}>
          <span className="min-w-0 truncate">{cell.source ? `Was “${cell.source}”` : "Was empty"}</span>
          <button
            aria-label={`Put back ${field.label}`}
            className={cn("inline-flex shrink-0 items-center gap-1", TEXT_LINK)}
            onClick={() => {
              flow.revert(row.index, key);
              focusControl();
            }}
            type="button"
          >
            <RotateCcw aria-hidden="true" className="size-3" strokeWidth={1.75} />
            Put back
          </button>
        </p>
      )}

      {differs && !error && (
        <p className={cn("flex flex-wrap items-baseline gap-x-2 pb-1", SECONDARY)}>
          {keeping ? (
            <span>
              Keeping <span className="text-[var(--hui-color-foreground-base-primary)]">{formatValue(key, row.existing![key])}</span>
            </span>
          ) : (
            <span>
              Replaces <span className="text-[var(--hui-color-foreground-base-primary)]">{formatValue(key, row.existing![key]) || "nothing"}</span>
            </span>
          )}
          <button
            className={TEXT_LINK}
            onClick={() => flow.keep(row.index, key, !keeping)}
            type="button"
          >
            {keeping ? `Use ${shown}` : `Keep ${formatValue(key, row.existing![key]) || "empty"}`}
          </button>
        </p>
      )}
      </div>
    </div>
  );
}
