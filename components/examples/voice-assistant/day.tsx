"use client";

import { motion, useReducedMotion } from "motion/react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import { DAY_END, DAY_START, showHour, showRange, showTime, type Event } from "./data";
import { SECONDARY } from "./ui";
import type { AssistantState } from "./use-assistant";

const HOUR = 52;
const y = (minutes: number) => ((minutes - DAY_START) / 60) * HOUR;
const hours = Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, index) => DAY_START + index * 60);

/** The day Linnet can see. Whatever is being said lights up while it is said. */
export function DayPane({ state }: { state: AssistantState }) {
  const { day, light, card, now } = state;
  const reduced = useReducedMotion();
  const events = [...day.events].sort((a, b) => a.start - b.start);
  const ghost = card?.kind === "change" ? card.from : undefined;
  const gap = light?.kind === "gap" ? light : undefined;
  const ease = reduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

  const clash = (event: Event) =>
    events.filter((other) => other.id !== event.id && other.start < event.end && event.start < other.end);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 [scrollbar-width:thin]">
      <div className="relative mt-2" style={{ height: y(DAY_END) + 10 }}>
        {hours.map((hour) => (
          <div aria-hidden="true" className="absolute inset-x-0 flex items-center gap-3" key={hour} style={{ top: y(hour) }}>
            <span className="w-11 shrink-0 text-end text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
              {showHour(hour)}
            </span>
            <span className="h-px flex-1 bg-[var(--rule)]" />
          </div>
        ))}

        <div className="absolute inset-y-0 start-14 end-0 top-2">
          {ghost && (
            <motion.div
              animate={{ opacity: 1 }}
              aria-hidden="true"
              className="absolute inset-x-0 rounded-[9px] border border-dashed border-[var(--rule-strong)]"
              initial={{ opacity: 0 }}
              style={{ top: y(ghost.start) + 1.5, height: y(ghost.end) - y(ghost.start) - 3 }}
              transition={ease}
            />
          )}
          {gap && (
            <motion.div
              animate={{ opacity: 1 }}
              aria-hidden="true"
              className="absolute inset-x-0 flex items-center rounded-[9px] bg-[color-mix(in_oklch,var(--mark)_11%,var(--page))] px-3 text-[13px] leading-5 font-medium text-[var(--mark)]"
              initial={{ opacity: 0 }}
              key={gap.start}
              style={{ top: y(gap.start) + 1.5, height: y(gap.end) - y(gap.start) - 3 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
            >
              Free
            </motion.div>
          )}
          <ul>
            {events.map((event) => {
              const lit = light?.kind === "event" && light.id === event.id;
              const changed = card?.kind === "change" && card.id === event.id;
              const short = event.end - event.start < 50;
              const over = clash(event);
              const second = over.some((other) => other.start < event.start);
              const past = event.end <= now;
              return (
                <motion.li
                  animate={{ top: y(event.start) + 1.5, height: y(event.end) - y(event.start) - 3 }}
                  className="absolute"
                  initial={false}
                  key={event.id}
                  style={{
                    left: second ? "calc(50% + 1.5px)" : 0,
                    right: over.length > 0 && !second ? "calc(50% + 1.5px)" : 0,
                  }}
                  transition={ease}
                >
                  <button
                    className={cn(
                      "flex size-full min-h-6 cursor-pointer overflow-hidden rounded-[9px] px-3 text-start text-[13px] leading-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,color] motion-safe:duration-300",
                      short ? "items-center gap-2" : "flex-col gap-0.5 py-2",
                      lit
                        ? "bg-[var(--ink)] text-[var(--page)]"
                        : "bg-[var(--wash)] hover:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_7%,var(--page))]",
                      changed && !lit && "shadow-[inset_0_0_0_1.5px_var(--ink)]",
                    )}
                    onClick={() => state.tap(`When is ${event.spoken}?`)}
                    type="button"
                  >
                    <span className={cn("truncate font-medium", past && !lit && "text-[var(--hui-color-foreground-base-secondary)]")}>
                      {event.title}
                    </span>
                    <span
                      className={cn(
                        "max-w-full truncate tabular-nums",
                        short && "ms-auto shrink-0",
                        lit ? "opacity-75" : "text-[var(--hui-color-foreground-base-secondary)]",
                      )}
                    >
                      {short ? showTime(event.start) : event.note ? `${showTime(event.start)}, ${event.note}` : showRange(event)}
                      <span className="sr-only">{short && ` to ${showTime(event.end)}`}</span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -start-1 end-0 flex items-center"
            style={{ top: y(now) - 4 }}
          >
            <span className="size-2 rounded-full bg-[var(--mark)]" />
            <span className="h-px flex-1 bg-[var(--mark)]" />
          </div>
        </div>
      </div>

      {day.reminders.length > 0 && (
        <section aria-labelledby="reminders" className="pt-6">
          <h3 className={cn("pb-1 font-normal", SECONDARY)} data-slot="section-heading" id="reminders">
            Reminders
          </h3>
          <ul>
            {[...day.reminders]
              .sort((a, b) => a.at - b.at)
              .map((reminder) => (
                <li key={reminder.id}>
                  <label
                    className={cn(
                      "-mx-2 flex min-h-9 cursor-pointer items-center gap-3 rounded-[9px] px-2 text-sm leading-5 motion-safe:transition-colors motion-safe:duration-300",
                      light?.kind === "reminder" && light.id === reminder.id && "bg-[var(--ink)] text-[var(--page)]",
                    )}
                  >
                    <Checkbox checked={reminder.done} onCheckedChange={(done) => state.setDone(reminder.id, done)} />
                    <span className={cn("min-w-0 flex-1 truncate", reminder.done && "text-[var(--hui-color-foreground-base-secondary)]")}>
                      {reminder.text}
                    </span>
                    <span className="text-[13px] tabular-nums opacity-70">{showTime(reminder.at)}</span>
                  </label>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
