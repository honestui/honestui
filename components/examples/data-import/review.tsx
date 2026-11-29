"use client";

import { useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerPopup, DrawerTitle } from "@/components/ui/drawer";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { plural, type FieldKey } from "./data";
import { formatValue, type Row, type Status } from "./model";
import { Record } from "./record";
import { Footer, Heading, Key, SECONDARY, SHEET, Strip, TOKENS } from "./ui";
import type { Import } from "./use-import";

type Filter = "all" | Status;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "problem", label: "To fix" },
  { id: "new", label: "New" },
  { id: "update", label: "Updates" },
  { id: "skip", label: "Left out" },
];

const PAGE = 100;
const EXISTING_CHOICES = [
  { value: "update", label: "Update customers" },
  { value: "skip", label: "Leave them as they are" },
];

const STATUS_TEXT: Record<Status, string> = {
  new: "New customer",
  update: "Updates a customer",
  problem: "Needs a fix",
  skip: "Left out",
};

export function Review({ flow }: { flow: Import }) {
  const { rows, counts } = flow;
  const [selected, setSelected] = useState(
    () => rows.find((row) => row.status === "problem")?.index ?? 0,
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);
  const [drawer, setDrawer] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  const row = rows[selected] ?? rows[0];
  // A row stays in view after the fix that would move it out of the filter.
  const matching = rows.filter((candidate) => filter === "all" || candidate.status === filter || (filter === "problem" && candidate.index === selected));
  const shown = matching.slice(0, limit);
  const suggestions = rows.reduce(
    (total, candidate) =>
      candidate.status === "problem"
        ? total + candidate.problems.filter((key) => candidate.cells[key].suggestion).length
        : total,
    0,
  );
  const hasExisting = rows.some((candidate) => candidate.existing && !candidate.skippedByHand);

  const select = (index: number) => {
    setSelected(index);
    const place = rows.findIndex((candidate) => candidate.index === index);
    if (filter !== "all" && rows[index]?.status !== filter) setFilter("all");
    if (place >= limit) setLimit(place + PAGE);
    requestAnimationFrame(() => {
      body.current?.querySelector(`[data-row="${index}"]`)?.scrollIntoView({ block: "nearest" });
    });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = [...(body.current?.querySelectorAll<HTMLButtonElement>("button[data-open]") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const target = buttons[at + (event.key === "ArrowDown" ? 1 : -1)];
    if (at === -1 || !target) return;
    event.preventDefault();
    target.focus();
    setSelected(Number(target.dataset.open));
  };

  if (!row) return null;

  const summary = [
    counts.new > 0 && plural(counts.new, "new customer"),
    counts.update > 0 && plural(counts.update, "update"),
    counts.problem > 0 && `${counts.problem} to fix`,
    counts.skip > 0 && `${counts.skip} left out`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex h-full min-h-0 gap-2">
      <section aria-label="Rows" className={cn("flex min-w-0 flex-1 flex-col overflow-hidden", SHEET)}>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scroll-padding-block:48px_16px]">
          <div className="px-4 pt-8 sm:px-8 lg:pt-10">
            <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
                <Heading>
                  {counts.problem > 0
                    ? `${plural(counts.problem, "row needs", "rows need")} a fix`
                    : counts.ready > 0
                      ? "Ready to import"
                      : "Nothing to import"}
                </Heading>
                <p
                  className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]"
                  role="status"
                >
                  {counts.problem > 0
                    ? `${counts.ready === 1 ? "1 row is" : `${counts.ready} rows are`} ready. Anything you don’t fix is left out.`
                    : `${plural(counts.new, "new customer")} and ${plural(counts.update, "update")}.`}
                </p>
              </div>
              {suggestions > 0 && (
                <Button onClick={flow.applySuggestions} variant="outline">
                  Apply {plural(suggestions, "suggestion")}
                </Button>
              )}
            </header>

            <Strip
              className="mt-7"
              label={`${plural(rows.length, "row")} in order: ${summary}.`}
              onSelect={select}
              selected={row.index}
              tones={rows.map((candidate) => candidate.status)}
            />

            <div className="mt-6 flex items-center justify-between gap-x-4 gap-y-2 max-sm:flex-col max-sm:items-stretch max-sm:[&>button]:self-start sm:flex-wrap">
              <div aria-label="Show" className="-mx-2.5 flex min-w-0 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-1.5 max-sm:[scrollbar-width:none]" role="group">
                {FILTERS.map(({ id, label }) => {
                  const count = id === "all" ? rows.length : counts[id];
                  const active = filter === id;
                  return (
                    <button
                      aria-pressed={active}
                      className={cn(
                        "flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-[9px] px-2.5 text-[13px] leading-5 whitespace-nowrap outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                        active
                          ? "bg-[var(--wash)] font-medium"
                          : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
                      )}
                      key={id}
                      onClick={() => {
                        setFilter(id);
                        setLimit(PAGE);
                      }}
                      type="button"
                    >
                      {id !== "all" && <Key tone={id} />}
                      {label}
                      <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{count}</span>
                    </button>
                  );
                })}
              </div>
              {hasExisting && (
                <Select
                  items={EXISTING_CHOICES}
                  onValueChange={(next) => flow.setUpdateExisting(next === "update")}
                  value={flow.updateExisting ? "update" : "skip"}
                >
                  <SelectTrigger aria-label="Rows that match a customer" className="max-sm:-ms-3" size="small" variant="text">
                    <SelectValue>
                      {flow.updateExisting ? "Update existing customers" : "Leave existing customers"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup align="end">
                    {EXISTING_CHOICES.map((choice) => (
                      <SelectItem key={choice.value} value={choice.value}>
                        {choice.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              )}
            </div>
          </div>

          {shown.length === 0 ? (
            <p className={cn("px-4 py-16 text-center sm:px-8", SECONDARY)}>
              {filter === "problem" ? "Nothing left to fix." : "No rows here."}
            </p>
          ) : (
            <div className="mt-2 px-4 pb-6 sm:px-8" ref={body}><div className="@container [--hui-color-border-base-primary:var(--rule)] [&_[data-slot=table-container]]:overflow-visible">
              <Table aria-label="Rows" className="table-fixed" onKeyDown={onKeyDown}>
                <TableHeader className="shadow-[0_0.5px_0_var(--rule)]">
                  <TableRow>
                    <TableHead className="w-12 ps-0 [font-weight:400]" scope="col">
                      Row
                    </TableHead>
                    <TableHead className="px-0 [font-weight:400]" scope="col">
                      Customer
                    </TableHead>
                    <TableHead className="hidden w-[16%] [font-weight:400] 2xl:table-cell" scope="col">
                      Contact
                    </TableHead>
                    <TableHead className="w-[19%] [font-weight:400] max-sm:hidden" scope="col">
                      Plan
                    </TableHead>
                    <TableHead className="w-24 text-end [font-weight:400] sm:w-[14%]" scope="col">
                      Seats
                    </TableHead>
                    <TableHead className="hidden w-[17%] ps-6 [font-weight:400] md:table-cell" scope="col">
                      Country
                    </TableHead>
                    <TableHead className="hidden w-[15%] pe-0 [font-weight:400] xl:table-cell" scope="col">
                      Since
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((item) => {
                    const current = item.index === row.index;
                    const skip = item.status === "skip";
                    return (
                      <TableRow
                        className={cn(
                          "group/row cursor-pointer bg-transparent hover:bg-transparent! [&>td]:relative [&>td]:bg-transparent",
                          current && "lg:[&>td]:border-transparent",
                          "lg:[&:has(+tr[data-current])>td]:border-transparent",
                        )}
                        data-current={current ? "" : undefined}
                        data-row={item.index}
                        key={item.index}
                        onClick={() => {
                          setSelected(item.index);
                          if (window.matchMedia("(max-width: 1023px)").matches) setDrawer(true);
                        }}
                      >
                        <TableCell className="h-[58px] py-2 ps-0 pe-0">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none absolute inset-y-0 -start-3 w-[calc(100cqw+24px)] rounded-[10px] group-hover/row:bg-[color-mix(in_srgb,var(--wash)_65%,transparent)] max-sm:-start-2 max-sm:w-[calc(100cqw+16px)]",
                              current && "lg:bg-[var(--wash)]!",
                            )}
                          />
                          <span className="relative flex items-center gap-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                            <Key tone={item.status} />
                            {item.index + 1}
                          </span>
                        </TableCell>
                        <TableCell className="px-0 py-2">
                          <button
                            aria-current={current ? "true" : undefined}
                            className="flex w-full cursor-pointer flex-col rounded-[6px] text-start outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:[outline-offset:3px]"
                            data-open={item.index}
                            type="button"
                          >
                            <span
                              className={cn(
                                "w-full truncate text-sm leading-5 tracking-[-0.006em]",
                                skip
                                  ? "text-[var(--hui-color-foreground-base-secondary)]"
                                  : "font-medium text-[var(--hui-color-foreground-base-primary)]",
                              )}
                            >
                              {item.cells.company.value || <Missing />}
                            </span>
                            <span className="sr-only">, {STATUS_TEXT[item.status]}, </span>
                            <span className={cn("w-full truncate", SECONDARY)}>
                              {skip ? (
                                item.reason
                              ) : item.cells.email.error ? (
                                <span className="text-[var(--caution)]">
                                  {item.cells.email.raw
                                    ? item.cells.email.error.startsWith("Row")
                                      ? item.cells.email.error
                                      : item.cells.email.raw
                                    : "No email"}
                                </span>
                              ) : (
                                item.cells.email.value
                              )}
                            </span>
                          </button>
                        </TableCell>
                        <TableCell className="hidden truncate py-2 text-[13px] 2xl:table-cell">
                          {item.cells.contact.value}
                        </TableCell>
                        <TableCell className="py-2 text-[13px] max-sm:hidden">
                          <Value field="plan" row={item} />
                        </TableCell>
                        <TableCell className="py-2 text-end text-[13px] tabular-nums">
                          <Value field="seats" row={item} />
                        </TableCell>
                        <TableCell className="hidden truncate py-2 ps-6 text-[13px] md:table-cell">
                          <Value field="country" row={item} />
                        </TableCell>
                        <TableCell className="hidden py-2 pe-0 text-[13px] whitespace-nowrap xl:table-cell">
                          <Value field="since" row={item} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {matching.length > shown.length && (
                <div className="flex justify-center pt-5">
                  <Button onClick={() => setLimit(limit + PAGE)} size="sm" variant="outline">
                    Show {Math.min(PAGE, matching.length - shown.length)} more
                  </Button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        <Footer
          actions={
            <>
              <Button onClick={() => flow.go("match")} variant="ghost">
                Back
              </Button>
              <Button disabled={counts.ready === 0} onClick={flow.start}>
                Import {plural(counts.ready, "customer")}
              </Button>
            </>
          }
        >
          <span className="max-sm:hidden">{summary}</span>
        </Footer>
      </section>

      <aside aria-label="Selected row" className={cn("w-[372px] shrink-0 overflow-hidden max-lg:hidden", SHEET)}>
        <Record className="h-full" flow={flow} onSelect={select} row={row} />
      </aside>

      <Drawer onOpenChange={setDrawer} open={drawer}>
        <DrawerPopup className={cn(TOKENS, "lg:hidden")}>
          <DrawerTitle className="sr-only">Row {row.index + 1}</DrawerTitle>
          <Record className="max-h-[80dvh]" flow={flow} onSelect={select} row={row} />
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

const Missing = () => <span className="text-[var(--caution)]">Missing</span>;

/** A cell as it will be saved. Shows what it replaces, or the text that could not be read. */
function Value({ row, field }: { row: Row; field: FieldKey }) {
  const cell = row.cells[field];
  if (cell.error && !row.skippedByHand) {
    return (
      <span
        className="text-[var(--caution)] underline decoration-dotted decoration-from-font underline-offset-4"
        title={cell.error}
      >
        {cell.raw || "Missing"}
      </span>
    );
  }
  const text = formatValue(field, cell.value) || cell.raw;
  if (row.changes.includes(field) && row.existing && row.status === "update") {
    return (
      <span className="whitespace-nowrap">
        <span className="sr-only">from </span>
        {formatValue(field, row.existing[field])}
        <span aria-hidden="true" className="mx-1.5">
          →
        </span>
        <span className="sr-only"> to </span>
        <span className="font-medium text-[var(--mark)]">{text}</span>
      </span>
    );
  }
  return text;
}
