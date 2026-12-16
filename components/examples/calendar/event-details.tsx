import * as React from "react";
import { format, parseISO } from "date-fns";
import { Check, Clock3, CopyPlus, MapPin, Pencil, Trash2 } from "honestui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Face, Modal, Tool, quietButton } from "../shared/ui";
import { calendars, guests, hours, layers, type Appointment } from "./schedule";

export function EventDetails({
  event,
  close,
  remove,
  edit,
}: {
  event: Appointment;
  close: () => void;
  remove: () => void;
  edit: (copy: Appointment) => void;
}) {
  return (
    <Modal title={event.title} close={close}>
      <div className="flex flex-col gap-4 text-(--quiet)">
        <div className="flex gap-3">
          <Clock3 className="mt-0.5 size-4.5 shrink-0" aria-hidden />
          <p>
            {format(parseISO(event.date), "EEEE, MMMM d, yyyy")}
            <br />
            {hours(event)}
          </p>
        </div>
        {event.location && (
          <p className="flex items-center gap-3 [overflow-wrap:anywhere]">
            <MapPin className="size-4.5 shrink-0" aria-hidden />
            {event.location}
          </p>
        )}
        <p className="flex items-center gap-3">
          <span
            className="mx-0.5 size-3.5 rounded-[4px]"
            style={{ backgroundColor: calendars[event.layer].color }}
          />
          {calendars[event.layer].label}
        </p>
        {event.notes && (
          <p className="text-[15px] leading-[1.5] font-normal whitespace-pre-wrap text-(--ink) [overflow-wrap:anywhere]">
            {event.notes}
          </p>
        )}
        {event.people.length > 0 && (
          <ul className="space-y-2 border-t border-(--line) pt-4">
            {event.people.map((name) => (
              <li key={name} className="flex items-center gap-2.5 text-(--ink)">
                <Face name={name} className="size-6" />
                {name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-6 flex items-center gap-2 border-t border-(--line) pt-4">
        <Tool label="Delete event" onClick={remove}>
          <Trash2 />
        </Tool>
        <Tool label="Duplicate event" onClick={() => edit({ ...event, id: "" })}>
          <CopyPlus />
        </Tool>
        <Button className="ms-auto" onClick={() => edit(event)}>
          <Pencil /> Edit event
        </Button>
      </div>
    </Modal>
  );
}

const toTime = (minute: number) =>
  [Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, "0")).join(":");
const minutes = (value: string) => {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
};

export function EventEditor({
  initial,
  close,
  save,
}: {
  initial: Appointment;
  close: () => void;
  save: (item: Appointment) => void;
}) {
  const [event, setEvent] = React.useState(initial);
  const [start, setStart] = React.useState(toTime(event.start));
  const [end, setEnd] = React.useState(toTime(event.end));
  const update = (changes: Partial<Appointment>) => setEvent((prev) => ({ ...prev, ...changes }));
  const duration = minutes(end) - minutes(start);
  const invalid = start && end && duration < 30;
  return (
    <Modal title={initial.id ? "Edit event" : "New event"} close={close} className="w-[30rem]">
      <form
        className="flex flex-col gap-3 sm:gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (invalid || !event.title.trim() || !start || !end || !event.date) return;
          save({
            ...event,
            id: event.id || crypto.randomUUID(),
            title: event.title.trim(),
            start: minutes(start),
            end: minutes(end),
          });
        }}
      >
        <Input
          placeholder="Event title"
          aria-label="Event title"
          maxLength={90}
          required
          value={event.title}
          onChange={(e) => update({ title: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[1.4fr_1fr_1fr] max-[23rem]:[--hui-field-padding-inline:6px]">
          <label className="col-span-2 flex min-w-0 flex-col gap-1.5 text-[13px] font-medium sm:col-span-1">
            Date
            <Input
              type="date"
              value={event.date}
              required
              min="0001-01-01"
              max="9999-12-31"
              onChange={(e) => update({ date: e.target.value })}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-[13px] font-medium">
            Starts
            <Input
              type="time"
              required
              value={start}
              onChange={(e) => {
                const value = e.target.value;
                if (value)
                  setEnd(toTime(Math.min(1439, minutes(value) + (duration >= 30 ? duration : 60))));
                setStart(value);
              }}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-[13px] font-medium">
            Ends
            <Input type="time" required value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        {invalid && (
          <p role="alert" className="text-[13px] text-(--hui-color-foreground-danger-primary)">
            Choose at least 30 minutes within one day.
          </p>
        )}
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-[13px] font-medium">Calendar</legend>
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-[repeat(3,1fr)_1.2fr]">
            {layers.map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={event.layer === key}
                className={cn(
                  quietButton,
                  "gap-1.5 rounded-[9px] px-2 py-1.5 text-[13px]",
                  event.layer === key && calendars[key].block,
                )}
                onClick={() => update({ layer: key })}
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: calendars[key].color }}
                />
                {calendars[key].label}
              </button>
            ))}
          </div>
        </fieldset>
        <Input
          aria-label="Location"
          placeholder="Add a location"
          value={event.location}
          maxLength={120}
          onChange={(e) => update({ location: e.target.value })}
        />
        <Textarea
          aria-label="Notes"
          placeholder="Notes"
          rows={2}
          maxLength={1600}
          value={event.notes}
          onChange={(e) => update({ notes: e.target.value })}
        />
        <fieldset className="min-w-0">
          <legend className="mb-2 text-[13px] font-medium">People</legend>
          <div className="grid grid-cols-4 gap-1.5">
            {guests.map((name) => {
              const joined = event.people.includes(name);
              return (
                <button
                  type="button"
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-pressed={joined}
                  className={cn(
                    quietButton,
                    "relative gap-1 rounded-[9px] p-1.5 text-xs aria-pressed:bg-(--selected) max-sm:flex-col sm:gap-2 sm:text-[13px]",
                  )}
                  onClick={() =>
                    update({
                      people: joined ? event.people.filter((n) => n !== name) : [...event.people, name],
                    })
                  }
                >
                  <Face name={name} className="size-6" />
                  {name.split(" ")[0]}
                  {joined && (
                    <Check
                      aria-hidden
                      className="ms-auto size-3 shrink-0 max-sm:absolute max-sm:end-1 max-sm:top-1"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="sticky bottom-0 -mb-5 flex flex-wrap justify-end gap-2 bg-(--hui-color-background-overlay) pt-3 pb-5 sm:-mb-6 sm:pb-6">
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button disabled={!event.title.trim() || !!invalid} type="submit">
            {event.id ? "Save changes" : "Create event"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
