"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

import { useUndoableAction } from "@/registry/default/product/undoable-action/undoable-action";

import { RUN, RUNS, type Run } from "./data";
import { NO_FILTER, causes, inWindow, matches, stats, type Filter } from "./model";

/** Stands in for the request a real console would send. */
const request = () => new Promise<void>((resolve) => window.setTimeout(resolve, 400));

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const hrefFor = (id?: string, mode?: "compare") => (id ? `#run/${id}${mode ? `/${mode}` : ""}` : "#runs");
export function go(id?: string, mode?: "compare") {
  window.location.hash = hrefFor(id, mode);
}

export function useWatch() {
  const [filter, setFilter] = useState<Filter>(NO_FILTER);
  const [live, setLive] = useState<41 | 42>(42);
  const [tests, setTests] = useState<string[]>([]);
  const undoable = useUndoableAction({ duration: 8000, max: 1 });

  // The address holds the open run, so links, Back, and reload all work.
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [place, id, mode] = hash.split("/");
  const run: Run | undefined = place === "run" ? RUN.get(id) : undefined;

  const listed = useMemo(() => RUNS.filter((candidate) => matches(candidate, filter)).reverse(), [filter]);
  const span = useMemo(() => RUNS.filter((candidate) => inWindow(candidate, filter)), [filter]);
  const summary = useMemo(() => stats(span), [span]);
  const groups = useMemo(() => causes(span), [span]);

  const act = (message: string, apply: () => void, undo: () => void) =>
    undoable.run({
      message,
      apply: () => {
        apply();
        return undo;
      },
      commit: request,
    });

  return {
    filter,
    change: (patch: Partial<Filter>) => setFilter((current) => ({ ...current, ...patch })),
    reset: () => setFilter(NO_FILTER),
    filtered: filter !== NO_FILTER && Object.values(filter).some((value) => value !== null && value !== ""),
    listed,
    summary,
    groups,
    run,
    compare: mode === "compare",
    live,
    tests,
    undoable,
    rollBack: () => act("New runs use version 41", () => setLive(41), () => setLive(42)),
    putBack: () => act("New runs use version 42", () => setLive(42), () => setLive(41)),
    addTest: (runId: string) =>
      act(
        "Added to the tests",
        () => setTests((all) => [...all, runId]),
        () => setTests((all) => all.filter((other) => other !== runId)),
      ),
  };
}

export type WatchState = ReturnType<typeof useWatch>;
