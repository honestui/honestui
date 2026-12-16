"use client";

import * as React from "react";
import { addDays, addMonths, format, parseISO } from "date-fns";
import { Check, ChevronLeft, ChevronRight, PanelLeft, Plus, Search } from "honestui/icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import {
  Account,
  focusRing,
  Modal,
  NavigationSheet,
  quietButton,
  SearchField,
  SidebarHeader,
  sidebarLabel,
  workspaceTitle,
  Tool,
  useCompactLayout,
  useNotice,
  Workspace,
} from "../shared/ui";
import { EventDetails, EventEditor } from "./event-details";
import { Agenda, Month, TimeGrid } from "./views";
import {
  byTime,
  calendars,
  dateId,
  hours,
  layers,
  sampleWeek,
  time,
  type Appointment,
  type Layer,
} from "./schedule";

function watchClock(update: () => void) {
  const id = window.setInterval(update, 15000);
  return () => window.clearInterval(id);
}
function localTime() {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm");
}

type Panel = { kind: "view" | "edit"; item: Appointment } | { kind: "search" };
type View = "Day" | "Week" | "Month";

function EventSearch({
  items,
  open,
  close,
}: {
  items: Appointment[];
  open: (event: Appointment) => void;
  close: () => void;
}) {
  const [value, setValue] = React.useState("");
  const matches = items.filter((e) =>
    [e.title, e.notes, e.location, ...e.people]
      .join(" ")
      .toLowerCase()
      .includes(value.trim().toLowerCase()),
  );
  return (
    <Modal title="Search events" close={close} className="w-[32rem]">
      <SearchField label="Search by event, person or place" value={value} onChange={setValue} />
      <div className="mt-3 max-h-[48dvh] overflow-y-auto">
        {matches.map((e) => (
          <button
            key={e.id}
            onClick={() => open(e)}
            className={cn(quietButton, "flex w-full gap-3 text-start")}
          >
            <span
              className="h-8 w-1 shrink-0 rounded-full"
              style={{ background: calendars[e.layer].color }}
            />
            <span className="truncate font-medium">
              {e.title}
              <span className="block text-xs font-normal text-(--quiet)">
                {format(parseISO(e.date), "EEE, MMM d")} · {hours(e)}
              </span>
            </span>
          </button>
        ))}
        {!matches.length && <p className="py-8 text-center text-(--quiet)">No events found</p>}
      </div>
    </Modal>
  );
}

function MiniCalendar({
  day,
  now,
  month,
  browse,
  choose,
}: {
  day: Date;
  now: Date;
  month: Date;
  browse: (date: Date) => void;
  choose: (date: Date) => void;
}) {
  return (
    <Calendar
      mode="single"
      required
      weekStartsOn={1}
      selected={day}
      today={now}
      month={month}
      onMonthChange={browse}
      onSelect={choose}
      className="mx-auto w-full p-0 [--hui-space-9:30px] [--hui-space-8:28px] [--hui-color-background-accent-emphasis:#cd3c2b] [&_table]:w-full [&_td_button]:rounded-[7px] [&_td_button]:text-[13px]"
      classNames={{
        caption_label: "text-sm font-[580] tracking-[-.015em]",
        weekday: "h-7 w-[14.28%] text-center text-xs font-medium text-(--quiet)",
        outside: "opacity-60",
        selected: "[&>button]:bg-[#cd3c2b] [&>button]:text-white [&>button]:hover:bg-[#ad3122]",
        month_grid: "w-full table-fixed",
      }}
    />
  );
}

export function CalendarApp() {
  // The server renders a stable example date. On hydration the week follows the viewer's local clock.
  const stamp = React.useSyncExternalStore(watchClock, localTime, () => "2026-12-16T10:15");
  const small = useCompactLayout();
  const now = parseISO(stamp);
  const [chosen, setChosen] = React.useState<Date | null>(null);
  const [browsing, browse] = React.useState<Date | null>(null);
  const day = chosen ?? now;
  const [view, setView] = React.useState<View | null>(null);
  const mode = view ?? (small ? "Day" : "Week");
  const [hidden, setHidden] = React.useState<Layer[]>([]);
  const [collapsed, setCollapsed] = React.useState(false);
  const [panel, setPanel] = React.useState<Panel | null>(null);
  const [scrollTo, setScrollTo] = React.useState<number>();
  const [changes, setChanges] = React.useState<Map<string, Appointment | null>>(() => new Map());
  const today = stamp.slice(0, 10);
  const sample = React.useMemo(() => sampleWeek(parseISO(today)), [today]);
  const items = [
    ...sample.filter((item) => !changes.has(item.id)),
    ...Array.from(changes.values()).filter((item): item is Appointment => !!item),
  ].sort(byTime);
  const events = items.filter((e) => !hidden.includes(e.layer));
  const next = events
    .filter(
      (e) => e.date > today || (e.date === today && e.end > now.getHours() * 60 + now.getMinutes()),
    )
    .slice(0, 3);
  const { notice, notify } = useNotice();
  const close = () => setPanel(null);
  const show = (layer: Layer) => setHidden((prev) => prev.filter((k) => k !== layer));
  const go = (date: Date, minute?: number) => {
    setChosen(date);
    browse(null);
    setScrollTo(minute);
  };
  const select = (date: Date) => {
    go(date);
    setView("Day");
  };
  const open = (item: Appointment) => setPanel({ kind: "view", item });
  const edit = (item: Appointment) => setPanel({ kind: "edit", item });
  const create = (date: Date, start = 540) =>
    edit({
      id: "",
      title: "",
      date: dateId(date),
      start,
      end: start + 60,
      layer: layers.find((k) => !hidden.includes(k)) ?? "studio",
      people: [],
      location: "",
      notes: "",
    });
  function save(item: Appointment) {
    const exists = items.some((i) => i.id === item.id);
    setChanges((prev) => new Map(prev).set(item.id, item));
    show(item.layer);
    go(parseISO(item.date), item.start);
    close();
    notify(exists ? "Event updated" : "Event created");
  }

  function remove(item: Appointment) {
    setChanges((prev) => new Map(prev).set(item.id, null));
    close();
    notify("Event deleted", () => setChanges((prev) => new Map(prev).set(item.id, item)));
  }

  function move(item: Appointment) {
    const old = items.find((i) => i.id === item.id);
    if (!old || (old.date === item.date && old.start === item.start)) return;
    setChanges((prev) => new Map(prev).set(item.id, item));
    notify(`Moved to ${format(parseISO(item.date), "EEE")} at ${time(item.start)}`, () =>
      setChanges((prev) => new Map(prev).set(item.id, old)),
    );
  }

  function shift(direction: number) {
    go(
      mode === "Month"
        ? addMonths(day, direction)
        : addDays(day, direction * (mode === "Week" ? 7 : 1)),
    );
  }

  function sidebar(dismiss?: () => void) {
    return (
      <div className="flex h-full min-h-0 flex-col">
        <SidebarHeader name="Tempo" collapse={dismiss ? undefined : () => setCollapsed(true)}>
          <span
            aria-hidden
            className="flex size-6 flex-col overflow-hidden rounded-[6px] bg-white text-center text-[13px] leading-[18px] font-[640] tracking-tight text-[#252428] shadow-[0_1px_3px_#0001,0_0_0_1px_#1112]"
          >
            <span className="h-1.5 bg-gradient-to-b from-[#fe735e] to-[#ef432e]" />
            {format(now, "d")}
          </span>
        </SidebarHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 [scrollbar-width:thin]">
          <MiniCalendar
            month={browsing ?? day}
            browse={browse}
            day={day}
            now={now}
            choose={(date) => {
              dismiss?.();
              go(date);
              if (mode === "Month") setView("Day");
            }}
          />
          <section className="mt-4 border-t border-(--line) pt-4">
            <h2 data-slot="section-title" className={cn(sidebarLabel, "mb-1.5 px-1.5")}>
              My calendars
            </h2>
            {layers.map((layer) => {
              const enabled = !hidden.includes(layer);
              return (
                <label
                  key={layer}
                  className={cn(quietButton, "relative flex w-full gap-2.5 px-1.5 font-[470]")}
                >
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={enabled}
                    onChange={() =>
                      setHidden((prev) =>
                        prev.includes(layer) ? prev.filter((k) => k !== layer) : [...prev, layer],
                      )
                    }
                  />
                  <span
                    className="flex size-4 items-center justify-center rounded-[5px] border-[1.5px] peer-focus-visible:[outline:var(--hui-focus-ring)] peer-focus-visible:outline-offset-2"
                    style={{
                      borderColor: calendars[layer].color,
                      background: enabled ? calendars[layer].color : undefined,
                    }}
                  >
                    {enabled && <Check className="size-3 text-white" strokeWidth={3} aria-hidden />}
                  </span>
                  {calendars[layer].label}
                </label>
              );
            })}
          </section>
          {!!next.length && (
            <section className="mt-4 border-t border-(--line) pt-4 pb-4">
              <h2 data-slot="section-title" className={cn(sidebarLabel, "mb-1.5 px-1.5")}>
                Up next
              </h2>
              {next.map((event) => (
                <button
                  key={event.id}
                  onClick={() => {
                    dismiss?.();
                    go(parseISO(event.date), event.start);
                    open(event);
                  }}
                  className={cn(quietButton, "flex w-full gap-2.5 px-1.5 text-start")}
                >
                  <span
                    className="h-8 w-[3px] shrink-0 rounded-lg"
                    style={{ backgroundColor: calendars[event.layer].color }}
                  />
                  <span className="min-w-0 truncate font-[540]">
                    {event.title}
                    <span className="mt-0.5 block text-xs leading-4 font-[440] text-(--quiet)">
                      {event.date === today ? "Today" : format(parseISO(event.date), "EEE, MMM d")} ·{" "}
                      {time(event.start)}
                    </span>
                  </span>
                </button>
              ))}
            </section>
          )}
        </div>
        <div className="mx-3 border-t border-(--line) py-3">
          <Account />
        </div>
      </div>
    );
  }

  const props = { day, now, events, select, create, open };
  return (
    <Workspace>
      {!collapsed && (
        <aside className="hidden w-62 shrink-0 border-e border-(--line) bg-(--wash) min-[73rem]:block">
          {sidebar()}
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center gap-2 border-b border-(--line) p-3 sm:min-h-16 md:px-5 lg:gap-3 lg:px-6">
          <NavigationSheet label="Open calendars" className="lg:inline-flex min-[73rem]:hidden">
            {sidebar}
          </NavigationSheet>
          {collapsed && (
            <Tool
              className="max-[73rem]:hidden"
              label="Show sidebar"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeft />
            </Tool>
          )}
          <h1
            data-slot="calendar-title"
            aria-live="polite"
            className={cn(
              workspaceTitle,
              "me-auto flex items-baseline gap-1.5 tabular-nums sm:me-0 md:me-2",
            )}
          >
            {format(day, "MMMM")}{" "}
            <span className="font-[440] text-(--quiet)">{format(day, "yyyy")}</span>
          </h1>
          <div className="order-2 flex items-center max-sm:me-auto sm:order-none">
            <Tool label={`Previous ${mode.toLowerCase()}`} onClick={() => shift(-1)}>
              <ChevronLeft />
            </Tool>
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-[8px] px-3 shadow-none max-[22rem]:px-2"
              onClick={() => go(now)}
            >
              Today
            </Button>
            <Tool label={`Next ${mode.toLowerCase()}`} onClick={() => shift(1)}>
              <ChevronRight />
            </Tool>
          </div>
          <div
            role="group"
            aria-label="Calendar view"
            className="order-3 flex gap-0.5 rounded-[10px] bg-(--hover) p-[3px] sm:order-none sm:ms-auto"
          >
            {(["Day", "Week", "Month"] as const).map((option) => (
              <button
                type="button"
                key={option}
                aria-pressed={mode === option}
                onClick={() => setView(option)}
                className={cn(
                  focusRing,
                  "cursor-pointer rounded-[7px] px-2 py-1 text-[13px] font-[480] max-[22rem]:px-1.5 text-(--quiet) hover:text-(--ink) aria-pressed:bg-(--paper) aria-pressed:font-[560] aria-pressed:text-(--ink) aria-pressed:shadow-[0_1px_3px_#0002] lg:px-3.5",
                )}
              >
                {option}
              </button>
            ))}
          </div>
          <Tool label="Search events" onClick={() => setPanel({ kind: "search" })}>
            <Search />
          </Tool>
          <Button
            aria-label="New event"
            onClick={() => create(day)}
            className="h-9 rounded-[9px] max-[56rem]:w-9 max-[56rem]:p-0"
          >
            <Plus aria-hidden strokeWidth={1.9} />
            <span className="max-[56rem]:hidden">New event</span>
          </Button>
          <div className="order-1 h-0 basis-full sm:hidden" />
        </header>
        {mode === "Month" ? (
          <Month {...props} compact={small} select={small ? go : select} />
        ) : small ? (
          <Agenda {...props} single={mode === "Day"} />
        ) : (
          <TimeGrid {...props} move={move} scrollTo={scrollTo} single={mode === "Day"} />
        )}
      </div>
      {panel?.kind === "search" && (
        <EventSearch
          items={items}
          close={close}
          open={(event) => {
            go(parseISO(event.date), event.start);
            show(event.layer);
            open(event);
          }}
        />
      )}
      {panel?.kind === "edit" && <EventEditor initial={panel.item} save={save} close={close} />}
      {panel?.kind === "view" && (
        <EventDetails event={panel.item} edit={edit} close={close} remove={() => remove(panel.item)} />
      )}
      {notice}
    </Workspace>
  );
}
