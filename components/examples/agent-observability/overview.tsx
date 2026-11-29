"use client";

import { Search, X } from "honestui/icons";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { CAUSE, IN_PROGRESS, OUTCOME, RELEASE, RUNS, clock, count, money, percent, seconds } from "./data";
import { Field } from "./field";
import { stats } from "./model";
import { OutcomeMark, SECONDARY, SHEET, Section, TOKENS } from "./ui";
import { hrefFor, type WatchState } from "./use-watch";

const PAGE = 40;

export function Overview({ state }: { state: WatchState }) {
  const { live } = state;
  const [asking, setAsking] = useState(false);
  const all = stats(RUNS);
  const since = stats(RUNS.filter((run) => run.version === 42));
  const blocked = RUNS.filter((run) => run.cause === "blocked");

  return (
    <div className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto">
      <div className="flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-4 px-4 pt-3 pb-5 lg:px-6 lg:pt-4">
        <div className="flex max-w-[640px] flex-col gap-1">
          <h1
            className="text-[26px] leading-8 font-medium tracking-[-0.022em] outline-none"
            data-slot="page-heading"
            tabIndex={-1}
          >
            Refund agent
          </h1>
          <p className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
            {count(all.total)} runs in 24 hours, {all.failed} failed.{" "}
            {live === 42 ? (
              <span className="text-[var(--caution)]">
                {since.failed} of those came after version 42 went live at {clock(RELEASE)}.
              </span>
            ) : (
              "New runs use version 41 again."
            )}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <p className={SECONDARY}>Version {live} is live</p>
          {live === 42 ? (
            <Button onClick={() => setAsking(true)} size="sm">
              Roll back to 41
            </Button>
          ) : (
            <Button onClick={state.putBack} size="sm" variant="outline">
              Put 42 back
            </Button>
          )}
        </div>
      </div>

      <Field state={state} />

      <div className="flex gap-2 px-2 pt-3 pb-2 max-lg:shrink-0 max-lg:flex-col lg:min-h-0 lg:flex-1">
        <div
          className={cn(SHEET, "shrink-0 px-5 pt-4 pb-5 lg:w-[392px] lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]")}
        >
          <Causes state={state} />
          <Versions />
        </div>
        <RunList state={state} />
      </div>

      <Dialog onOpenChange={setAsking} open={asking}>
        <DialogPopup className={cn(TOKENS, "max-w-[440px]")}>
          <DialogHeader>
            <DialogTitle>Roll back to version 41?</DialogTitle>
            <DialogDescription>New runs use 41 straight away. It looks up every order before it pays.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="flex flex-col gap-2.5 text-sm leading-[22px]">
              {[
                `${IN_PROGRESS} runs in progress finish on 42.`,
                `The ${blocked.length} blocked refunds were never paid. They stay open for a person.`,
                `Runs take about ${((stats(RUNS.filter((run) => run.version === 41)).middle - since.middle) / 1000).toFixed(1)} s longer on 41.`,
              ].map((line) => (
                <li className="flex gap-3" key={line}>
                  <span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-[var(--mid)]" />
                  {line}
                </li>
              ))}
            </ul>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep 42</DialogClose>
            <Button
              onClick={() => {
                setAsking(false);
                state.rollBack();
              }}
            >
              Roll back
            </Button>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </div>
  );
}

function Causes({ state }: { state: WatchState }) {
  const { groups, filter, change } = state;
  return (
    <Section title="What failed">
      {groups.length === 0 ? (
        <p className={cn("pb-2", SECONDARY)}>Nothing failed in this part of the day.</p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          {groups.map((group) => {
            const on = filter.cause === group.id;
            const most = Math.max(...group.hours);
            return (
              <li key={group.id}>
                <button
                  aria-pressed={on}
                  className={cn(
                    "flex w-full cursor-pointer flex-col rounded-[12px] px-2 py-2 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                    on ? "bg-[var(--wash)]" : "hover:bg-[color-mix(in_oklch,var(--wash)_60%,transparent)]",
                  )}
                  onClick={() => change({ cause: on ? null : group.id, outcome: null })}
                  type="button"
                >
                  <span className="flex w-full items-center gap-2">
                    <span className="min-w-0 flex-1 text-sm leading-5">{CAUSE[group.id].title}</span>
                    <span className="text-sm leading-5 font-medium tabular-nums">{group.runs.length}</span>
                  </span>
                  <span className={cn("flex w-full items-end justify-between gap-4", SECONDARY)}>
                    <span className="min-w-0">
                      {group.release ? (
                        <span className="text-[var(--caution)]">New in version 42</span>
                      ) : group.last - group.first < 90 ? (
                        `${clock(group.first)} to ${clock(group.last)}`
                      ) : (
                        "Through the day"
                      )}
                    </span>
                    <svg aria-hidden="true" className="h-4 w-24 shrink-0" preserveAspectRatio="none" viewBox="0 0 96 16">
                      {group.hours.map((value, hour) => {
                        const height = value > 0 ? Math.max(2.5, (value / most) * 16) : 1;
                        return (
                          <rect
                            fill={value > 0 ? "var(--warn)" : "var(--faint)"}
                            height={height}
                            key={hour}
                            rx="1"
                            width="2.6"
                            x={hour * 4}
                            y={16 - height}
                          />
                        );
                      })}
                    </svg>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

/** The two versions on the runs each one answered. */
function Versions() {
  const before = stats(RUNS.filter((run) => run.version === 41));
  const after = stats(RUNS.filter((run) => run.version === 42));
  const rows = [
    { name: "Failed", a: percent(before.failedShare), b: percent(after.failedShare), worse: after.failedShare > before.failedShare },
    { name: "Passed to a person", a: percent(before.handedShare), b: percent(after.handedShare) },
    { name: "Typical time", a: seconds(before.middle), b: seconds(after.middle) },
    { name: "Cost for each run", a: money(before.cost), b: money(after.cost) },
  ];
  return (
    <Section className="pt-6" title="Version 42 against 41">
      <table className="w-full text-sm leading-5 tabular-nums">
        <thead>
          <tr className="text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
            <th className="pb-1.5 text-start [font-weight:400]" scope="col">
              {count(before.total)} and {count(after.total)} runs
            </th>
            <th className="pb-1.5 text-end [font-weight:400]" scope="col">
              41
            </th>
            <th className="w-24 pb-1.5 text-end [font-weight:400]" scope="col">
              42
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="border-t-[0.5px] border-[var(--rule)]" key={row.name}>
              <th className="py-[7px] text-start [font-weight:400]" scope="row">
                {row.name}
              </th>
              <td className="py-[7px] text-end text-[var(--hui-color-foreground-base-secondary)]">{row.a}</td>
              <td className={cn("py-[7px] text-end", row.worse && "font-medium text-[var(--caution)]")}>{row.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function RunList({ state }: { state: WatchState }) {
  const { listed, filter, change, filtered, reset } = state;
  const [shown, setShown] = useState({ list: listed, count: PAGE });
  const visible = shown.list === listed ? shown.count : PAGE;
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [listed]);

  return (
    <section aria-label="Runs" className={cn(SHEET, "flex min-w-0 flex-col overflow-hidden lg:min-h-0 lg:flex-1")}>
      <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-5 py-2">
        <h2 className="text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading">
          {filter.cause ? CAUSE[filter.cause].title : filter.outcome ? OUTCOME[filter.outcome] : "Runs"}
        </h2>
        <p aria-live="polite" className={cn("tabular-nums", SECONDARY)}>
          {count(listed.length)}<span className="sr-only"> {listed.length === 1 ? "run" : "runs"}</span>
        </p>
        {filtered && (
          <Button className="-ms-1" onClick={reset} size="sm" variant="link">
            Clear
          </Button>
        )}
        <div className="relative ms-auto w-44 max-sm:ms-0 max-sm:w-full">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-2.5 top-2 size-4 text-[var(--hui-color-foreground-base-secondary)]"
            strokeWidth={1.75}
          />
          <input
            aria-label="Search runs"
            className="h-8 w-full rounded-[9px] bg-[var(--wash)] ps-8 pe-7 text-[13px] leading-5 outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)] focus-visible:[outline:var(--hui-focus-ring)]"
            onChange={(event) => change({ search: event.target.value })}
            placeholder="Search"
            value={filter.search}
          />
          {filter.search && (
            <button
              aria-label="Clear search"
              className="absolute end-0.5 top-0.5 flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--hui-color-foreground-base-secondary)] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
              onClick={() => change({ search: "" })}
              type="button"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>
      </div>
      <div className="min-h-0 flex-1 px-2 pb-3 lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]" ref={scroller}>
        {listed.length === 0 ? (
          <p className={cn("px-3 py-4", SECONDARY)}>No run matches.</p>
        ) : (
          <ul>
            {listed.slice(0, visible).map((run) => (
              <li key={run.id}>
                <a
                  className="flex min-h-11 items-center gap-3 rounded-[10px] px-3 py-2 text-sm leading-5 tabular-nums outline-none hover:bg-[var(--wash)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2"
                  href={hrefFor(run.id)}
                >
                  <OutcomeMark outcome={run.outcome} />
                  <span className="w-11 shrink-0 text-[var(--hui-color-foreground-base-secondary)]">{clock(run.at)}</span>
                  <span className="min-w-0 flex-1 truncate">{run.request}</span>
                  <span className="w-14 shrink-0 text-end text-[var(--hui-color-foreground-base-secondary)]">
                    {seconds(run.ms)}
                  </span>
                  <span className="w-16 shrink-0 text-end text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                    {money(run.cost)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {listed.length > visible && (
          <div className="px-3 pt-2">
            <Button onClick={() => setShown({ list: listed, count: visible + PAGE })} size="sm" variant="outline">
              Show {Math.min(PAGE, listed.length - visible)} more
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
