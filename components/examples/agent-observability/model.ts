import { CAUSE, RELEASE, type CauseId, type Outcome, type Run, type Step, type StepName } from "./data";

export type Filter = { outcome: Outcome | null; cause: CauseId | null; from: number | null; to: number | null; search: string };
export const NO_FILTER: Filter = { outcome: null, cause: null, from: null, to: null, search: "" };

export const inWindow = (run: Run, filter: Filter) =>
  (filter.from === null || run.at >= filter.from) && (filter.to === null || run.at <= filter.to);

export function matches(run: Run, filter: Filter) {
  const words = filter.search.trim().toLowerCase();
  return (
    inWindow(run, filter) &&
    (filter.outcome === null || run.outcome === filter.outcome) &&
    (filter.cause === null || run.cause === filter.cause) &&
    (words === "" || `${run.request} ${run.customer} ${run.order} ${run.id}`.toLowerCase().includes(words))
  );
}

function quantile(values: number[], share: number) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))];
}

export function stats(runs: Run[]) {
  const total = runs.length;
  const of = (outcome: Outcome) => runs.filter((run) => run.outcome === outcome).length;
  const times = runs.map((run) => run.ms);
  return {
    total,
    failed: of("failed"),
    handed: of("handed"),
    done: of("done"),
    failedShare: total ? of("failed") / total : 0,
    handedShare: total ? of("handed") / total : 0,
    middle: quantile(times, 0.5),
    slow: quantile(times, 0.95),
    cost: total ? runs.reduce((sum, run) => sum + run.cost, 0) / total : 0,
  };
}

export type CauseGroup = { id: CauseId; runs: Run[]; hours: number[]; first: number; last: number; release: boolean };

/** Failures by what went wrong, most first. */
export function causes(runs: Run[]): CauseGroup[] {
  return (Object.keys(CAUSE) as CauseId[])
    .map((id) => {
      const own = runs.filter((run) => run.cause === id);
      const hours = Array.from({ length: 24 }, (_, hour) => own.filter((run) => Math.floor(run.at / 60) === hour).length);
      return {
        id,
        runs: own,
        hours,
        first: own[0]?.at ?? 0,
        last: own[own.length - 1]?.at ?? 0,
        /** True when it was never seen before the release. */
        release: own.length > 0 && own[0].at >= RELEASE,
      };
    })
    .filter((group) => group.runs.length > 0)
    .sort((a, b) => b.runs.length - a.runs.length);
}

/** The most recent finished run on 41 for the same kind of request. */
export const counterpart = (runs: Run[], run: Run) =>
  runs.findLast(
    (other) =>
      other.version === 41 &&
      other.outcome === "done" &&
      other.topic === run.topic &&
      other.claimed > other.paid === run.claimed > run.paid,
  );

export type Pair = { name: StepName; left?: Step; right?: Step };

/** Lines up two runs step by step, leaving a hole where one of them skipped something. */
export function align(left: Step[], right: Step[]): Pair[] {
  const table = Array.from({ length: left.length + 1 }, () => new Array<number>(right.length + 1).fill(0));
  for (let i = left.length - 1; i >= 0; i -= 1)
    for (let j = right.length - 1; j >= 0; j -= 1)
      table[i][j] =
        left[i].name === right[j].name ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const pairs: Pair[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length || j < right.length) {
    if (i < left.length && j < right.length && left[i].name === right[j].name) {
      pairs.push({ name: left[i].name, left: left[i], right: right[j] });
      i += 1;
      j += 1;
    } else if (j >= right.length || (i < left.length && table[i + 1][j] >= table[i][j + 1])) {
      pairs.push({ name: left[i].name, left: left[i] });
      i += 1;
    } else {
      pairs.push({ name: right[j].name, right: right[j] });
      j += 1;
    }
  }
  return pairs;
}

/** What has happened by a moment in a run. */
export function soFar(run: Run, at: number) {
  const begun = run.steps.filter((step) => step.start <= at);
  const spent = begun.reduce((sum, step) => {
    const share = step.kind !== "model" ? 0 : Math.min(1, (at - step.start) / (step.end - step.start));
    return sum + step.cost * share;
  }, 0);
  const calls = begun.filter((step) => step.kind === "model");
  return {
    step: begun[begun.length - 1],
    spent,
    context: calls.length > 0 ? calls[calls.length - 1].tokensIn : 0,
  };
}

export function reason(run: Run): string | null {
  switch (run.cause) {
    case "blocked":
      return `It asked to pay the $${run.claimed} the customer named, and ${run.order} cost $${run.paid}. The check stopped it before any money moved.`;
    case "timeout":
      return "The payments service did not answer in 30 seconds, so the run stopped. The refund may need a retry.";
    case "loop":
      return "Every policy search came back empty, and the agent kept rewording it until the limit of seven.";
    default:
      return null;
  }
}
