"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "honestui/icons";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CAUSE, KIND, OUTCOME, STEP, clock, contents, count, money, seconds, type Run, type Step } from "./data";
import { reason, soFar } from "./model";
import { Compare } from "./compare";
import { KindIcon, OutcomeMark, SECONDARY, SHEET } from "./ui";
import { go, hrefFor, type WatchState } from "./use-watch";

/** A replay lasts about this long, however long the run was. */
const REPLAY = 6500;

export function RunView({ run, state }: { run: Run; state: WatchState }) {
  const { compare, listed, tests } = state;
  const index = listed.findIndex((other) => other.id === run.id);
  const newer = listed[index - 1];
  const older = index >= 0 ? listed[index + 1] : undefined;
  const why = reason(run);
  const tested = tests.includes(run.id);

  return (
    <div className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto">
      <div className="flex shrink-0 flex-col gap-4 px-4 pt-1 pb-5 lg:px-6">
        <nav aria-label="Runs" className="-ms-1.5 flex items-center gap-1">
          <a
            className="inline-flex h-8 items-center gap-1 rounded-[9px] pe-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
            href={hrefFor()}
          >
            <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
            All runs
          </a>
          {index >= 0 && (
            <div className="ms-auto flex items-center gap-1">
              <p className={cn("me-1 tabular-nums", SECONDARY)}>
                {count(index + 1)} of {count(listed.length)}
              </p>
              <Button aria-label="Newer run" disabled={!newer} onClick={() => newer && go(newer.id)} size="icon-sm" variant="link">
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button aria-label="Older run" disabled={!older} onClick={() => older && go(older.id)} size="icon-sm" variant="link">
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="flex max-w-[860px] min-w-0 flex-col gap-1.5">
            <h1
              className="text-[26px] leading-8 font-medium tracking-[-0.022em] outline-none"
              data-slot="page-heading"
              tabIndex={-1}
            >
              “{run.request}”
            </h1>
            <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
              {run.customer}, {clock(run.at)}, version {run.version}, {seconds(run.ms)}, {money(run.cost)}
            </p>
            {why ? (
              <p className="flex gap-2 text-sm leading-[22px] text-pretty text-[var(--caution)]">
                <OutcomeMark className="mt-[5px]" label={false} outcome="failed" />
                <span>
                  <span className="sr-only">Failed. </span>
                  {why}
                </span>
              </p>
            ) : (
              <p className="flex items-center gap-2 text-sm leading-[22px]">
                <OutcomeMark label={false} outcome={run.outcome} />
                {OUTCOME[run.outcome]}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button disabled={tested} onClick={() => state.addTest(run.id)} size="sm" variant="outline">
              {tested ? "In the tests" : "Add to tests"}
            </Button>
            {run.version === 42 && (
              <Button onClick={() => go(run.id, compare ? undefined : "compare")} size="sm" variant={compare ? "outline" : "default"}>
                {compare ? "Back to the run" : "Compare with 41"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {compare ? <Compare run={run} state={state} /> : <Trace key={run.id} run={run} />}
    </div>
  );
}

function Trace({ run }: { run: Run }) {
  const [at, setAt] = useState(run.ms);
  const [playing, setPlaying] = useState(false);
  // A failed run opens on the step that failed. Any other opens on its last.
  const [picked, setPicked] = useState<string | null>(run.steps[run.steps.length - 1].id);
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const latest = useRef(at);

  useEffect(() => {
    latest.current = at;
  }, [at]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Reduced motion still replays, but it jumps from step to step.
      const next = Math.min(run.ms, latest.current + ((now - last) / REPLAY) * run.ms);
      last = now;
      latest.current = next;
      setAt(next);
      if (next >= run.ms) return setPlaying(false);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, run.ms]);

  const now = soFar(run, at);
  const step = (!playing && run.steps.find((candidate) => candidate.id === picked)) || now.step || run.steps[0];
  const shownAt = reduced && playing ? (now.step?.start ?? 0) : at;

  const seek = (to: number) => {
    const next = Math.max(0, Math.min(run.ms, to));
    setPlaying(false);
    setAt(next);
    setPicked(soFar(run, next).step?.id ?? run.steps[0].id);
  };
  const choose = (target: Step) => {
    setPlaying(false);
    setAt(target.end);
    setPicked(target.id);
  };
  const fromPointer = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    seek(((clientX - box.left) / box.width) * run.ms);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    fromPointer(event.clientX);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: at + run.ms / 50,
      ArrowLeft: at - run.ms / 50,
      PageUp: at + run.ms / 10,
      PageDown: at - run.ms / 10,
      Home: 0,
      End: run.ms,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    seek(moves[event.key]);
  };

  const most = Math.max(...run.steps.map((candidate) => candidate.tokensIn));
  // A short run has the room to show its steps larger.
  const roomy = run.steps.length <= 7;
  const calls = run.steps.filter((candidate) => candidate.kind === "model");

  return (
    <div className="flex gap-2 px-2 pb-2 max-lg:shrink-0 max-lg:flex-col lg:min-h-0 lg:flex-1">
      <section aria-label="Steps" className={cn(SHEET, "flex min-w-0 flex-col overflow-hidden lg:min-h-0 lg:flex-1")}>
        <div className="flex h-15 shrink-0 items-center gap-4 ps-3 pe-5">
          <Button
            aria-label={playing ? "Pause" : "Replay"}
            onClick={() => {
              if (!playing && at >= run.ms) {
                latest.current = 0;
                setAt(0);
              }
              if (playing) setPicked(now.step?.id ?? run.steps[0].id);
              setPlaying(!playing);
            }}
            size="icon-sm"
            variant="link"
          >
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
          <p className="text-sm leading-5 tabular-nums">
            {seconds(at)} <span className="text-[var(--hui-color-foreground-base-secondary)]">of {seconds(run.ms)}</span>
          </p>
          <dl className="ms-auto flex items-baseline gap-5 text-sm leading-5 tabular-nums">
            <div className="flex gap-1.5">
              <dt className="text-[var(--hui-color-foreground-base-secondary)] max-sm:sr-only">Context</dt>
              <dd>
                {count(now.context)} <span className="text-[var(--hui-color-foreground-base-secondary)] max-sm:sr-only">tokens</span>
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-[var(--hui-color-foreground-base-secondary)] max-sm:sr-only">Spent</dt>
              <dd>{money(now.spent)}</dd>
            </div>
          </dl>
        </div>

        <div className="min-h-0 flex-1 px-3 pb-5 lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]">
          <div className="relative [--names:12px] sm:[--names:196px]">
            {/* The slider covers the bars, so a press anywhere on them moves the moment. */}
            <div className="pointer-events-none absolute inset-y-0 start-[var(--names)] end-3 z-10">
              <div className="relative h-full">
                <span
                  aria-hidden="true"
                  className="absolute top-[26px] bottom-0 w-px -translate-x-1/2 bg-[var(--mark)]"
                  style={{ left: `${(shownAt / run.ms) * 100}%` }}
                />
                <div
                  aria-label="Moment in the run"
                  aria-valuemax={Math.round(run.ms)}
                  aria-valuemin={0}
                  aria-valuenow={Math.round(at)}
                  aria-valuetext={`${seconds(at)}, ${step ? STEP[step.name].label : "Not started"}`}
                  className="pointer-events-auto absolute inset-x-0 top-0 h-9 cursor-ew-resize touch-none rounded-[8px] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                  onKeyDown={onKeyDown}
                  onPointerDown={onPointerDown}
                  onPointerMove={(event) => {
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) fromPointer(event.clientX);
                  }}
                  ref={track}
                  role="slider"
                  tabIndex={0}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-[26px] size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--mark)] shadow-[0_0_0_3px_var(--page)]"
                    style={{ left: `${(shownAt / run.ms) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div aria-hidden="true" className="relative ms-[var(--names)] me-3 h-9">
              <span className="absolute inset-x-0 top-[26px] h-px bg-[var(--rule)]" />
              <span className={cn("absolute start-0 top-0 tabular-nums", SECONDARY)}>0</span>
              <span className={cn("absolute start-1/2 top-0 -translate-x-1/2 tabular-nums", SECONDARY)}>{seconds(run.ms / 2)}</span>
              <span className={cn("absolute end-0 top-0 tabular-nums", SECONDARY)}>{seconds(run.ms)}</span>
            </div>

            <ol className="pt-1">
              {run.steps.map((candidate) => {
                const current = candidate.id === step?.id;
                const begun = candidate.start <= shownAt;
                const share = Math.max(0, Math.min(1, (shownAt - candidate.start) / (candidate.end - candidate.start)));
                return (
                  <li key={candidate.id}>
                    <button
                      aria-current={current ? "step" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center rounded-[10px] text-start outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                        "max-sm:h-14 max-sm:flex-col max-sm:items-stretch max-sm:justify-center max-sm:gap-1",
                        roomy ? "h-13" : "h-9",
                        current ? "bg-[var(--wash)]" : "hover:bg-[color-mix(in_oklch,var(--wash)_60%,transparent)]",
                      )}
                      onClick={() => choose(candidate)}
                      type="button"
                    >
                      <span
                        className={cn(
                          "flex shrink-0 items-center gap-2.5 ps-3 pe-2 text-sm leading-5 sm:w-[var(--names)] transition-colors duration-150",
                          !begun && "text-[var(--hui-color-foreground-base-secondary)]",
                        )}
                      >
                        {candidate.failed ? (
                          <OutcomeMark className="size-3.5" outcome="failed" />
                        ) : (
                          <KindIcon kind={candidate.kind} />
                        )}
                        <span className="truncate">{STEP[candidate.name].label}</span>
                        <span className={cn("ms-auto pe-3 tabular-nums sm:hidden", SECONDARY)}>
                          {seconds(candidate.end - candidate.start)}
                        </span>
                      </span>
                      <span className="relative me-3 h-full flex-1 max-sm:ms-3 max-sm:h-4 max-sm:flex-none">
                        <span
                          className={cn(
                            "absolute top-1/2 min-w-1 -translate-y-1/2 overflow-hidden bg-[var(--faint)]",
                            roomy ? "h-7 rounded-[8px]" : "h-5 rounded-[6px]",
                            "max-sm:h-4 max-sm:rounded-[5px]",
                          )}
                          style={{
                            left: `${(candidate.start / run.ms) * 100}%`,
                            width: `${((candidate.end - candidate.start) / run.ms) * 100}%`,
                          }}
                        >
                          <span
                            className={cn("absolute inset-y-0 start-0", candidate.failed ? "bg-[var(--warn)]" : FILL[candidate.kind])}
                            style={{ width: `${share * 100}%` }}
                          />
                        </span>
                        <Length end={candidate.end} ms={candidate.end - candidate.start} start={candidate.start} total={run.ms} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* What the model had to read at each call. */}
            <div className="mt-6 flex items-end max-sm:flex-col max-sm:items-stretch">
              <p className={cn("shrink-0 ps-3 sm:w-[var(--names)]", SECONDARY)}>Context read</p>
              <div className="relative me-3 h-20 flex-1 max-sm:ms-3 max-sm:flex-none">
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[var(--rule)]" />
                {calls.map((call) => {
                  const height = Math.max(6, (call.tokensIn / most) * 58);
                  return (
                    <span
                      className="absolute bottom-0 flex min-w-1 flex-col items-center justify-end"
                      key={call.id}
                      style={{
                        left: `${(call.start / run.ms) * 100}%`,
                        width: `${((call.end - call.start) / run.ms) * 100}%`,
                        opacity: call.start <= shownAt ? 1 : 0.35,
                      }}
                    >
                      {calls.length < 5 && (
                        <span className={cn("pb-0.5 whitespace-nowrap tabular-nums", SECONDARY)}>{count(call.tokensIn)}</span>
                      )}
                      <span className="w-full rounded-t-[3px] bg-[var(--pale)]" style={{ height }} />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Detail run={run} step={step} />
    </div>
  );
}

const FILL = { model: "bg-[var(--ink)]", tool: "bg-[var(--mid)]", search: "bg-[var(--pale)]", check: "bg-[var(--mid)]" };

/** The length of a bar, on whichever side has room. */
function Length({ start, end, ms, total }: { start: number; end: number; ms: number; total: number }) {
  const before = end / total > 0.84;
  return (
    <span
      className="absolute top-1/2 -translate-y-1/2 px-2 max-sm:hidden text-[13px] leading-5 whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)] tabular-nums"
      style={before ? { right: `${(1 - start / total) * 100}%` } : { left: `${(end / total) * 100}%` }}
    >
      {seconds(ms)}
    </span>
  );
}

function Detail({ run, step }: { run: Run; step: Step }) {
  const { given, gave } = contents(run, step);
  return (
    <aside
      aria-label="Step"
      className={cn(SHEET, "shrink-0 px-5 py-5 lg:w-[400px] lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:thin]")}
    >
      <p className={cn("flex items-center gap-2", SECONDARY)}>
        <KindIcon kind={step.kind} />
        {KIND[step.kind]}
      </p>
      <h2 className="pt-1.5 text-[18px] leading-6 font-medium tracking-[-0.014em]" data-slot="section-heading">
        {STEP[step.name].label}
      </h2>
      {step.failed && run.cause && (
        <p className="pt-1 text-sm leading-[22px] text-[var(--caution)]">{CAUSE[run.cause].title}</p>
      )}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 pt-5 text-sm leading-5 tabular-nums">
        <Fact name="Started" value={seconds(step.start)} />
        <Fact name="Took" value={seconds(step.end - step.start)} />
        {step.kind === "model" && (
          <>
            <Fact name="Read" value={`${count(step.tokensIn)} tokens`} />
            <Fact name="Wrote" value={`${count(step.tokensOut)} tokens`} />
            <Fact name="Cost" value={money(step.cost)} />
          </>
        )}
      </dl>
      <Block title={step.kind === "model" ? "Latest it read" : "Given"} text={given} />
      <Block title={step.kind === "model" ? "Wrote" : "Gave back"} text={gave} warn={step.failed} />
    </aside>
  );
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className={SECONDARY}>{name}</dt>
      <dd className="m-0">{value}</dd>
    </div>
  );
}

function Block({ title, text, warn = false }: { title: string; text: string; warn?: boolean }) {
  const code = text.startsWith("{");
  return (
    <div className="pt-6">
      <h3 className={cn("pb-2 [font-weight:400]", SECONDARY)} data-slot="section-heading">
        {title}
      </h3>
      <div
        className={cn(
          "rounded-[12px] bg-[var(--wash)] px-3.5 py-3 whitespace-pre-wrap [overflow-wrap:anywhere]",
          code ? "text-[12.5px] leading-5 [font-family:var(--hui-font-mono)]" : "text-sm leading-[22px]",
          warn && "shadow-[inset_0_0_0_1.5px_var(--warn)]",
        )}
      >
        {text}
      </div>
    </div>
  );
}
