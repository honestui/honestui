"use client";

import { ChevronLeft, ChevronRight } from "honestui/icons";
import { useState, type SyntheticEvent } from "react";

import { Button } from "@/components/ui/button";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CsvColumnMapper } from "@/registry/default/product/csv-column-mapper/csv-column-mapper";

import { FIELDS, plural } from "./data";
import { formatValue, hasAmbiguousDates, type DateOrder } from "./model";
import { Footer, Heading, SECONDARY, SHEET } from "./ui";
import type { Import } from "./use-import";

const ORDERS: { value: DateOrder; label: string }[] = [
  { value: "dmy", label: "Day first" },
  { value: "mdy", label: "Month first" },
];

function list(names: string[]) {
  return new Intl.ListFormat("en", { type: "conjunction" }).format(names);
}

/** Sits flush on the sheet instead of in a frame of its own. */
const MAPPER =
  "overflow-visible rounded-none border-0 bg-transparent [&_[data-slot=csv-column-mapper-header]]:sr-only [&_[data-slot=csv-column-mapper-problems]]:hidden [--hui-color-border-base-primary:var(--rule)] [&_[data-slot=table-container]]:overflow-visible [&_[data-slot=table-header]]:bg-transparent [&_[data-slot=table-header]_tr]:bg-transparent [&_th:first-child]:ps-0 [&_td:first-child]:ps-0 [&_th:last-child]:pe-0 [&_td:last-child]:pe-0 [&_th]:font-normal [&_td:first-child_span]:text-sm [&_td:first-child_span_span+span]:text-[13px] [&_td]:py-3 [&_td]:align-middle [&_td_svg]:mt-0 [&_tbody_tr]:hover:bg-transparent! [&_[data-slot=csv-column-mapper-samples]]:text-[13px]";

export function Match({ flow }: { flow: Import }) {
  const { source, mapping, missing } = flow;
  const [at, setAt] = useState(0);
  const [pointed, setPointed] = useState<string | null>(null);
  if (!source) return null;

  const left = source.headers.filter((_, index) => mapping[index] === null);
  const matched = mapping.length - left.length;

  const point = (event: SyntheticEvent) => {
    const row = (event.target as HTMLElement).closest<HTMLTableRowElement>("[data-slot=csv-column-mapper-row]");
    setPointed(row ? (mapping[row.sectionRowIndex] ?? null) : null);
  };

  const footer = (
    <Footer
      actions={
        <>
          <Button onClick={() => flow.go("upload")} variant="ghost">
            Back
          </Button>
          <Button disabled={missing.length > 0} onClick={() => flow.go("review")}>
            Review {plural(source.rows.length, "row")}
          </Button>
        </>
      }
    >
      <p role="status">
        {missing.length > 0 && (
          <span className="text-[var(--caution)]">
            Choose a column for {list(missing.map((field) => field.label))}.
          </span>
        )}
      </p>
    </Footer>
  );

  return (
    <div className="flex h-full flex-col gap-2">
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-[18px] lg:flex-row lg:gap-2 lg:overflow-visible">
      <section aria-label="Columns" className={cn("flex min-w-0 flex-1 flex-col max-lg:shrink-0", SHEET)}>
        <div className="min-h-0 flex-1 overscroll-contain lg:overflow-y-auto">
          <div className="mx-auto w-full max-w-[880px] px-4 pt-8 pb-10 sm:px-8 lg:pt-12">
            <header className="flex flex-col gap-1 pb-7">
              <Heading>Match columns</Heading>
              <p className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
                {matched === source.headers.length
                  ? `All ${plural(matched, "column")} matched.`
                  : `${matched} of ${plural(source.headers.length, "column")} matched.`}{" "}
                {left.length > 0 &&
                  left.length <= 4 &&
                  `${list(left.map((name) => name || "An unnamed column"))} won’t be imported.`}
                {left.length > 4 && `${left.length} won’t be imported.`}
              </p>
            </header>
            <div
              onBlur={() => setPointed(null)}
              onFocus={point}
              onMouseLeave={() => setPointed(null)}
              onMouseOver={point}
            >
              <CsvColumnMapper
                aria-label={`Columns in ${source.name}`}
                className={MAPPER}
                fields={FIELDS}
                headers={source.headers}
                labels={{
                  columnHeading: "In your file",
                  fieldHeading: "Customer field",
                  matchedBy: { name: "", alias: "", similar: "Similar name, check this one" },
                  samplesHeading: "First values",
                  skipColumn: "Don’t import",
                  notImported: "",
                }}
                mapping={mapping}
                onMappingChange={flow.remap}
                rows={source.rows}
              />
            </div>
          </div>
        </div>
        <div className="max-lg:hidden">{footer}</div>
      </section>

      <Preview at={at} flow={flow} onMove={setAt} pointed={pointed} />
    </div>
    <div className={cn("overflow-hidden lg:hidden [&>div]:border-t-0", SHEET)}>{footer}</div>
    </div>
  );
}

/** The record one row becomes, updated as columns are matched. */
function Preview({
  flow,
  at,
  onMove,
  pointed,
}: {
  flow: Import;
  at: number;
  onMove: (index: number) => void;
  pointed: string | null;
}) {
  const row = flow.rows[at];
  if (!row) return null;

  return (
    <aside
      aria-label="Preview"
      className={cn("flex shrink-0 flex-col max-lg:mt-2 lg:w-[372px] lg:overflow-y-auto", SHEET)}
    >
      <div className="flex h-14 shrink-0 items-center gap-1 ps-6 pe-3">
        <p className={cn("flex-1 tabular-nums", SECONDARY)}>
          Row {at + 1} of {flow.rows.length.toLocaleString("en-US")}
        </p>
        <Button
          aria-label="Previous row"
          disabled={at === 0}
          onClick={() => onMove(at - 1)}
          size="icon-sm"
          variant="link"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          aria-label="Next row"
          disabled={at === flow.rows.length - 1}
          onClick={() => onMove(at + 1)}
          size="icon-sm"
          variant="link"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <p
        className={cn(
          "mx-3 mt-2 mb-3 rounded-[10px] px-3 py-1.5 text-xl leading-7 font-medium tracking-[-0.018em] break-words motion-safe:transition-colors motion-safe:duration-150",
          pointed === "company" && "bg-[var(--wash)]",
        )}
      >
        {row.cells.company.value || <span className="text-[var(--caution)]">No company</span>}
      </p>

      <dl className="px-3 pb-3">
        {FIELDS.filter((field) => field.key !== "company").map((field) => {
          const cell = row.cells[field.key];
          const column = flow.mapping.indexOf(field.key);
          const shown = cell.value ? formatValue(field.key, cell.value) : cell.raw;
          return (
            <div
              className={cn(
                "flex items-baseline gap-4 rounded-[10px] px-3 py-2.5 motion-safe:transition-colors motion-safe:duration-150",
                pointed === field.key && "bg-[var(--wash)]",
              )}
              key={field.key}
            >
              <dt className={cn("w-27 shrink-0", SECONDARY)}>{field.label}</dt>
              <dd className="min-w-0 flex-1 text-sm leading-5 break-words">
                {column === -1 ? (
                  <span className={field.required ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"}>
                    {field.required ? "Needs a column" : "Not in this file"}
                  </span>
                ) : cell.error ? (
                  <span className="flex flex-col">
                    {cell.raw && <span>{cell.raw}</span>}
                    <span className="text-[13px] text-[var(--caution)]">{cell.error}</span>
                  </span>
                ) : shown ? (
                  <span className="flex flex-col">
                    <span className={field.key === "seats" ? "tabular-nums" : undefined}>{shown}</span>
                    {field.key !== "email" && cell.raw !== shown && cell.raw !== cell.value && (
                      <span className={SECONDARY}>from “{cell.raw}”</span>
                    )}
                  </span>
                ) : (
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">Empty</span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {hasAmbiguousDates(flow.dates) && (
        <div className="mx-6 mt-auto flex items-center justify-between gap-4 border-t-[0.5px] border-[var(--rule)] py-4">
          <div className="min-w-0">
            <p className="text-sm leading-5 font-medium tracking-[-0.006em]">Date order</p>
            <p className={SECONDARY}>
              {flow.dateEvidence ? `Your file has ${flow.dateEvidence}` : "Check this against your file"}
            </p>
          </div>
          <Select
            items={ORDERS}
            onValueChange={(next) => {
              if (next) flow.setDateOrder(next as DateOrder);
            }}
            value={flow.dateOrder}
          >
            <SelectTrigger aria-label="Date order" size="sm">
              <SelectValue>{ORDERS.find((order) => order.value === flow.dateOrder)?.label}</SelectValue>
            </SelectTrigger>
            <SelectPopup align="end">
              {ORDERS.map((order) => (
                <SelectItem key={order.value} value={order.value}>
                  {order.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      )}
    </aside>
  );
}
