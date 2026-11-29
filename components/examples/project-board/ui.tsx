"use client";

import { useId, type ReactNode } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

import { PERSON, type PersonId, type StageId } from "./data";
import type { Signal } from "./model";

/** Popups render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f5f5f6] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.04),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--lift:0_0_0_0.5px_rgb(0_0_0/0.08),0_4px_10px_rgb(0_0_0/0.06),0_28px_56px_-16px_rgb(0_0_0/0.28)] [--faint:rgb(0_0_0/0.1)] [--gap:rgb(0_0_0/0.045)] [--ink:rgb(0_0_0/0.74)] [--mark:#3e63dd] [--mid:rgb(0_0_0/0.3)] [--page:#ffffff] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.22)] [--rule:rgb(0_0_0/0.08)] [--tab:#ffffff] [--warn:#e07b00] [--wash:#f6f6f7] dark:[--canvas:#0c0c0d] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--caution:#ffb454] dark:[--faint:rgb(255_255_255/0.13)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--lift:inset_0_0_0_0.5px_rgb(255_255_255/0.16),0_28px_56px_-12px_rgb(0_0_0/0.85)] dark:[--gap:rgb(255_255_255/0.05)] dark:[--ink:rgb(255_255_255/0.8)] dark:[--mark:#7590f2] dark:[--mid:rgb(255_255_255/0.38)] dark:[--page:#161617] dark:[--raised:#232324] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--tab:#1d1d1e] dark:[--warn:#ffa02e] dark:[--wash:#202021]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

export function Face({ id, className }: { id: PersonId; className?: string }) {
  const person = PERSON[id];
  return (
    <Avatar aria-hidden="true" className={className} color={person.color} shape="full" size="3" variant="soft">
      <AvatarFallback>{initials(person.name)}</AvatarFallback>
    </Avatar>
  );
}

/** People on a task, overlapping, each cut out of the surface behind. */
export function Faces({ people, label = true }: { people: PersonId[]; label?: boolean }) {
  if (people.length === 0) return null;
  return (
    <span className="flex shrink-0 -space-x-1.5">
      {label && <span className="sr-only">{people.map((id) => PERSON[id].name).join(", ")}</span>}
      {people.map((id) => (
        <span className="rounded-full bg-[var(--page)] p-[1.5px]" key={id}>
          <Face id={id} />
        </span>
      ))}
    </span>
  );
}

export function SignalLine({ signal }: { signal: Signal }) {
  return (
    <p
      className={cn(
        "flex gap-1.5 text-[13px] leading-5",
        signal.caution ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]",
      )}
    >
      <SignalMark caution={signal.caution} />
      <span className="min-w-0 text-pretty">{signal.text}</span>
    </p>
  );
}

/** A clock hand held still: filled when it needs someone, open when it is only a wait. */
function SignalMark({ caution }: { caution: boolean }) {
  return (
    <svg aria-hidden="true" className="mt-1 size-3 shrink-0" fill="none" viewBox="0 0 12 12">
      <circle cx="6" cy="6" fill={caution ? "currentColor" : "none"} r="5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M6 3.400V6.200L7.700 7.300"
        stroke={caution ? "var(--page)" : "currentColor"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** A circle that fills as work moves along the board. */
export function StageMark({ stage, className }: { stage: StageId; className?: string }) {
  const share = { todo: 0, doing: 0.4, review: 0.75, done: 1 }[stage];
  const length = 2 * Math.PI * 2.5;
  return (
    <svg aria-hidden="true" className={cn("size-4 shrink-0 text-[var(--ink)]", className)} fill="none" viewBox="0 0 16 16">
      <circle
        cx="8"
        cy="8"
        fill={stage === "done" ? "currentColor" : "none"}
        r="6.25"
        stroke="currentColor"
        strokeDasharray={stage === "todo" ? "2.3 1.63" : undefined}
        strokeWidth="1.4"
      />
      {share > 0 && share < 1 && (
        <circle
          cx="8"
          cy="8"
          r="2.5"
          stroke="currentColor"
          strokeDasharray={`${share * length} ${length}`}
          strokeWidth="5"
          transform="rotate(-90 8 8)"
        />
      )}
      {stage === "done" && (
        <path
          d="m5.400 8.200 1.800 1.800 3.500-3.800"
          stroke="var(--page)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
}

export function Section({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="pt-9">
      <div className="flex items-baseline justify-between gap-4 pb-2.5">
        <h3 className="text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading" id={id}>
          {title}
        </h3>
        {note && <p className={cn("tabular-nums", SECONDARY)}>{note}</p>}
      </div>
      {children}
    </section>
  );
}
