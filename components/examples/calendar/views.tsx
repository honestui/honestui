import * as React from "react";
import {
  addDays,
  format,
  getDaysInMonth,
  isSameDay,
  isSameMonth,
  isWeekend,
  startOfMonth,
} from "date-fns";
import { MapPin, Plus } from "honestui/icons";
import { cn } from "@/lib/utils";
import { Face, focusRing, quietButton, sectionTitle } from "../shared/ui";
import {
  calendars,
  dateId,
  eventLabel,
  hours,
  monday,
  placeEvents,
  time,
  weekDays,
  type Appointment,
} from "./schedule";

type ViewProps = {
  day: Date;
  now: Date;
  events: Appointment[];
  select: (date: Date) => void;
  create: (date: Date, start?: number) => void;
  open: (item: Appointment) => void;
};

function People({ names }: { names: string[] }) {
  return (
    <span
      className="mt-auto flex -space-x-1.5 pt-0.5 @max-[115px]/event:pt-px @max-[115px]/event:[&>span]:size-4 @max-[62px]/event:hidden"
      aria-hidden
    >
      {names.slice(0, 3).map((person) => (
        <Face key={person} name={person} className="size-5 text-[9px] ring-[1.5px] ring-(--paper)" />
      ))}
      {names.length > 3 && (
        <span className="relative flex size-5 items-center justify-center rounded-full bg-(--paper) text-[10px] font-medium text-(--quiet)">
          +{names.length - 3}
        </span>
      )}
    </span>
  );
}

function WeekHeader({
  days,
  day,
  now,
  select,
  compact = false,
}: {
  days: Date[];
  day: Date;
  now: Date;
  select: (date: Date) => void;
  compact?: boolean;
}) {
  return (
    <div className="flex shrink-0 border-b border-(--line)">
      {!compact && (
        <span className="flex w-16 shrink-0 items-center justify-center text-xs text-(--quiet)">
          Local
        </span>
      )}
      {days.map((date) => (
        <button
          key={dateId(date)}
          className={cn(
            focusRing,
            "flex min-w-0 flex-1 cursor-pointer items-center justify-center font-medium text-(--quiet) hover:bg-(--hover)",
            compact
              ? "flex-col gap-1 py-2.5 text-xs"
              : "h-14 gap-1 border-s border-(--line) text-[13px]",
          )}
          onClick={() => select(date)}
          aria-label={`Show ${format(date, "EEEE, MMMM d")}`}
          aria-pressed={isSameDay(date, day)}
        >
          {format(date, "EEE")}
          <span
            className={cn(
              "flex items-center justify-center rounded-[7px] font-[580] tracking-[-.015em] text-(--ink)",
              compact ? "size-8 text-[17px]" : "size-7 text-[15px]",
              isSameDay(date, day) && "bg-(--selected)",
              isSameDay(date, now) && "bg-[#cd3c2b] text-white dark:bg-[#ff7360] dark:text-[#23110c]",
            )}
          >
            {format(date, "d")}
          </span>
        </button>
      ))}
    </div>
  );
}

type Drag = { item: Appointment; offset: number; target: Appointment };
const percent = (minutes: number) => (minutes * 100) / 1440 + "%";
const pastMidnight = (date: Date) => date.getHours() * 60 + date.getMinutes();
function minuteAt(y: number, element: HTMLElement) {
  const bounds = element.getBoundingClientRect();
  return ((y - bounds.top) / bounds.height) * 1440;
}
const quarter = (value: number) => Math.round(value / 15) * 15;

export function TimeGrid({
  day,
  now,
  events,
  select,
  create,
  open,
  single,
  move,
  scrollTo,
}: ViewProps & {
  single: boolean;
  move: (item: Appointment) => void;
  scrollTo?: number;
}) {
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const days = single ? [day] : weekDays(day);
  const scroll = React.useRef<HTMLDivElement>(null);
  const todayVisible = days.some((date) => isSameDay(date, now));
  const current = pastMidnight(now);

  React.useLayoutEffect(() => {
    const element = scroll.current;
    if (!element) return;
    const start = scrollTo === undefined ? 465 : Math.min(465, Math.max(0, scrollTo - 60));
    const unit = element.scrollHeight / 1440;
    element.scrollTop =
      scrollTo !== undefined && (scrollTo + 90) * unit > element.clientHeight + start * unit
        ? (scrollTo - 100) * unit
        : start * unit;
  }, [scrollTo, single]);

  function position(e: React.DragEvent<HTMLDivElement>, date: Date, dragging: Drag) {
    const duration = dragging.item.end - dragging.item.start;
    const start = Math.max(
      0,
      Math.min(1439 - duration, quarter(minuteAt(e.clientY, e.currentTarget) - dragging.offset)),
    );
    return { ...dragging.item, date: dateId(date), start, end: start + duration };
  }

  return (
    <>
      <WeekHeader {...{ day, days, now, select }} />
      <div
        ref={scroll}
        role="region"
        aria-label="Schedule"
        tabIndex={0}
        className={cn(
          focusRing,
          "min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin] [--hour:clamp(3.875rem,calc((100dvh-7.5rem)/10),6.25rem)]",
        )}
      >
        <div className="relative flex h-[calc(24*var(--hour))]">
          <div className="relative w-16 shrink-0">
            {Array.from({ length: 24 }, (_, i) => {
              if (todayVisible && Math.abs(i * 60 - current) < 17) return null;
              return (
                <span
                  key={i}
                  className={cn(
                    "absolute inset-x-0 text-center text-xs tabular-nums text-(--quiet)",
                    i !== 0 && "-translate-y-1/2",
                  )}
                  style={{ top: percent(i * 60) }}
                >
                  {i % 12 || 12} {i < 12 ? "AM" : "PM"}
                </span>
              );
            })}
            {todayVisible && (
              <span
                className="absolute inset-x-0 -translate-y-1/2 text-center text-xs tabular-nums font-medium text-[#ca3523] dark:text-[#ff8a7d]"
                style={{ top: percent(current) }}
              >
                {time(current, false)}
              </span>
            )}
          </div>
          {days.map((date) => {
            const id = dateId(date);
            const entries = events.filter((e) => e.date === id);
            const today = isSameDay(now, date);
            const target = drag?.target.date === id ? drag.target : null;
            return (
              <div
                key={id}
                className={cn(
                  "relative min-w-0 flex-1 border-s border-(--line)",
                  !single && isWeekend(date) && "bg-[color-mix(in_oklch,var(--ink)_1.7%,transparent)]",
                )}
                onDragOver={(e) => {
                  if (drag) {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    const next = position(e, date, drag);
                    if (next.start !== target?.start || next.date !== target.date)
                      setDrag({ ...drag, target: next });
                  }
                }}
                onDrop={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  move(position(e, date, drag));
                  setDrag(null);
                }}
              >
                <button
                  type="button"
                  aria-label={`Create event on ${format(date, "EEEE, MMMM d")}`}
                  className={cn(focusRing, "absolute inset-0 flex w-full cursor-crosshair flex-col")}
                  onClick={(e) =>
                    create(
                      date,
                      e.detail
                        ? Math.max(0, Math.min(1365, quarter(minuteAt(e.clientY, e.currentTarget))))
                        : 540,
                    )
                  }
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <span key={i} className="w-full flex-1 border-b border-(--line)" />
                  ))}
                </button>
                {placeEvents(entries).map(({ event, column, columns }) => {
                  const duration = event.end - event.start;
                  const tall = duration >= 75;
                  return (
                    <button
                      key={event.id}
                      type="button"
                      aria-label={eventLabel(event)}
                      title={eventLabel(event)}
                      className={cn(
                        "@container/event absolute z-1 flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-[8px] p-1.5 text-start text-[13px] leading-[17px] min-[960px]:px-2 min-[960px]:pt-2 transition-[filter,box-shadow] hover:brightness-[.97] hover:shadow-sm dark:hover:brightness-115 min-[1360px]:text-[13.5px]",
                        focusRing,
                        calendars[event.layer].block,
                        drag?.item.id === event.id && "opacity-40",
                        columns > 1 && "px-1 min-[960px]:px-1.5",
                        duration < 52 && "justify-center py-0 min-[960px]:pt-0",
                      )}
                      style={{
                        top: `calc(${percent(event.start)} + 2px)`,
                        height: `calc(${percent(duration)} - 4px)`,
                        insetInlineStart: `calc(${(100 * column) / columns}% + 2px)`,
                        width: `calc(${100 / columns}% - 4px)`,
                      }}
                      draggable
                      onDragStart={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", event.title);
                        setDrag({
                          item: event,
                          offset: (duration * (e.clientY - rect.top)) / rect.height,
                          target: event,
                        });
                      }}
                      onDragEnd={() => setDrag(null)}
                      onClick={() => open(event)}
                    >
                      {event.layer === "focus" && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 opacity-[.055] [background:repeating-linear-gradient(-47deg,currentColor_0_1px,transparent_1px_6px)]"
                        />
                      )}
                      <span className="relative flex w-full shrink-0 gap-1.5">
                        <span
                          className="my-0.5 w-[3px] shrink-0 rounded-full @max-[72px]/event:hidden"
                          style={{ backgroundColor: calendars[event.layer].color }}
                        />
                        <span
                          className={cn(
                            "min-w-0 font-[590] tracking-[-.0125em] @max-[72px]/event:text-xs",
                            duration >= 60
                              ? "line-clamp-2 text-wrap leading-[15px] [overflow-wrap:anywhere] @min-[115px]/event:line-clamp-1 @min-[115px]/event:leading-[17px]"
                              : "truncate",
                          )}
                        >
                          {event.title}
                        </span>
                      </span>
                      {duration >= 52 && (
                        <span className="relative mt-0.5 w-full shrink-0 truncate text-xs leading-[15px] font-[440] @min-[115px]/event:leading-4">
                          <span className="@min-[115px]/event:hidden">
                            {time(event.start, false)}
                            <span className="@max-[72px]/event:hidden">–{time(event.end, false)}</span>
                          </span>
                          <span className="hidden @min-[115px]/event:inline">{hours(event)}</span>
                        </span>
                      )}
                      {tall && event.people.length > 0 && <People names={event.people} />}
                    </button>
                  );
                })}
                {today && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 h-[1.5px] bg-[#f0513f] before:absolute before:z-10 before:-start-[3px] before:top-1/2 before:size-[7px] before:-translate-y-1/2 before:rounded-full before:bg-inherit"
                    style={{ top: percent(current) }}
                  />
                )}
                {target && (
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-x-0.5 z-20 truncate rounded-[8px] border border-current px-2 py-1 text-xs font-semibold shadow",
                      calendars[target.layer].block,
                    )}
                    style={{ top: percent(target.start), height: percent(target.end - target.start) }}
                  >
                    {time(target.start)}
                    <br />
                    {target.title}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export function Month({
  day,
  now,
  events,
  select,
  create,
  open,
  compact,
}: ViewProps & { compact: boolean }) {
  const start = monday(startOfMonth(day));
  const weeks = Math.ceil((getDaysInMonth(day) + ((startOfMonth(day).getDay() + 6) % 7)) / 7);
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="grid grid-cols-7 pt-3 pb-2 text-center text-[13px] text-(--quiet) md:border-b md:border-(--line) md:pb-3">
        {weekDays(day).map((d) => (
          <span key={dateId(d)}>{format(d, "EEE")}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 auto-rows-fr max-md:shrink-0 max-md:border-b max-md:border-(--line) max-md:pb-3 md:flex-1">
        {Array.from({ length: weeks * 7 }, (_, i) => {
          const date = addDays(start, i),
            id = dateId(date),
            items = events.filter((e) => e.date === id);
          const label = format(date, "MMMM d");
          if (compact) {
            return (
              <button
                key={id}
                aria-label={`Show ${label}, ${items.length} events`}
                aria-pressed={isSameDay(day, date)}
                onClick={() => select(date)}
                className={cn(
                  focusRing,
                  "flex h-[clamp(2.875rem,6.4dvh,3.5rem)] min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-[8px] hover:bg-(--hover)",
                  !isSameMonth(date, day) && "text-(--quiet)",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-[8px] text-[16px] font-[560]",
                    isSameDay(now, date) && "font-semibold text-[#c8372a] dark:text-[#ff8a7d]",
                    isSameDay(day, date) &&
                      (isSameDay(now, date)
                        ? "bg-[#cd3c2b] text-white dark:text-white"
                        : "bg-(--ink) text-(--paper)"),
                  )}
                >
                  {format(date, "d")}
                </span>
                <span aria-hidden className="flex h-1.5 justify-center gap-0.5">
                  {items.slice(0, 4).map((e) => (
                    <span
                      key={e.id}
                      className="size-1.5 rounded-full"
                      style={{ background: calendars[e.layer].color }}
                    />
                  ))}
                </span>
              </button>
            );
          }
          return (
            <div
              key={id}
              className={cn(
                "group min-h-[7.5rem] min-w-0 border-e border-b border-(--line) p-1",
                !isSameMonth(date, day) && "bg-(--wash) text-(--quiet)",
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  className={cn(
                    quietButton,
                    "size-7 justify-center rounded-[7px] p-0 font-[550]",
                    isSameDay(date, day) && "bg-(--selected)",
                    isSameDay(now, date) && "bg-[#cd3c2b] text-white hover:bg-[#9e2c1e]",
                  )}
                  onClick={() => select(date)}
                  aria-label={`Show ${label}, ${items.length} events`}
                >
                  {format(date, "d")}
                </button>
                <button
                  aria-label={`New event on ${label}`}
                  className={cn(
                    quietButton,
                    "size-7 justify-center rounded-[8px] p-1 pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                  )}
                  onClick={() => create(date)}
                >
                  <Plus aria-hidden className="size-4" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {items.slice(0, 3).map((e) => (
                  <button
                    key={e.id}
                    onClick={() => open(e)}
                    aria-label={eventLabel(e)}
                    className={cn(
                      focusRing,
                      "w-full cursor-pointer truncate rounded-[5px] px-1.5 py-0.5 text-start text-[12.5px] font-[540] hover:underline",
                      calendars[e.layer].block,
                    )}
                  >
                    {e.title}
                  </button>
                ))}
                {items.length > 3 && (
                  <button className={quietButton} onClick={() => select(date)}>
                    +{items.length - 3} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {compact && (
        <div className="px-4 pb-8">
          <DayAgenda date={day} events={events} create={create} open={open} />
        </div>
      )}
    </div>
  );
}

export function Agenda({
  day,
  now,
  events,
  select,
  create,
  open,
  single,
}: ViewProps & { single: boolean }) {
  const days = weekDays(day);
  return (
    <>
      <WeekHeader days={days} day={day} now={now} compact select={select} />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        {(single ? [day] : days).map((date) => (
          <DayAgenda key={dateId(date)} date={date} events={events} create={create} open={open} />
        ))}
      </div>
    </>
  );
}

function DayAgenda({
  date,
  events,
  create,
  open,
}: Pick<ViewProps, "events" | "create" | "open"> & { date: Date }) {
  const items = events.filter((e) => e.date === dateId(date));
  return (
    <section className="mt-4 [@media(max-height:36rem)]:mt-3">
      <h2
        data-slot="day-heading"
        className="mb-2.5 flex items-center justify-between text-base font-[600] tracking-[-.02em]"
      >
        {format(date, "EEEE, MMM d")}
        <button
          aria-label={`Create event on ${format(date, "MMMM d")}`}
          className={cn(quietButton, "p-1.5")}
          onClick={() => create(date)}
        >
          <Plus aria-hidden className="size-4.5" />
        </button>
      </h2>
      {items.map((e) => (
        <button
          type="button"
          key={e.id}
          aria-label={eventLabel(e)}
          className={cn(
            focusRing,
            "mb-2.5 flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] p-3.5 text-start [@media(max-height:36rem)]:py-3",
            calendars[e.layer].block,
          )}
          onClick={() => open(e)}
        >
          <span
            className="my-0.5 w-[3px] shrink-0 self-stretch rounded-full"
            style={{ backgroundColor: calendars[e.layer].color }}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className={cn(sectionTitle, "[overflow-wrap:anywhere]")}>{e.title}</span>
            <span className="flex flex-col gap-x-3 gap-y-1 text-[13px] leading-[18px] [@media(max-height:36rem)]:flex-row [@media(max-height:36rem)]:flex-wrap">
              <span>{hours(e)}</span>
              {e.location && (
                <span className="flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{e.location}</span>
                </span>
              )}
            </span>
          </span>
          {e.people.length > 0 && <People names={e.people} />}
        </button>
      ))}
      {!items.length && <p className="text-sm text-(--quiet)">No events scheduled</p>}
    </section>
  );
}
