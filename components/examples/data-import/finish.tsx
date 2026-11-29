"use client";

import { Download, LoaderCircle, RotateCcw } from "honestui/icons";
import { useEffect, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CUSTOMER_COUNT, plural } from "./data";
import { download, leftOutCsv } from "./model";
import { Heading, Key, SECONDARY, SHEET, Strip, type Tone } from "./ui";
import type { Import } from "./use-import";

/** The import as it runs, and what came of it. */
export function Finish({ flow }: { flow: Import }) {
  const { phase, planned, ready, outcome, failed, pending, source } = flow;
  const heading = useRef<HTMLDivElement>(null);
  const settled = phase !== "running" && phase !== "undoing";

  useEffect(() => {
    if (settled) heading.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [settled, phase]);

  if (!source) return null;

  const saved = ready.filter((row) => outcome[row.index] === "saved");
  const added = saved.filter((row) => row.status === "new").length;
  const updated = saved.length - added;
  const leftOut = planned.filter((row) => row.status === "skip" || row.status === "problem");
  const undone = phase === "undone";

  const tones = planned.map((row): Tone => {
    if (row.status === "skip" || row.status === "problem") return "skip";
    if (outcome[row.index] === "saved") return row.status;
    return outcome[row.index] === "failed" ? "problem" : "pending";
  });

  const title = {
    idle: "",
    running: `Importing ${plural(ready.length, "customer")}`,
    stopped: "Import stopped",
    done: failed.length > 0 ? `${saved.length} of ${ready.length} imported` : `${plural(saved.length, "customer")} imported`,
    undoing: "Undoing the import",
    undone: "Import undone",
  }[phase];

  const line = {
    idle: "",
    running: `${saved.length + failed.length} of ${ready.length} done. You can stop at any time.`,
    stopped: `${plural(saved.length, "customer")} saved before you stopped. ${plural(pending.length, "row")} left to go.`,
    done:
      failed.length > 0
        ? `${plural(failed.length, "row")} couldn’t be saved. Nothing else is affected.`
        : `You now have ${(CUSTOMER_COUNT + added).toLocaleString("en-US")} customers.`,
    undoing: "Putting everything back as it was.",
    undone: `Nothing from ${source.name} was kept. Your ${CUSTOMER_COUNT.toLocaleString("en-US")} customers are as they were.`,
  }[phase];

  const downloadLeftOut = () =>
    download(
      `${source.name.replace(/\.[^.]+$/, "")}-left-out.csv`,
      leftOutCsv(source, leftOut.map((row) => ({ index: row.index, reason: row.reason ?? "" }))),
    );

  return (
    <section aria-label="Import" className={cn("h-full overflow-y-auto overscroll-contain", SHEET)}>
      <div className="mx-auto flex w-full max-w-[688px] flex-col px-4 pt-[clamp(32px,14dvh,160px)] pb-12 sm:px-6">
        <header className="flex flex-col gap-2" ref={heading}>
          <Heading className="text-[30px] leading-9 tracking-[-0.026em]">{title}</Heading>
          <p
            className="text-[15px] leading-6 text-pretty text-[var(--hui-color-foreground-base-secondary)] tabular-nums"
            role="status"
          >
            {line}
          </p>
        </header>

        <Strip
          className="mt-9"
          label={
            undone
              ? "No rows saved."
              : `${saved.length} of ${ready.length} rows saved${failed.length > 0 ? `, ${failed.length} failed` : ""}.`
          }
          tones={undone ? tones.map(() => "skip" as const) : tones}
        />

        {!undone && (
          <dl className="mt-8 border-t-[0.5px] border-[var(--rule)]">
            <Line count={added} label="Added" tone="new" />
            <Line count={updated} label="Updated" tone="update" />
            {failed.length > 0 && (
              <Line
                action={
                  settled && (
                    <Button onClick={flow.retry} size="sm" variant="outline">
                      <RotateCcw aria-hidden="true" />
                      Try again
                    </Button>
                  )
                }
                count={failed.length}
                label="Couldn’t be saved"
                note={`${failed.map((row) => row.cells.company.value).join(" and ")} timed out`}
                tone="problem"
              />
            )}
            {leftOut.length > 0 && (
              <Line
                action={
                  settled && (
                    <Button onClick={downloadLeftOut} size="sm" variant="outline">
                      <Download aria-hidden="true" />
                      Download
                    </Button>
                  )
                }
                count={leftOut.length}
                label="Left out"
                note={leftOutNote(leftOut.map((row) => row.status))}
                tone="skip"
              />
            )}
          </dl>
        )}

        <div className="mt-8 flex min-h-9 flex-wrap items-center gap-2">
          {phase === "running" && (
            <Button onClick={flow.stop} variant="outline">
              Stop
            </Button>
          )}
          {phase === "stopped" && (
            <>
              <Button onClick={flow.resume}>Import the other {pending.length}</Button>
              <Button onClick={flow.undo} variant="ghost">
                Undo what was saved
              </Button>
            </>
          )}
          {phase === "done" && (
            <>
              <Button onClick={flow.reset}>Import another file</Button>
              <Button onClick={flow.undo} variant="ghost">
                Undo import
              </Button>
            </>
          )}
          {phase === "undoing" && (
            <Button aria-busy disabled variant="outline">
              <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
              Undoing
            </Button>
          )}
          {undone && (
            <>
              <Button onClick={flow.backToReview}>Back to review</Button>
              <Button onClick={flow.reset} variant="ghost">
                Start over
              </Button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function leftOutNote(statuses: string[]) {
  const problems = statuses.filter((status) => status === "problem").length;
  const others = statuses.length - problems;
  return [problems > 0 && `${problems} not fixed`, others > 0 && `${others} skipped or already up to date`]
    .filter(Boolean)
    .join(", ");
}

function Line({
  tone,
  label,
  count,
  note,
  action,
}: {
  tone: Tone;
  label: string;
  count: number;
  note?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-15 items-center gap-3 border-b-[0.5px] border-[var(--rule)] py-2.5">
      <Key tone={tone} />
      <dt className="min-w-0 flex-1">
        <span className="block text-sm leading-5 font-medium tracking-[-0.006em]">{label}</span>
        {note && <span className={cn("block text-pretty", SECONDARY)}>{note}</span>}
      </dt>
      <dd className="flex shrink-0 items-center gap-4">
        <span className="text-[15px] leading-6 tabular-nums">{count}</span>
        {action}
      </dd>
    </div>
  );
}
