"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import { DAYS, type Range, type Week } from "./data";
import { DAY_END, DAY_START, SNAP, clock, dayText, tidy } from "./model";
import { FOCUS } from "./ui";

const LENGTH = DAY_END - DAY_START;
const share = (minute: number) => `${((minute - DAY_START) / LENGTH) * 100}%`;
const snap = (minute: number) => Math.max(DAY_START, Math.min(DAY_END, Math.round(minute / SNAP) * SNAP));
const TICKS = [6, 10, 14, 18, 22];

/** The week as seven bars. Drag an end, drag a bar, or draw on an empty part to add hours. */
export function WeekEditor({ week, onChange }: { week: Week; onChange: (week: Week) => void }) {
  const [kept, setKept] = useState<Record<number, Range[]>>({});

  const setDay = (day: number, ranges: Range[]) => onChange(week.map((old, index) => (index === day ? tidy(ranges) : old)));
  const toggle = (day: number) => {
    if (week[day].length > 0) {
      setKept({ ...kept, [day]: week[day] });
      return setDay(day, []);
    }
    const like = kept[day] ?? week.find((ranges) => ranges.length > 0) ?? [{ from: 540, to: 1020 }];
    setDay(day, like);
  };

  return (
    <div className="flex flex-col">
      <div aria-hidden="true" className="relative ms-[92px] h-6 text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
        {TICKS.map((hour) => (
          <span
            className={cn("absolute top-0", (hour === 10 || hour === 18) && "max-[374px]:hidden", hour === 6 ? "" : hour === 22 ? "-translate-x-full" : "-translate-x-1/2")}
            key={hour}
            style={{ left: share(hour * 60) }}
          >
            {clock(hour * 60)}
          </span>
        ))}
      </div>
      {DAYS.map((name, day) => (
        <div className="flex h-11 items-center" key={name}>
          <label className="flex h-full w-[92px] shrink-0 cursor-pointer items-center gap-2.5 text-[15px] leading-5">
            <Checkbox className="data-checked:bg-[var(--door)]! data-checked:text-[var(--on-door)]! dark:data-checked:shadow-[0_0_0_1px_var(--rule-strong)]!" aria-label={`Open on ${name}`} checked={week[day].length > 0} onCheckedChange={() => toggle(day)} />
            <span className={cn(week[day].length === 0 && "text-[var(--hui-color-foreground-base-secondary)]")}>{name.slice(0, 3)}</span>
          </label>
          <Track day={name} onChange={(ranges) => setDay(day, ranges)} ranges={week[day]} />
        </div>
      ))}
    </div>
  );
}

function Track({ day, ranges, onChange }: { day: string; ranges: Range[]; onChange: (ranges: Range[]) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [drawing, setDrawing] = useState<Range | null>(null);

  const minuteAt = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    return DAY_START + ((clientX - box.left) / box.width) * LENGTH;
  };

  /** Follows the pointer until it is let go. */
  const follow = (onMove: (minute: number) => void, onDone?: () => void) => {
    const move = (event: globalThis.PointerEvent) => onMove(minuteAt(event.clientX));
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      onDone?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const draw = (event: PointerEvent) => {
    if (event.button !== 0 || event.target !== track.current) return;
    event.preventDefault();
    const origin = Math.floor(minuteAt(event.clientX) / SNAP) * SNAP;
    let next: Range = { from: origin, to: Math.min(DAY_END, origin + 60) };
    setDrawing(next);
    follow(
      (minute) => {
        const other = snap(minute);
        next = other > origin ? { from: origin, to: Math.max(origin + SNAP, other) } : { from: other, to: origin + SNAP };
        setDrawing(next);
      },
      () => {
        setDrawing(null);
        onChange([...ranges, next]);
      },
    );
  };

  const resize = (event: PointerEvent, index: number, edge: "from" | "to") => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).focus();
    const range = ranges[index];
    follow((minute) => onChange(ranges.map((old, at) => (at === index ? bounded({ ...range, [edge]: snap(minute) }, edge) : old))));
  };

  const move = (event: PointerEvent, index: number) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const range = ranges[index];
    const length = range.to - range.from;
    const grip = minuteAt(event.clientX) - range.from;
    follow((minute) => {
      const from = Math.max(DAY_START, Math.min(DAY_END - length, snap(minute - grip)));
      onChange(ranges.map((old, at) => (at === index ? { from, to: from + length } : old)));
    });
  };

  const onKeyDown = (event: KeyboardEvent, index: number, edge: "from" | "to") => {
    const by = { ArrowRight: SNAP, ArrowUp: SNAP, ArrowLeft: -SNAP, ArrowDown: -SNAP, PageUp: 60, PageDown: -60 }[event.key];
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      return onChange(ranges.filter((_, at) => at !== index));
    }
    if (!by) return;
    event.preventDefault();
    const range = ranges[index];
    onChange(ranges.map((old, at) => (at === index ? bounded({ ...range, [edge]: snap(range[edge] + by) }, edge) : old)));
  };

  return (
    <div
      className="relative h-9 min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-[10px] bg-[var(--wash)] select-none"
      data-day={day}
      onPointerDown={draw}
      ref={track}
    >
      {ranges.length === 0 && !drawing && (
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
          Closed
        </span>
      )}
      {ranges.map((range, index) => {
        const wide = range.to - range.from >= 240;
        return (
          <div
            className="absolute inset-y-0 cursor-grab rounded-[10px] bg-[var(--door)] text-[var(--on-door)] transition-[background-color] duration-500 active:cursor-grabbing"
            key={index}
            onPointerDown={(event) => move(event, index)}
            style={{ left: share(range.from), width: `${((range.to - range.from) / LENGTH) * 100}%` }}
          >
            <span
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] whitespace-nowrap tabular-nums",
                !wide && "hidden",
              )}
            >
              <span className="max-sm:hidden">
                {clock(range.from)} to {clock(range.to)}
              </span>
              <span className="text-[12px] sm:hidden">
                {Math.floor(range.from / 60)}–{Math.ceil(range.to / 60)}
              </span>
            </span>
            {(["from", "to"] as const).map((edge) => (
              <span
                aria-label={`${day} ${edge === "from" ? "opens" : "closes"}${ranges.length > 1 ? `, part ${index + 1}` : ""}`}
                aria-valuemax={DAY_END}
                aria-valuemin={DAY_START}
                aria-valuenow={range[edge]}
                aria-valuetext={clock(range[edge])}
                className={cn(
                  "absolute inset-y-0 flex w-6 cursor-ew-resize items-center justify-center rounded-[10px] touch-none",
                  FOCUS,
                  "focus-visible:outline-offset-1",
                  edge === "from" ? "-start-1" : "-end-1",
                )}
                key={edge}
                onKeyDown={(event) => onKeyDown(event, index, edge)}
                onPointerDown={(event) => resize(event, index, edge)}
                role="slider"
                tabIndex={0}
              >
                <span className="h-3.5 w-[3px] rounded-full bg-current opacity-55" />
              </span>
            ))}
          </div>
        );
      })}
      {drawing && (
        <div
          className="pointer-events-none absolute inset-y-0 rounded-[10px] bg-[var(--door)] opacity-60"
          style={{ left: share(drawing.from), width: `${((drawing.to - drawing.from) / LENGTH) * 100}%` }}
        />
      )}
      <span className="sr-only">
        {day}: {dayText(ranges)}
      </span>
    </div>
  );
}

function bounded(range: Range, edge: "from" | "to"): Range {
  if (range.to - range.from >= SNAP) return range;
  return edge === "from" ? { from: range.to - SNAP, to: range.to } : { from: range.from, to: range.from + SNAP };
}
