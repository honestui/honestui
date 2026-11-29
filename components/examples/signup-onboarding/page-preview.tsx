"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { Cover } from "./covers";
import { DAYS, KINDS, type Service } from "./data";
import { DAY_END, DAY_START, NEXT, clock, money, openText, slots, span } from "./model";
import { type Booking, type Draft } from "./store";
import { FOCUS, Tick } from "./ui";

/** How far the page has got. Parts nobody has been asked about are outlines. */
export type Parts = { name: boolean; hours: boolean; services: boolean };

/** The booking page itself. It is the real one, with the answers given so far. */
export function BookingPage({
  draft,
  slug,
  parts,
  onBook,
  onCancel,
  className,
}: {
  draft: Draft;
  slug: string;
  parts: Parts;
  /** Without it the page can be looked at and not used. */
  onBook?: (booking: Booking) => void;
  onCancel?: () => void;
  className?: string;
}) {
  const { kind, name, week, booking } = draft;
  const services = (draft.services ?? []).filter((service) => service.name.trim());
  const [picked, setPicked] = useState<string | null>(null);
  const [ahead, setAhead] = useState<number | null>(null);
  const [start, setStart] = useState<number | null>(null);

  const service = services.find((candidate) => candidate.id === picked) ?? services[0];
  const day = NEXT.find((candidate) => candidate.ahead === ahead) ?? firstOpen(draft, service);
  const times = week && day && service ? slots(week, day.day, day.ahead, service.minutes) : [];
  const time = start !== null && times.includes(start) ? start : times[0];
  const status = week && parts.hours ? openText(week) : null;

  return (
    <section
      aria-label={name ? `${name}, the booking page` : "Your booking page"}
      className={cn(
        "flex w-full max-w-[372px] flex-col overflow-hidden rounded-[26px] bg-[var(--sheet)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--card)]",
        className,
      )}
      inert={!onBook}
    >
      <div className="relative h-[148px] shrink-0 overflow-hidden bg-[var(--gap)]">
        <AnimatePresence initial={false}>
          {kind && (
            <motion.div
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0"
              exit={{ opacity: 0 }}
              initial={{ opacity: 0, scale: 1.06 }}
              key={kind}
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <Cover kind={kind} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {booking ? (
        <Booked booking={booking} draft={draft} onCancel={onCancel} />
      ) : (
        <div className="flex flex-col gap-4 px-5 pt-4 pb-5">
          <div className="min-h-[50px]">
            {name.trim() ? (
              <h2 className="text-[22px] leading-7 font-medium tracking-[-0.026em] [overflow-wrap:anywhere]" data-slot="section-heading">
                {name}
              </h2>
            ) : (
              <Blank className="my-1.5 h-4 w-40" />
            )}
            {kind || status ? (
              <p className="text-[14px] leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
                {kind && KINDS[kind].line}
                {kind && status && ". "}
                {status && <span className={cn(status.open && "text-[var(--good)]")}>{status.text}</span>}
              </p>
            ) : (
              <Blank className="my-1 h-3 w-28" />
            )}
          </div>

          <ul aria-label="What to book" className="flex flex-col">
            {parts.services && services.length > 0
              ? services.slice(0, 4).map((candidate) => (
                  <li className="border-t border-[var(--rule)]" key={candidate.id}>
                    <button
                      aria-pressed={candidate.id === service?.id}
                      className={cn("flex min-h-12 w-full cursor-pointer items-center gap-3 py-2 text-start text-[15px] leading-5", FOCUS)}
                      onClick={() => {
                        setPicked(candidate.id);
                        setStart(null);
                      }}
                      type="button"
                    >
                      <span
                        className={cn(
                          "flex size-[18px] shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                          candidate.id === service?.id ? "bg-[var(--door)] text-[var(--on-door)]" : "shadow-[inset_0_0_0_1.5px_var(--rule-strong)]",
                        )}
                      >
                        {candidate.id === service?.id && <Tick className="size-3" />}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{candidate.name}</span>
                      <span className="text-[14px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                        {span(candidate.minutes)}
                      </span>
                      <span className="w-11 text-end tabular-nums">{money(candidate.price)}</span>
                    </button>
                  </li>
                ))
              : [128, 92, 110].map((width) => (
                  <li className="flex h-12 items-center gap-3 border-t border-[var(--rule)]" key={width}>
                    <Blank className="size-[18px] rounded-full" />
                    <Blank className="h-3" style={{ width }} />
                    <Blank className="ms-auto h-3 w-8" />
                  </li>
                ))}
          </ul>

          <div aria-label="Day" className="grid grid-cols-7 gap-1" role="group">
            {NEXT.map((candidate) => {
              const open = week && parts.hours ? week[candidate.day] : null;
              const free = !!open && (!service || slots(week!, candidate.day, candidate.ahead, service.minutes).length > 0);
              const chosen = parts.hours && free && candidate.ahead === day?.ahead;
              return (
                <button
                  aria-label={`${DAYS[candidate.day]} ${candidate.date} December`}
                  aria-pressed={chosen}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1.5 transition-colors duration-200 disabled:cursor-default",
                    FOCUS,
                    chosen && "bg-[var(--door)] text-[var(--on-door)]",
                  )}
                  disabled={!free}
                  key={candidate.ahead}
                  onClick={() => {
                    setAhead(candidate.ahead);
                    setStart(null);
                  }}
                  type="button"
                >
                  <span className={cn("text-[12px] leading-4", !chosen && "text-[var(--hui-color-foreground-base-secondary)]")}>
                    {DAYS[candidate.day].slice(0, 2)}
                  </span>
                  <span className={cn("text-[15px] leading-5 tabular-nums", open && !free && "text-[var(--hui-color-foreground-base-secondary)] line-through decoration-[var(--rule-strong)]")}>
                    {candidate.date}
                  </span>
                  {/* The day's hours, from six in the morning at the top. */}
                  <svg className="h-7 w-1.5" preserveAspectRatio="none" viewBox="0 0 6 28">
                    <rect className={chosen ? "fill-current opacity-25" : "fill-[var(--gap)]"} height="28" rx="3" width="6" />
                    {open?.map((range) => (
                      <rect
                        className={cn("transition-all duration-300", chosen ? "fill-current" : "fill-[var(--door)]")}
                        height={((range.to - range.from) / (DAY_END - DAY_START)) * 28}
                        key={range.from}
                        rx="3"
                        width="6"
                        y={((range.from - DAY_START) / (DAY_END - DAY_START)) * 28}
                      />
                    ))}
                  </svg>
                </button>
              );
            })}
          </div>

          <div aria-label="Time" className="grid grid-cols-4 gap-1.5" role="group">
            {parts.services && parts.hours
              ? times.slice(0, 8).map((minute) => (
                  <button
                    aria-pressed={minute === time}
                    className={cn(
                      "flex h-9 cursor-pointer items-center justify-center rounded-[10px] text-[14px] tabular-nums transition-colors duration-200",
                      FOCUS,
                      minute === time ? "bg-[var(--door)] text-[var(--on-door)]" : "bg-[var(--wash)] hover:bg-[var(--faint)]",
                    )}
                    key={minute}
                    onClick={() => setStart(minute)}
                    type="button"
                  >
                    {clock(minute)}
                  </button>
                ))
              : Array.from({ length: 4 }, (_, index) => <Blank className="h-9 rounded-[10px]" key={index} />)}
          </div>

          <button
            className={cn(
              "flex h-11 cursor-pointer items-center justify-center rounded-[12px] text-[15px] font-medium transition-colors duration-300 disabled:cursor-default",
              FOCUS,
              parts.services ? "bg-[var(--door)] text-[var(--on-door)]" : "bg-[var(--gap)]",
            )}
            onClick={() => {
              if (!onBook || !service || !day) return;
              if (time !== undefined) onBook({ service: service.id, ahead: day.ahead, start: time });
            }}
            type="button"
          >
            {parts.services && service && day && times.length > 0
              ? `Book ${DAYS[day.day].slice(0, 3)} at ${clock(time)}`
              : parts.services
                ? "Nothing free this week"
                : ""}
          </button>
        </div>
      )}
      {parts.name && slug && (
        <p className="border-t border-[var(--rule)] px-5 py-2.5 text-center text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          ajar.page/{slug}
        </p>
      )}
    </section>
  );
}

function firstOpen(draft: Draft, service: Service | undefined) {
  if (!draft.week) return undefined;
  return NEXT.find((candidate) =>
    service
      ? slots(draft.week!, candidate.day, candidate.ahead, service.minutes).length > 0
      : draft.week![candidate.day].length > 0,
  );
}

function Blank({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span className={cn("block rounded-full bg-[var(--gap)]", className)} style={style} />;
}

function Booked({ booking, draft, onCancel }: { booking: Booking; draft: Draft; onCancel?: () => void }) {
  const reduced = useReducedMotion();
  const service = draft.services?.find((candidate) => candidate.id === booking.service);
  const day = NEXT[booking.ahead];
  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center px-6 pt-9 pb-8 text-center"
      initial={reduced ? false : { opacity: 0, y: 10 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--door)] text-[var(--on-door)]">
        <Tick className="size-6" />
      </span>
      <h2 className="pt-5 text-[22px] leading-7 font-medium tracking-[-0.026em]" data-slot="section-heading">
        You are booked in
      </h2>
      <p className="pt-1 text-[15px] leading-6 text-balance text-[var(--hui-color-foreground-base-secondary)]">
        {service?.name}, {DAYS[day.day]} {day.date} December at {clock(booking.start)}
      </p>
      <button
        className={cn("mt-6 min-h-8 cursor-pointer rounded-sm text-[14px] underline decoration-[var(--rule-strong)] underline-offset-4", FOCUS)}
        onClick={onCancel}
        type="button"
      >
        Cancel this booking
      </button>
    </motion.div>
  );
}
