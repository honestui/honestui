"use client";

import * as React from "react";
import { ArrowRight as ArrowRightIcon } from "honestui/icons";

import { cn } from "@/lib/utils";
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section";

interface StudioBooking {
  project: string;
  /** Which of the studio's parallel tracks it runs on, from 0. */
  lane: number;
  /** First and last month, from 0 (January) to 11 (December). */
  from: number;
  to: number;
}

interface StudioCalendar {
  /** The year shown, such as "2027". Months are numbered within it. */
  year: number;
  /** How many projects the studio runs at once. */
  lanes: number;
  bookings: StudioBooking[];
  /** How many months a new project usually takes. */
  length?: number;
}

interface CtaOversizedLinkProps {
  /** The closing line, and the link itself. Keep it under six words. */
  title?: string;
  href?: string;
  /** The line's width in ems, arrow included. Lower it until the line meets the right edge. */
  titleWidth?: number;
  /** Shown as a link above the line. Pass null to leave it out. */
  email?: string | null;
  /** Small facts beside the email, such as a reply time. */
  details?: string[];
  /**
   * The year ahead, with what is booked. Choosing a free month adds it to the
   * link as `?start=2027-08`. Pass null to leave it out.
   */
  calendar?: StudioCalendar | null;
  /** An anchor for links within the page. */
  id?: string;
  className?: string;
}

const DEFAULT_DETAILS = ["Replies within two working days"];

const DEFAULT_CALENDAR: StudioCalendar = {
  year: 2027,
  lanes: 2,
  length: 3,
  bookings: [
    { project: "Harbour Museum, wayfinding", lane: 0, from: 0, to: 3 },
    { project: "Metro Line 5, signs", lane: 0, from: 5, to: 9 },
    { project: "Casa Ribeira, identity", lane: 1, from: 0, to: 1 },
    { project: "Atlas Hotels, website", lane: 1, from: 3, to: 6 },
  ],
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Adds `start` to the query, before any #fragment. */
function withStart(href: string, value: string) {
  const [path, fragment] = href.split("#", 2);
  const query = `${path.includes("?") ? "&" : "?"}start=${value}`;
  return `${path}${query}${fragment !== undefined ? `#${fragment}` : ""}`;
}

/** Where a project starting in `month` would fit: a free lane and how long it can run. */
function fit(calendar: StudioCalendar, month: number) {
  const length = calendar.length ?? 3;
  let best: { lane: number; to: number } | null = null;
  for (let lane = 0; lane < calendar.lanes; lane++) {
    const busy = (m: number) =>
      calendar.bookings.some((b) => b.lane === lane && m >= b.from && m <= b.to);
    if (busy(month)) continue;
    let to = month;
    while (to + 1 < 12 && to - month + 1 < length && !busy(to + 1)) to++;
    if (!best || to > best.to) best = { lane, to };
  }
  // A start needs at least two clear months to be worth offering.
  return best && best.to > month ? best : null;
}

/**
 * The closing line is one very large link. On hover or focus the words step
 * left, an arrow arrives at the end, and an accent rule draws beneath. Under
 * it, the studio's year: choose a free month and the link carries it.
 */
export function CtaOversizedLink({
  title = "Start a project with us",
  href = "#contact",
  titleWidth = 9.95,
  email = "hello@ferrow.example",
  details = DEFAULT_DETAILS,
  calendar = DEFAULT_CALENDAR,
  id,
  className,
}: CtaOversizedLinkProps) {
  const titleId = React.useId();
  const [start, setStart] = React.useState<number | null>(null);
  const [preview, setPreview] = React.useState<number | null>(null);

  const chosenFit = calendar && start !== null ? fit(calendar, start) : null;
  const link =
    calendar && start !== null
      ? withStart(href, `${calendar.year}-${String(start + 1).padStart(2, "0")}`)
      : href;

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="wide">
        {(email || details.length > 0) && (
          <div className="flex flex-wrap items-baseline gap-x-10 gap-y-1">
            {email && (
              <a
                href={`mailto:${email}`}
                data-touch=""
                className="mkt-link text-[0.9375rem] leading-6 tracking-[-0.008em] [font-weight:500] [overflow-wrap:anywhere]"
              >
                {email}
              </a>
            )}
            {details.map((detail) => (
              <p
                key={detail}
                className="mkt-meta"
              >
                {detail}
              </p>
            ))}
          </div>
        )}

        <div className="@container mt-[clamp(2.5rem,1.5rem+3vw,4.5rem)]">
          {/* Sized to the container, so one line meets the right edge with room for the arrow. */}
          <h2
            id={titleId}
            data-slot="marketing-heading"
            className="m-0 font-(family-name:--mkt-font-display) text-[max(3.25rem,calc(100cqw/var(--title-width)))] leading-[0.95] tracking-[-0.058em] [font-weight:500]"
            style={{ "--title-width": titleWidth } as React.CSSProperties}
          >
            <a
              href={link}
              data-chosen={start !== null || undefined}
              className="group/big -ms-[0.05em] inline-block rounded-(--mkt-radius-control) text-(--mkt-ink) no-underline outline-offset-8 [text-wrap:balance] focus-visible:[outline:var(--hui-focus-ring)]"
            >
              <span className="inline-block motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-hover/big:-translate-x-[0.04em] group-focus-visible/big:-translate-x-[0.04em]">
                {/* One rule runs under every line in turn, left to right. */}
                <span className="bg-[linear-gradient(var(--mkt-accent),var(--mkt-accent))] bg-[length:0%_3px] bg-[position:0_92%] bg-no-repeat motion-safe:transition-[background-size] motion-safe:duration-700 motion-safe:ease-(--mkt-ease) group-hover/big:bg-[length:100%_3px] group-focus-visible/big:bg-[length:100%_3px] group-data-chosen/big:bg-[length:100%_3px]">
                  {title}
                </span>
                <ArrowRightIcon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="ms-[0.12em] inline-block size-[0.72em] -translate-x-[0.3em] align-[-0.04em] text-(--mkt-accent) opacity-0 motion-safe:transition-[opacity,transform] motion-safe:duration-500 motion-safe:ease-(--mkt-ease) group-hover/big:translate-x-0 group-hover/big:opacity-100 group-focus-visible/big:translate-x-0 group-focus-visible/big:opacity-100 group-data-chosen/big:translate-x-0 group-data-chosen/big:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100"
                />
              </span>
              {start !== null && (
                <span className="sr-only">
                  , starting in {MONTHS[start]} {calendar?.year}
                </span>
              )}
            </a>
          </h2>
        </div>

        {calendar && (
          <StudioYear
            calendar={calendar}
            start={start}
            preview={preview}
            chosenFit={chosenFit}
            onPreview={setPreview}
            onChoose={(month) => setStart((current) => (current === month ? null : month))}
          />
        )}
      </MarketingContainer>
    </MarketingSection>
  );
}

/** Months a lane has free, as runs: [first, last]. */
function openRuns(calendar: StudioCalendar, lane: number) {
  const runs: [number, number][] = [];
  for (let m = 0; m < 12; m++) {
    const busy = calendar.bookings.some((b) => b.lane === lane && m >= b.from && m <= b.to);
    if (busy) continue;
    const last = runs.at(-1);
    if (last && last[1] === m - 1) last[1] = m;
    else runs.push([m, m]);
  }
  return runs;
}

const span = (from: number, to: number) =>
  from === to
    ? MONTHS[from].slice(0, 3)
    : `${MONTHS[from].slice(0, 3)} to ${MONTHS[to].slice(0, 3)}`;

/**
 * The studio's year as a planning board: the months across the top are the
 * control, the tracks under them show what is booked and what is open.
 */
function StudioYear({
  calendar,
  start,
  preview,
  chosenFit,
  onPreview,
  onChoose,
}: {
  calendar: StudioCalendar;
  start: number | null;
  preview: number | null;
  chosenFit: { lane: number; to: number } | null;
  onPreview: (month: number | null) => void;
  onChoose: (month: number) => void;
}) {
  const shownMonth = preview ?? start;
  const shownFit = preview !== null ? fit(calendar, preview) : chosenFit;
  const lanes = Array.from({ length: calendar.lanes }, (_, lane) => lane);
  const length = calendar.length ?? 3;
  const firstOpen = MONTHS.findIndex((_, index) => fit(calendar, index) !== null);
  const ghost = preview !== null && preview !== start;
  const scroller = React.useRef<HTMLDivElement>(null);

  // On a narrow screen the board scrolls: open it at the months still free.
  React.useEffect(() => {
    const node = scroller.current;
    if (!node || firstOpen < 1 || node.scrollWidth <= node.clientWidth) return;
    const month = node.querySelectorAll<HTMLElement>("[data-month]")[firstOpen - 1];
    if (month) node.scrollLeft = month.offsetLeft - node.offsetLeft;
  }, [firstOpen]);

  return (
    <div className="mt-[clamp(3rem,2rem+4vw,6rem)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <p className="mkt-title m-0 text-(--mkt-ink)">The studio in {calendar.year}</p>
        <p
          aria-live="polite"
          className="m-0 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink-soft)"
        >
          {start !== null && chosenFit ? (
            <>
              <span className="text-(--mkt-ink) [font-weight:500]">
                Starting in {MONTHS[start]}
              </span>
              , about {chosenFit.to - start + 1} months. The link above carries it.
            </>
          ) : firstOpen >= 0 ? (
            <>
              Next opening{" "}
              <span className="text-(--mkt-ink) [font-weight:500]">{MONTHS[firstOpen]}</span>.
              Choose a month to start; projects usually take {length}.
            </>
          ) : (
            "Fully booked this year."
          )}
        </p>
      </div>

      {/* Wide enough to read on a phone too: it scrolls sideways there. */}
      <div
        ref={scroller}
        className="-mx-(--mkt-gutter) mt-6 overflow-x-auto px-(--mkt-gutter) [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0"
      >
        <div
          className="grid min-w-[52rem] grid-cols-12 gap-x-1.5 gap-y-1.5 md:min-w-0"
          onPointerLeave={() => onPreview(null)}
        >
          {MONTHS.map((month, index) => {
            const open = fit(calendar, index) !== null;
            const chosen = start === index;
            return (
              <button
                key={month}
                type="button"
                data-month=""
                disabled={!open}
                aria-pressed={chosen}
                aria-label={open ? `Start in ${month}` : `${month}, booked`}
                onPointerEnter={(event) =>
                  event.pointerType === "mouse" && open && onPreview(index)
                }
                onFocus={() => open && onPreview(index)}
                onBlur={() => onPreview(null)}
                onClick={() => onChoose(index)}
                className={cn(
                  "mb-1.5 flex h-11 min-w-0 cursor-pointer items-center justify-start gap-2 rounded-(--mkt-radius-control) border border-solid px-3 text-[0.9375rem] leading-5 tracking-[-0.008em] outline-offset-1 focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default motion-safe:transition-[background-color,border-color,color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                  chosen
                    ? "border-(--mkt-ink) bg-(--mkt-ink) text-(--mkt-paper) [font-weight:500]"
                    : open
                      ? "border-(--mkt-line-strong) bg-transparent text-(--mkt-ink) [font-weight:500] hover:bg-(--mkt-wash) active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_6%)]"
                      : "border-transparent bg-transparent text-(--mkt-ink-soft)",
                )}
                style={{ gridRow: 1 }}
              >
                <span aria-hidden="true">{month.slice(0, 3)}</span>
              </button>
            );
          })}

          {lanes.map((lane) => (
            <React.Fragment key={lane}>
              {/* Only gaps long enough to start in are marked open. */}
              {openRuns(calendar, lane)
                .filter(([from, to]) => to > from)
                .map(([from, to]) => (
                  <div
                    key={`open-${from}`}
                    aria-hidden="true"
                    className="flex h-16 min-w-0 items-center rounded-(--mkt-radius-control) border border-dashed border-(--mkt-line-strong) px-3"
                    style={{ gridRow: lane + 2, gridColumn: `${from + 1} / ${to + 2}` }}
                  >
                    <span className="truncate text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                      Open
                    </span>
                  </div>
                ))}
              {calendar.bookings
                .filter((booking) => booking.lane === lane)
                .map((booking) => {
                  const [name, kind] = booking.project.split(/,\s*/, 2);
                  return (
                    <div
                      key={booking.project}
                      className="flex h-16 min-w-0 flex-col justify-center rounded-(--mkt-radius-control) bg-(--mkt-wash) px-3.5"
                      style={{
                        gridRow: lane + 2,
                        gridColumn: `${booking.from + 1} / ${booking.to + 2}`,
                      }}
                    >
                      <span className="truncate text-[0.9375rem] leading-5 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]">
                        {name}
                      </span>
                      <span className="truncate text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                        {kind
                          ? `${kind[0].toUpperCase()}${kind.slice(1)}`
                          : span(booking.from, booking.to)}
                      </span>
                    </div>
                  );
                })}
              {shownMonth !== null && shownFit && shownFit.lane === lane && (
                <div
                  key={`yours-${shownMonth}-${ghost ? "ghost" : "set"}`}
                  aria-hidden="true"
                  className={cn(
                    "mkt-swap flex h-16 min-w-0 flex-col justify-center rounded-(--mkt-radius-control) px-3.5",
                    ghost
                      ? "border border-(--mkt-accent) bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
                      : "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)",
                  )}
                  style={{
                    gridRow: lane + 2,
                    gridColumn: `${shownMonth + 1} / ${shownFit.to + 2}`,
                  }}
                >
                  <span className="truncate text-[0.9375rem] leading-5 tracking-[-0.008em] [font-weight:500]">
                    Your project
                  </span>
                  <span className="truncate text-[0.8125rem] leading-5 opacity-80">
                    {span(shownMonth, shownFit.to)}
                  </span>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

export type { CtaOversizedLinkProps, StudioBooking, StudioCalendar };
