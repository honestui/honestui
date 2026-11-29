"use client";

import { X } from "honestui/icons";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CAUSE, MINUTES, OUTCOME, RELEASE, RUNS, clock, count, seconds, type Outcome, type Run } from "./data";
import { matches } from "./model";
import { OutcomeMark, SECONDARY } from "./ui";
import { go, type WatchState } from "./use-watch";

/** The plot lines up with the page: its labels start at the gutter, and it ends at the other one. */
const gutter = (width: number) => (width > 640 ? 24 : 16);
const leftOf = (width: number) => gutter(width) + 44;
const TOP = 34;
const BOTTOM = 26;
const FAST = Math.log(900);
const SLOW = Math.log(48_000);
const TICKS = [1000, 5000, 20_000];
const HOURS = Array.from({ length: 9 }, (_, index) => index * 180);

type Size = { width: number; height: number };
const xOf = (at: number, { width }: Size) => leftOf(width) + (at / MINUTES) * (width - leftOf(width) - gutter(width));
const atOf = (x: number, { width }: Size) =>
  Math.max(0, Math.min(MINUTES, ((x - leftOf(width)) / (width - leftOf(width) - gutter(width))) * MINUTES));
const yOf = (ms: number, { height }: Size) =>
  TOP + (1 - (Math.log(ms) - FAST) / (SLOW - FAST)) * (height - TOP - BOTTOM);

/** Every run of the day: when it ran, how long it took, and how it ended. */
export function Field({ state }: { state: WatchState }) {
  const { filter, change, summary, live } = state;
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [near, setNear] = useState<Run | null>(null);
  const [brush, setBrush] = useState<{ from: number; to: number } | null>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The window itself is drawn as a band, so dots outside it only fade.
  const lit = useMemo(() => new Set(RUNS.filter((run) => matches(run, filter)).map((run) => run.id)), [filter]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context || !size) return;
    const ratio = window.devicePixelRatio || 1;
    element.width = Math.round(size.width * ratio);
    element.height = Math.round(size.height * ratio);
    // The theme's class lands a moment after its name does.
    const draw = () => {
      const style = getComputedStyle(element);
      const color = (name: string) => style.getPropertyValue(name).trim();
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, size.width, size.height);
      const scale = size.width > 640 ? 1 : 0.8;
      const diamond = 4.8 * scale;
      const order: Outcome[] = ["done", "handed", "failed"];
      for (const outcome of order)
        for (const run of RUNS) {
          if (run.outcome !== outcome) continue;
          const x = xOf(run.at, size);
          const y = yOf(run.ms, size);
          context.globalAlpha = lit.has(run.id) ? 1 : 0.14;
          context.beginPath();
          if (outcome === "failed") {
            context.moveTo(x, y - diamond);
            context.lineTo(x + diamond, y);
            context.lineTo(x, y + diamond);
            context.lineTo(x - diamond, y);
            context.closePath();
            context.fillStyle = color("--warn");
            context.fill();
            context.strokeStyle = color("--canvas");
            context.lineWidth = 1;
            context.stroke();
          } else if (outcome === "handed") {
            context.arc(x, y, 2.6 * scale, 0, Math.PI * 2);
            context.strokeStyle = color("--mid");
            context.lineWidth = 1.3;
            context.stroke();
          } else {
            context.arc(x, y, 2 * scale, 0, Math.PI * 2);
            context.fillStyle = color("--dot");
            context.fill();
          }
        }
      context.globalAlpha = 1;
    };
    draw();
    const later = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(later);
  }, [size, lit, resolvedTheme]);

  const point = (event: PointerEvent) => {
    const box = frame.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const closest = (x: number, y: number) => {
    if (!size) return null;
    let best: Run | null = null;
    let distance = 12;
    for (const run of RUNS) {
      if (!lit.has(run.id)) continue;
      const dx = xOf(run.at, size) - x;
      if (Math.abs(dx) > distance) continue;
      // A failure is easier to hit than the dots around it.
      const reach = Math.hypot(dx, yOf(run.ms, size) - y) * (run.outcome === "failed" ? 0.6 : 1);
      if (reach < distance) {
        best = run;
        distance = reach;
      }
    }
    return best;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !size) return;
    const origin = point(event);
    const touch = event.pointerType === "touch";
    const target = event.currentTarget;
    let range: { from: number; to: number } | null = null;
    const onMove = (move: globalThis.PointerEvent) => {
      const x = move.clientX - target.getBoundingClientRect().left;
      if (touch || (!range && Math.abs(x - origin.x) < 5)) return;
      const ends = [atOf(origin.x, size), atOf(x, size)].sort((a, b) => a - b);
      range = { from: ends[0], to: ends[1] };
      setNear(null);
      setBrush(range);
    };
    const finish = (commit: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      setBrush(null);
      if (!commit) return;
      if (range) return change(range);
      const run = closest(origin.x, origin.y);
      if (run) go(run.id);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const failures = RUNS.filter((run) => run.outcome === "failed" && lit.has(run.id));
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step && failures.length > 0) {
      event.preventDefault();
      const index = near ? failures.findIndex((run) => run.id === near.id) : step > 0 ? -1 : failures.length;
      setNear(failures[Math.max(0, Math.min(failures.length - 1, index + step))]);
    }
    if (event.key === "Enter" && near) go(near.id);
    if (event.key === "Escape") setNear(null);
  };

  const band = brush ?? (filter.from !== null && filter.to !== null ? { from: filter.from, to: filter.to } : null);
  const counts: Record<Outcome, number> = { failed: summary.failed, handed: summary.handed, done: summary.done };

  return (
    <section aria-label="Every run today" className="shrink-0">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 px-2 lg:px-4">
        {(["failed", "handed", "done"] as const).map((outcome) => (
          <button
            aria-pressed={filter.outcome === outcome}
            className={cn(
              "flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] px-2 text-[13px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
              filter.outcome === outcome
                ? "bg-[var(--tab)] shadow-[var(--card)]"
                : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
            )}
            key={outcome}
            onClick={() => change({ outcome: filter.outcome === outcome ? null : outcome, cause: null })}
            type="button"
          >
            <OutcomeMark label={false} outcome={outcome} />
            {OUTCOME[outcome]} <span className="tabular-nums">{count(counts[outcome])}</span>
          </button>
        ))}
        {filter.from !== null && filter.to !== null ? (
          <Button
            className="ms-auto"
            onClick={() => change({ from: null, to: null })}
            size="sm"
            variant="link"
          >
            <span className="tabular-nums">
              {clock(filter.from)} to {clock(filter.to)}
            </span>
            <X aria-hidden="true" />
            <span className="sr-only">Show the whole day</span>
          </Button>
        ) : (
          <p className={cn("ms-auto px-2 max-md:hidden", SECONDARY)}>Drag to look at part of the day</p>
        )}
      </div>

      <div
        aria-describedby="field-help"
        aria-label={`${count(summary.total)} runs by time and duration`}
        className="relative h-[230px] cursor-crosshair touch-pan-y rounded-[12px] outline-none select-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 lg:h-[clamp(210px,27dvh,300px)]"
        onBlur={() => setNear(null)}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerLeave={() => setNear(null)}
        onPointerMove={(event) => {
          if (brush || event.pointerType === "touch") return;
          const { x, y } = point(event);
          setNear(closest(x, y));
        }}
        ref={frame}
        role="application"
        tabIndex={0}
      >
        <p className="sr-only" id="field-help">
          Use the left and right arrow keys to go through failed runs, and Enter to open one. The same runs are listed
          below.
        </p>
        <p aria-live="polite" className="sr-only">
          {near && `${clock(near.at)}, ${near.request}, ${OUTCOME[near.outcome]}`}
        </p>
        {size && (
          <svg aria-hidden="true" className="absolute inset-0 size-full" height={size.height} width={size.width}>
            {band && (
              <rect
                fill="var(--mark)"
                height={size.height - TOP - BOTTOM + 10}
                opacity="0.09"
                rx="6"
                width={Math.max(1, xOf(band.to, size) - xOf(band.from, size))}
                x={xOf(band.from, size)}
                y={TOP - 6}
              />
            )}
            {TICKS.map((ms) => (
              <g key={ms}>
                <path d={`M${leftOf(size.width)} ${yOf(ms, size)}H${size.width - gutter(size.width)}`} stroke="var(--rule)" />
                <text
                  className="fill-[var(--hui-color-foreground-base-secondary)] text-[12px] tabular-nums"
                  dominantBaseline="middle"
                  x={gutter(size.width)}
                  y={yOf(ms, size)}
                >
                  {ms / 1000} s
                </text>
              </g>
            ))}
            {HOURS.filter((_, index) => size.width > 640 || index % 2 === 0).map((at) => (
              <text
                className="fill-[var(--hui-color-foreground-base-secondary)] text-[12px] tabular-nums"
                key={at}
                textAnchor={at === 0 ? "start" : at === MINUTES ? "end" : "middle"}
                x={xOf(at, size)}
                y={size.height - 6}
              >
                {clock(at)}
              </text>
            ))}
            <path
              d={`M${xOf(RELEASE, size)} ${TOP - 8}V${size.height - BOTTOM + 4}`}
              stroke="var(--hui-color-foreground-base-primary)"
            />
            <text
              className="fill-[var(--hui-color-foreground-base-secondary)] text-[12px]"
              textAnchor="end"
              x={xOf(RELEASE, size) - 8}
              y={TOP - 14}
            >
              {size.width > 640 ? "Version 41" : "41"}
            </text>
            <text
              className="fill-[var(--hui-color-foreground-base-primary)] text-[12px] font-medium"
              x={xOf(RELEASE, size) + 8}
              y={TOP - 14}
            >
              {size.width > 640 ? `Version 42${live === 41 ? ", rolled back" : ""}` : "42"}
            </text>
          </svg>
        )}
        <canvas aria-hidden="true" className="absolute inset-0 size-full" ref={canvas} />
        {size && near && !brush && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-4 -translate-1/2 rounded-full shadow-[0_0_0_1.5px_var(--hui-color-foreground-base-primary)]"
              style={{ left: xOf(near.at, size), top: yOf(near.ms, size) }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-20 w-64 rounded-[12px] bg-[var(--raised)] px-3 py-2.5 shadow-[var(--float)]"
              style={{
                left: Math.max(8, Math.min(size.width - 264, xOf(near.at, size) - 128)),
                ...(yOf(near.ms, size) > size.height / 2
                  ? { bottom: size.height - yOf(near.ms, size) + 16 }
                  : { top: yOf(near.ms, size) + 16 }),
              }}
            >
              <p className="line-clamp-2 text-[13px] leading-5">{near.request}</p>
              <p className={cn("tabular-nums", SECONDARY)}>
                {clock(near.at)}, {seconds(near.ms)}
              </p>
              {near.outcome !== "done" && (
                <p className={cn("pt-1 text-[13px] leading-5", near.outcome === "failed" && "text-[var(--caution)]")}>
                  {near.cause ? CAUSE[near.cause].title : OUTCOME[near.outcome]}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
