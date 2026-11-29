"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Dialogs render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f5f5f6] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--faint:rgb(0_0_0/0.13)] [--ink:rgb(0_0_0/0.72)] [--mark:#3e63dd] [--page:#ffffff] [--rule-strong:rgb(0_0_0/0.22)] [--rule:rgb(0_0_0/0.08)] [--warn:#e07b00] [--wash:#f5f5f6] dark:[--canvas:#0c0c0d] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--caution:#ffb454] dark:[--faint:rgb(255_255_255/0.16)] dark:[--ink:rgb(255_255_255/0.74)] dark:[--mark:#7590f2] dark:[--page:#151516] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--warn:#ffa02e] dark:[--wash:#202022]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";
export const ACTIONS = "max-sm:[&>*]:w-full";
/** The white surfaces that float on the canvas. */
export const SHEET = "rounded-[18px] bg-[var(--page)] shadow-[var(--card)]";
export const TEXT_LINK =
  "min-h-6 cursor-pointer rounded-sm underline decoration-[var(--rule-strong)] underline-offset-3 outline-none hover:decoration-current focus-visible:[outline:var(--hui-focus-ring)]";

export function Heading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={cn("text-[26px] leading-8 font-medium tracking-[-0.022em] text-balance outline-none", className)}
      data-slot="page-heading"
      tabIndex={-1}
    >
      {children}
    </h1>
  );
}

/** The bar that ends a step: what will happen on the left, the way on at the right. */
export function Footer({ children, actions }: { children?: ReactNode; actions: ReactNode }) {
  return (
    <div className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-[0.5px] border-[var(--rule)] px-4 py-3 sm:px-8">
      <div className={cn("min-w-0 flex-1", SECONDARY)}>{children}</div>
      <div className="flex shrink-0 items-center gap-2">{actions}</div>
    </div>
  );
}

export type Tone = "new" | "update" | "problem" | "skip" | "pending";

const TONE_FILL: Record<Tone, string> = {
  new: "bg-[var(--ink)]",
  update: "bg-[var(--mark)]",
  problem: "bg-[var(--warn)]",
  skip: "bg-[var(--faint)]",
  pending: "bg-[var(--faint)]",
};

// Height carries the state as well, so it does not depend on color.
const TONE_SCALE: Record<Tone, string> = {
  new: "scale-y-[0.6]",
  update: "scale-y-[0.6]",
  problem: "scale-y-100",
  skip: "scale-y-[0.28]",
  pending: "scale-y-[0.28]",
};

const ORDER: Tone[] = ["problem", "update", "new", "pending", "skip"];
const MAX_MARKS = 120;

/**
 * The whole file as one line: a mark for every row, in order. It is drawn from
 * the same rows as the table, and the table is the way to reach them without a
 * pointer.
 */
export function Strip({
  tones,
  label,
  selected,
  onSelect,
  className,
}: {
  tones: Tone[];
  label: string;
  selected?: number;
  onSelect?: (index: number) => void;
  className?: string;
}) {
  const size = Math.max(1, Math.ceil(tones.length / MAX_MARKS));
  const marks = Array.from({ length: Math.ceil(tones.length / size) }, (_, mark) => {
    const start = mark * size;
    const group = tones.slice(start, start + size);
    const tone = ORDER.find((candidate) => group.includes(candidate)) ?? "skip";
    return { tone, start: start + Math.max(0, group.indexOf(tone)), from: start, to: start + size - 1 };
  });

  return (
    <div aria-label={label} className={cn("flex h-9 items-stretch", className)} role="img">
      {marks.map(({ tone, start, from, to }) => {
        const current = selected !== undefined && selected >= from && selected <= to;
        return (
          <span
            className={cn(
              "group/mark relative flex min-w-0 flex-1 items-end justify-center px-px",
              onSelect && "cursor-pointer",
            )}
            key={from}
            onClick={onSelect && (() => onSelect(start))}
          >
            <span
              className={cn(
                "h-full w-full max-w-2.5 origin-bottom rounded-[2px] motion-safe:transition-[scale,background-color] motion-safe:duration-300 motion-safe:ease-out",
                TONE_FILL[tone],
                TONE_SCALE[tone],
                onSelect && "group-hover/mark:opacity-70",
              )}
            />
            {current && (
              <span className="absolute -bottom-2 size-1 rounded-full bg-[var(--hui-color-foreground-base-primary)]" />
            )}
          </span>
        );
      })}
    </div>
  );
}

/** A single mark from the strip, used as its key. */
export function Key({ tone, className }: { tone: Tone; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex h-3.5 w-1 shrink-0 items-end", className)}>
      <span className={cn("h-full w-full origin-bottom rounded-[1.5px]", TONE_FILL[tone], TONE_SCALE[tone])} />
    </span>
  );
}
