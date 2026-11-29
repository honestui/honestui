"use client";

import { cn } from "@/lib/utils";

import { INSTRUCTIONS, RUNS, STEP, clock, money, seconds, type Run, type Step } from "./data";
import { align, counterpart } from "./model";
import { KindIcon, OutcomeMark, SECONDARY, SHEET } from "./ui";
import { hrefFor, type WatchState } from "./use-watch";

/** A run on 42 beside a run on 41 that was asked for the same thing. */
export function Compare({ run, state }: { run: Run; state: WatchState }) {
  const other = counterpart(RUNS, run);
  if (!other)
    return <p className="px-6 text-sm leading-[22px]">No run on 41 was asked for the same thing today.</p>;
  const pairs = align(other.steps, run.steps);
  const skipped = pairs.filter((pair) => !pair.right && pairs.slice(pairs.indexOf(pair)).some((later) => later.right));
  const alike = RUNS.filter((candidate) => candidate.cause === run.cause && candidate.cause).length;

  return (
    <div className="flex gap-2 px-2 pb-2 max-lg:shrink-0 max-lg:flex-col lg:min-h-0 lg:flex-1">
      <section
        aria-label="Step by step"
        className={cn(SHEET, "min-w-0 px-4 lg:flex-1 py-5 sm:px-6 lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]")}
      >
        <table className="w-full table-fixed border-separate border-spacing-x-2 border-spacing-y-1.5 text-sm leading-5 sm:border-spacing-x-3">
          <caption className="sr-only">The steps of both runs, side by side</caption>
          <thead>
            <tr>
              <Head href={hrefFor(other.id)} run={other} title="Last one like it on 41" />
              <Head run={run} title="This run on 42" />
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {pairs.map((pair, index) => (
              <tr key={index}>
                <Cell empty="Not needed" step={pair.left} />
                <Cell
                  empty={skipped.includes(pair) ? `Skipped: ${STEP[pair.name].label.toLowerCase()}` : "Not reached"}
                  skipped={skipped.includes(pair)}
                  step={pair.right}
                />
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <aside
        aria-label="Why they differ"
        className={cn(SHEET, "shrink-0 px-5 py-5 lg:w-[400px] lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]")}
      >
        <h2 className="text-[18px] leading-6 font-medium tracking-[-0.014em] text-balance" data-slot="section-heading">
          {skipped.length > 0
            ? `Version 42 left out ${skipped.length === 1 ? "a step" : `${skipped.length} steps`}`
            : run.outcome === "handed"
              ? "This one went to a person"
              : "Both took the same steps"}
        </h2>
        <p className="pt-1.5 text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
          {skipped.some((pair) => pair.name === "look_up_order")
            ? run.cause === "blocked"
              ? `It never saw that ${run.order} cost $${run.paid}, so it used the customer’s figure. ${alike} runs failed this way today.`
              : run.outcome === "done"
                ? "It went ahead without seeing what was paid. This time the amounts agreed."
                : "It went to a person without seeing what was paid."
            : "The edit to the instructions made no difference here."}
        </p>

        <h3 className={cn("pt-7 pb-2 [font-weight:400]", SECONDARY)} data-slot="section-heading">
          What changed in the instructions
        </h3>
        <ul className="-mx-2 text-sm leading-[22px]">
          {INSTRUCTIONS.map((line) => (
            <li
              className={cn(
                "flex gap-2.5 rounded-[9px] px-2 py-1.5",
                line.mark === "+" && "bg-[var(--wash)]",
                line.mark !== "+" && "text-[var(--hui-color-foreground-base-secondary)]",
              )}
              key={line.text}
            >
              <span aria-hidden="true" className="w-2.5 shrink-0 text-center">
                {line.mark === "-" ? "−" : line.mark}
              </span>
              <span className={cn(line.mark === "-" && "line-through decoration-[var(--rule-strong)]")}>
                {line.mark && <span className="sr-only">{line.mark === "-" ? "Removed: " : "Added: "}</span>}
                {line.text}
              </span>
            </li>
          ))}
        </ul>
        {state.live === 41 && (
          <p className="pt-6 text-sm leading-[22px]">Version 42 has been rolled back, so new runs look up the order again.</p>
        )}
      </aside>
    </div>
  );
}

function Head({ run, title, href }: { run: Run; title: string; href?: string }) {
  return (
    <th className="px-1 pb-3 text-start align-top [font-weight:400]" scope="col">
      <span className="block text-[15px] leading-6 font-medium tracking-[-0.01em]">
        {href ? (
          <a
            className="rounded-sm underline decoration-[var(--rule-strong)] underline-offset-3 outline-none hover:decoration-current focus-visible:[outline:var(--hui-focus-ring)]"
            href={href}
          >
            {title}
          </a>
        ) : (
          title
        )}
      </span>
      <span className={cn("block tabular-nums", SECONDARY)}>
        {clock(run.at)}, {seconds(run.ms)}, {money(run.cost)}
      </span>
      <span className={cn("block truncate pt-1", SECONDARY)}>“{run.request}”</span>
    </th>
  );
}

function Cell({ step, empty, skipped = false }: { step?: Step; empty: string; skipped?: boolean }) {
  if (!step)
    return (
      <td
        className={cn(
          "h-13 rounded-[12px] border border-dashed px-3 text-[13px]",
          skipped
            ? "border-[var(--warn)] text-[var(--caution)]"
            : "border-[var(--rule)] text-[var(--hui-color-foreground-base-secondary)]",
        )}
      >
        {empty}
      </td>
    );
  return (
    <td className={cn("h-13 rounded-[12px] bg-[var(--wash)] px-3", step.failed && "shadow-[inset_0_0_0_1.5px_var(--warn)]")}>
      <span className="flex items-center gap-2.5">
        {step.failed ? <OutcomeMark className="size-3.5" outcome="failed" /> : <KindIcon className="max-sm:hidden" kind={step.kind} />}
        <span className="min-w-0 flex-1">{STEP[step.name].label}</span>
        <span className="text-[13px] text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
          {seconds(step.end - step.start)}
        </span>
      </span>
    </td>
  );
}
