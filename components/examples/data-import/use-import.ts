"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import {
  getMissingRequiredFields,
  profileColumns,
  suggestMapping,
} from "@/registry/default/product/csv-column-mapper/csv-column-mapper-utils";

import { FIELDS, type FieldKey } from "./data";
import {
  buildRows,
  countRows,
  inferDateOrder,
  type DateOrder,
  type Edits,
  type Kept,
  type Row,
  type Source,
} from "./model";

export const STEPS = [
  { id: "upload", name: "Upload" },
  { id: "match", name: "Match" },
  { id: "review", name: "Review" },
  { id: "import", name: "Import" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];
export type Phase = "idle" | "running" | "stopped" | "done" | "undoing" | "undone";
export type Outcome = Record<number, "saved" | "failed">;

const TICK = 45;
/** Rows of the sample that time out the first time they are saved. */
const SAMPLE_FAILURES = [19, 36];

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const go = (step: StepId) => {
  window.location.hash = step;
};

export function useImport() {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );

  const [source, setSource] = useState<Source | null>(null);
  const [mapping, setMapping] = useState<(string | null)[]>([]);
  const [dateChoice, setDateChoice] = useState<DateOrder | null>(null);
  const [edits, setEdits] = useState<Edits>({});
  const [skipped, setSkipped] = useState<number[]>([]);
  const [kept, setKept] = useState<Kept>({});
  const [updateExisting, setUpdateExisting] = useState(true);

  const [phase, setPhase] = useState<Phase>("idle");
  const [planned, setPlanned] = useState<Row[]>([]);
  const [outcome, setOutcome] = useState<Outcome>({});
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const missing = useMemo(
    () => (source ? getMissingRequiredFields(mapping, FIELDS) : []),
    [mapping, source],
  );

  const dates = useMemo(() => {
    const column = mapping.indexOf("since");
    return source && column !== -1 ? source.rows.map((row) => row[column] ?? "").filter(Boolean) : [];
  }, [mapping, source]);
  const inferred = useMemo(() => inferDateOrder(dates), [dates]);
  const dateOrder = dateChoice ?? inferred.order;

  const rows = useMemo(
    () =>
      source ? buildRows({ source, mapping, order: dateOrder, edits, skipped, kept, updateExisting }) : [],
    [source, mapping, dateOrder, edits, skipped, kept, updateExisting],
  );
  const counts = useMemo(() => countRows(rows), [rows]);

  // Each step needs the one before it, however the address was reached.
  const asked = STEPS.find((candidate) => candidate.id === hash)?.id ?? "upload";
  let step: StepId = asked;
  if (!source) step = "upload";
  else if (phase !== "idle") step = "import";
  else if (asked === "import") step = missing.length > 0 ? "match" : "review";
  else if (asked === "review" && missing.length > 0) step = "match";

  const open = useCallback((next: Source) => {
    const profiles = profileColumns(next.headers, next.rows);
    setSource(next);
    setMapping(suggestMapping(next.headers, FIELDS, { profiles }).mapping);
    setDateChoice(null);
    setEdits({});
    setSkipped([]);
    setKept({});
    setUpdateExisting(true);
    setPhase("idle");
    setOutcome({});
    go("match");
  }, []);

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    setSource(null);
    setPhase("idle");
    setOutcome({});
    go("upload");
  }, []);

  const remap = useCallback(
    (next: (string | null)[]) => {
      // A field that now comes from another column starts from that column's text.
      const moved = FIELDS.map((field) => field.key).filter(
        (key) => mapping.indexOf(key) !== next.indexOf(key),
      );
      setMapping(next);
      setEdits((current) =>
        Object.fromEntries(
          Object.entries(current).map(([index, cells]) => [
            index,
            Object.fromEntries(Object.entries(cells).filter(([key]) => !moved.includes(key as FieldKey))),
          ]),
        ),
      );
    },
    [mapping],
  );

  const edit = useCallback((indexes: number[], key: FieldKey, raw: string) => {
    setEdits((current) => {
      const next = { ...current };
      for (const index of indexes) next[index] = { ...next[index], [key]: raw };
      return next;
    });
  }, []);

  const revert = useCallback((index: number, key: FieldKey) => {
    setEdits((current) => {
      const rest = { ...current[index] };
      delete rest[key];
      return { ...current, [index]: rest };
    });
  }, []);

  const skip = useCallback((indexes: number[], skip: boolean) => {
    setSkipped((current) =>
      skip ? [...new Set([...current, ...indexes])] : current.filter((index) => !indexes.includes(index)),
    );
  }, []);

  const keep = useCallback((index: number, key: FieldKey, keep: boolean) => {
    setKept((current) => {
      const rest = (current[index] ?? []).filter((candidate) => candidate !== key);
      return { ...current, [index]: keep ? [...rest, key] : rest };
    });
  }, []);

  const applySuggestions = useCallback(() => {
    setEdits((current) => {
      const next = { ...current };
      for (const row of rows) {
        if (row.status !== "problem") continue;
        for (const key of row.problems) {
          const suggestion = row.cells[key].suggestion;
          if (suggestion) next[row.index] = { ...next[row.index], [key]: suggestion.raw };
        }
      }
      return next;
    });
  }, [rows]);

  const run = useCallback(
    (queue: number[], retry: boolean) => {
      const size = Math.max(1, Math.ceil(queue.length / 60));
      let position = 0;
      setPhase("running");
      const advance = () => {
        const batch = queue.slice(position, position + size);
        position += batch.length;
        setOutcome((current) => {
          const next = { ...current };
          for (const index of batch) {
            next[index] = source?.sample && !retry && SAMPLE_FAILURES.includes(index) ? "failed" : "saved";
          }
          return next;
        });
        if (position < queue.length) timer.current = window.setTimeout(advance, TICK);
        else timer.current = window.setTimeout(() => setPhase("done"), 350);
      };
      timer.current = window.setTimeout(advance, 250);
    },
    [source],
  );

  const start = useCallback(() => {
    const ready = rows.filter((row) => row.status === "new" || row.status === "update");
    if (ready.length === 0) return;
    setPlanned(rows);
    setOutcome({});
    go("import");
    run(ready.map((row) => row.index), false);
  }, [rows, run]);

  const ready = planned.filter((row) => row.status === "new" || row.status === "update");
  const failed = ready.filter((row) => outcome[row.index] === "failed");
  const pending = ready.filter((row) => outcome[row.index] === undefined);

  const stop = () => {
    window.clearTimeout(timer.current);
    setPhase(pending.length > 0 ? "stopped" : "done");
  };
  const resume = () => run(pending.map((row) => row.index), false);
  const retry = () => run(failed.map((row) => row.index), true);

  const undo = () => {
    setPhase("undoing");
    timer.current = window.setTimeout(() => {
      setOutcome({});
      setPhase("undone");
    }, 700);
  };
  const backToReview = () => {
    setPhase("idle");
    setOutcome({});
    go("review");
  };

  return {
    step,
    go,
    source,
    open,
    reset,
    mapping,
    remap,
    missing,
    dates,
    dateOrder,
    dateEvidence: inferred.order === dateOrder ? inferred.evidence : undefined,
    setDateOrder: setDateChoice,
    rows,
    counts,
    edits,
    edit,
    revert,
    skip,
    keep,
    applySuggestions,
    updateExisting,
    setUpdateExisting,
    phase,
    planned,
    ready,
    failed,
    pending,
    outcome,
    start,
    stop,
    resume,
    retry,
    undo,
    backToReview,
    changed: Object.values(edits).some((cells) => Object.keys(cells).length > 0) || skipped.length > 0,
  };
}

export type Import = ReturnType<typeof useImport>;
