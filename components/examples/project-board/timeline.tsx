"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { cn } from "@/lib/utils";

import {
  AREAS,
  FIRST_DAY,
  LAST_DAY,
  OPENING,
  TODAY,
  addDays,
  daysBetween,
  formatRange,
  formatShort,
  plural,
  weekdayOf,
  type Task,
} from "./data";
import { byId, clashes, isLate, openSteps, shows, signal, waitingOn } from "./model";
import { StageMark } from "./ui";
import { hrefFor, type ProjectState } from "./use-project";

const DAYS = daysBetween(FIRST_DAY, LAST_DAY) + 1;
const ROW = 34;
const HEAD = 40;
const days = Array.from({ length: DAYS }, (_, index) => addDays(FIRST_DAY, index));
const columnOf = (day: string) => daysBetween(FIRST_DAY, day);
const percent = (column: number) => `${(column / DAYS) * 100}%`;

type Row = { kind: "area"; name: string } | { kind: "task"; task: Task };

export function Timeline({ state }: { state: ProjectState }) {
  const { tasks, people, open } = state;
  const scroller = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState<string | null>(null);
  const [shift, setShift] = useState<{ id: string; by: number } | null>(null);

  // A bar being dragged already counts as moved, so what it breaks shows before it is let go.
  const shifted = shift
    ? tasks.map((task) =>
        task.id === shift.id && task.start && task.due
          ? { ...task, start: addDays(task.start, shift.by), due: addDays(task.due, shift.by) }
          : task,
      )
    : tasks;

  const rows: Row[] = AREAS.flatMap((name) => {
    const inArea = shifted
      .filter((task) => task.area === name && shows(task, people))
      // Rows keep the order they had before the drag, so nothing moves under the pointer.
      .sort((a, b) => {
        const [x, y] = [byId(tasks, a.id)!, byId(tasks, b.id)!];
        return (x.start ?? "9").localeCompare(y.start ?? "9") || (x.due ?? "9").localeCompare(y.due ?? "9");
      });
    return inArea.length > 0
      ? [{ kind: "area" as const, name }, ...inArea.map((task) => ({ kind: "task" as const, task }))]
      : [];
  });
  const rowOf = new Map(rows.flatMap((row, index) => (row.kind === "task" ? [[row.task.id, index] as const] : [])));

  // The view opens with today in sight, a little past the names.
  useEffect(() => {
    const element = scroller.current;
    if (!element || !grid.current) return;
    element.scrollLeft = (columnOf(TODAY) / DAYS) * grid.current.offsetWidth - 120;
  }, []);

  useEffect(() => {
    if (open) scroller.current?.querySelector(`[data-card="${open.id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open]);

  const focus = shift?.id ?? near ?? open?.id;
  const links = shifted.flatMap((task) =>
    task.after.flatMap((id) => {
      const from = byId(shifted, id);
      const [a, b] = [rowOf.get(id), rowOf.get(task.id)];
      if (!from?.due || !task.start || a === undefined || b === undefined) return [];
      const clash = task.stage === "todo" && clashes(shifted, task).some((other) => other.id === id);
      const lit = focus === id || focus === task.id;
      if (!clash && !lit) return [];
      return [{ key: `${id}-${task.id}`, from: from.due, to: task.start, a, b, clash }];
    }),
  );

  const onPointerDown = (event: PointerEvent<HTMLAnchorElement>, task: Task) => {
    if (event.button !== 0 || event.pointerType === "touch" || !grid.current) return;
    const bar = event.currentTarget;
    const origin = event.clientX;
    const size = grid.current.offsetWidth / DAYS;
    let by = 0;
    let moved = false;
    const limit = { min: -columnOf(task.start!), max: DAYS - 1 - columnOf(task.due!) };
    const onMove = (move: globalThis.PointerEvent) => {
      if (Math.abs(move.clientX - origin) > 4) moved = true;
      if (!moved) return;
      by = Math.max(limit.min, Math.min(limit.max, Math.round((move.clientX - origin) / size)));
      setShift({ id: task.id, by });
    };
    const finish = (commit: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      setShift(null);
      if (!moved) return;
      const swallow = (click: MouseEvent) => {
        click.preventDefault();
        click.stopPropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 0);
      bar.focus({ preventScroll: true });
      if (commit && by !== 0)
        state.setDates(task.id, { start: addDays(task.start!, by), due: addDays(task.due!, by) });
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const onKeyDown = (event: KeyboardEvent, task: Task) => {
    const by = event.shiftKey ? { ArrowLeft: -1, ArrowRight: 1 }[event.key] : undefined;
    if (!by || !task.start || !task.due) return;
    event.preventDefault();
    const [start, due] = [addDays(task.start, by), addDays(task.due, by)];
    if (start < FIRST_DAY || due > LAST_DAY) return;
    state.setDates(task.id, { start, due });
  };

  const height = rows.length * ROW;

  return (
    <div className="flex min-h-0 flex-1 px-2 pb-2">
      <div
        className="min-h-0 flex-1 overflow-auto overscroll-contain rounded-[18px] bg-[var(--page)] shadow-[var(--card)] [scrollbar-width:thin]"
        ref={scroller}
      >
        <p className="sr-only" id="timeline-help">
          Press Enter to open. Hold Shift and press the left or right arrow to move by a day.
        </p>
        {rows.length === 0 && <p className="p-6 text-sm">Nothing of theirs here.</p>}
        <div
          className="min-w-[calc(var(--names)+720px)] pb-6 [--names:132px] sm:[--names:224px] xl:[--names:264px]"
          hidden={rows.length === 0}
        >
          <div aria-hidden="true" className="sticky top-0 z-30 flex bg-[var(--page)]" style={{ height: HEAD }}>
            <div className="sticky start-0 z-10 w-(--names) shrink-0 bg-[var(--page)]" />
            <div className="@container relative flex-1">
              {days.map((day, index) =>
                weekdayOf(day) === 1 ? (
                  <span
                    className="absolute inset-y-0 border-s-[0.5px] border-[var(--rule)] ps-2 pt-2.5 text-[13px] leading-5 whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)]"
                    key={day}
                    style={{ left: percent(index) }}
                  >
                    <span className={cn(day <= TODAY && daysBetween(day, TODAY) < 5 && "@max-[900px]:hidden")}>
                      {formatShort(day)}
                    </span>
                  </span>
                ) : null,
              )}
              <Label day={TODAY} name="Today" />
              <Label day={OPENING} name="Opening" strong />
            </div>
          </div>
          <div className="flex">
          <ul className="sticky start-0 z-20 w-(--names) shrink-0 bg-[var(--page)]">
            {rows.map((row) =>
              row.kind === "area" ? (
                <li className="flex items-end px-3 pb-1.5 sm:px-5" key={row.name} style={{ height: ROW }}>
                  <h2
                    className="text-[13px] leading-5 font-normal tracking-normal text-[var(--hui-color-foreground-base-secondary)]"
                    data-slot="section-heading"
                  >
                    {row.name}
                  </h2>
                </li>
              ) : (
                <li className="px-1 sm:px-3" key={row.task.id} style={{ height: ROW }}>
                  <a
                    aria-hidden="true"
                    className={cn(
                      "flex h-full items-center gap-2 rounded-[9px] px-2 text-[13px] leading-5",
                      row.task.stage === "done" && "text-[var(--hui-color-foreground-base-secondary)]",
                      focus === row.task.id && "bg-[var(--wash)]",
                    )}
                    href={hrefFor("timeline", row.task.id)}
                    onPointerEnter={() => setNear(row.task.id)}
                    onPointerLeave={() => setNear(null)}
                    tabIndex={-1}
                  >
                    <StageMark className={cn("max-sm:hidden", row.task.stage === "done" && "text-[var(--mid)]")} stage={row.task.stage} />
                    <span className="truncate">{row.task.title}</span>
                  </a>
                </li>
              ),
            )}
          </ul>

          <div className="relative flex-1" ref={grid} style={{ height }}>
            {days.map((day, index) =>
              weekdayOf(day) === 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 border-s-[0.5px] border-[var(--rule)]"
                  key={day}
                  style={{ left: percent(index) }}
                />
              ) : null,
            )}
            {days.map((day, index) =>
              weekdayOf(day) === 6 ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 bg-[var(--wash)] opacity-70"
                  key={day}
                  style={{ left: percent(index), width: percent(2) }}
                />
              ) : null,
            )}

            <Line day={TODAY} />
            <Line day={OPENING} strong />

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full overflow-visible"
              preserveAspectRatio="none"
              viewBox={`0 0 ${DAYS} ${height}`}
            >
              {links.map(({ key, from, to, a, b, clash }) => {
                const x1 = columnOf(from) + 0.9;
                const x2 = columnOf(to) + 0.1;
                const y1 = a * ROW + ROW / 2;
                const y2 = b * ROW + ROW / 2;
                const pull = Math.max(0.6, Math.min(2.4, Math.abs(x2 - x1) * 0.6));
                return (
                  <path
                    d={`M${x1} ${y1}C${x1 + pull} ${y1} ${x2 - pull} ${y2} ${x2} ${y2}`}
                    fill="none"
                    key={key}
                    stroke={clash ? "var(--warn)" : "var(--rule-strong)"}
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>

            <ul>
              {rows.map((row, index) => {
                if (row.kind === "area" || !row.task.start || !row.task.due) return null;
                const { task } = row;
                const note = signal(shifted, task);
                const length = daysBetween(task.start!, task.due!) + 1;
                const waiting = waitingOn(shifted, task);
                return (
                  <li
                    className={cn(
                      "absolute flex items-center",
                      shift?.id === task.id ? "z-10" : "motion-safe:transition-[left,width] motion-safe:duration-200",
                    )}
                    key={task.id}
                    style={{
                      top: index * ROW,
                      height: ROW,
                      left: percent(columnOf(task.start!)),
                      width: percent(length),
                    }}
                  >
                    <a
                      aria-current={open?.id === task.id ? "true" : undefined}
                      aria-describedby="timeline-help"
                      aria-keyshortcuts="Shift+ArrowLeft Shift+ArrowRight"
                      className={cn(
                        "relative mx-[2px] flex h-[22px] min-w-0 flex-1 cursor-default overflow-hidden rounded-[7px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_10%,var(--page))] outline-none focus-visible:[outline:var(--hui-focus-ring)]",
                        note?.caution && (isLate(task) || task.stage === "todo") && "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1.5px_var(--warn)]",
                        open?.id === task.id && "ring-[1.5px] ring-[var(--hui-color-foreground-base-primary)] ring-offset-2 ring-offset-[var(--page)]",
                      )}
                      data-card={task.id}
                      draggable={false}
                      href={hrefFor("timeline", task.id)}
                      onBlur={() => setNear(null)}
                      onFocus={() => setNear(task.id)}
                      onKeyDown={(event) => onKeyDown(event, task)}
                      onPointerDown={(event) => onPointerDown(event, task)}
                      onPointerEnter={() => setNear(task.id)}
                      onPointerLeave={() => setNear(null)}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "motion-safe:transition-[width] motion-safe:duration-300",
                          task.stage === "done"
                            ? "bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_24%,var(--page))]"
                            : "bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_76%,var(--page))]",
                        )}
                        style={{ width: `${progress(task) * 100}%` }}
                      />
                      <span className="sr-only">
                        {task.title}, {formatRange(task)}, {plural(length, "day")}
                        {waiting.length > 0 && `, ${plural(waiting.length, "task")} to wait for`}
                        {note && `. ${note.text}`}
                      </span>
                    </a>
                    {(shift?.id === task.id || (!shift && focus === task.id && near === task.id)) && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-full z-20 -mb-0.5 rounded-[8px] bg-[var(--raised)] px-2 py-1 text-[13px] leading-5 whitespace-nowrap shadow-[var(--float)]"
                        style={columnOf(task.start!) > DAYS * 0.75 ? { right: 0 } : { left: 0 }}
                      >
                        {formatRange(task)}
                        {note && (
                          <span className={cn("ms-2", note.caution ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]")}>
                            {note.text}
                          </span>
                        )}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** How much of a bar is filled: the share of its steps that are done. */
function progress(task: Task) {
  if (task.stage === "done") return 1;
  return task.steps.length === 0 ? 0 : (task.steps.length - openSteps(task)) / task.steps.length;
}

function Label({ day, name, strong = false }: { day: string; name: string; strong?: boolean }) {
  return (
    <span
      className={cn(
        "absolute top-2 -translate-x-1/2 rounded-[7px] px-1.5 py-0.5 text-[13px] leading-5 whitespace-nowrap",
        strong ? "bg-[var(--hui-color-foreground-base-primary)] text-[var(--page)]" : "bg-[var(--page)] text-[var(--mark)]",
      )}
      style={{ left: percent(columnOf(day) + 0.5) }}
    >
      {name}
    </span>
  );
}

function Line({ day, strong = false }: { day: string; strong?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-y-0 w-px",
        strong ? "bg-[var(--hui-color-foreground-base-primary)]" : "bg-[var(--mark)]",
      )}
      style={{ left: percent(columnOf(day) + 0.5) }}
    />
  );
}
