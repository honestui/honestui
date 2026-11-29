import { Database, ShieldCheck, Sparkles, Wrench } from "honestui/icons";
import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { OUTCOME, type Kind, type Outcome } from "./data";

/** Dialogs render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f5f5f6] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--dot:rgb(20_22_28/0.3)] [--faint:rgb(0_0_0/0.1)] [--ink:rgb(0_0_0/0.78)] [--mark:#3e63dd] [--mid:rgb(0_0_0/0.4)] [--pale:rgb(0_0_0/0.2)] [--page:#ffffff] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.22)] [--rule:rgb(0_0_0/0.08)] [--tab:#ffffff] [--warn:#e07b00] [--wash:#f6f6f7] dark:[--canvas:#0c0c0d] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--dot:rgb(232_234_240/0.36)] dark:[--faint:rgb(255_255_255/0.13)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--ink:rgb(255_255_255/0.84)] dark:[--mark:#7590f2] dark:[--mid:rgb(255_255_255/0.46)] dark:[--pale:rgb(255_255_255/0.24)] dark:[--page:#151516] dark:[--raised:#232324] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--tab:#1d1d1e] dark:[--warn:#ffa02e] dark:[--wash:#202021]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";
export const SHEET = "rounded-[18px] bg-[var(--page)] shadow-[var(--card)]";

/** The same mark in the field, the legend, and the list: a dot, a ring, or a filled diamond. */
export function OutcomeMark({ outcome, label = true, className }: { outcome: Outcome; label?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex size-3 shrink-0 items-center justify-center", className)}>
      <svg aria-hidden="true" className="size-3 overflow-visible" viewBox="-6 -6 12 12">
        {outcome === "done" && <circle fill="var(--pale)" r="3" />}
        {outcome === "handed" && <circle fill="none" r="3" stroke="var(--mid)" strokeWidth="1.5" />}
        {outcome === "failed" && <path d="M0-4.800 4.800 0 0 4.800-4.800 0Z" fill="var(--warn)" />}
      </svg>
      {label && <span className="sr-only">{OUTCOME[outcome]}</span>}
    </span>
  );
}

const ICON = { model: Sparkles, tool: Wrench, search: Database, check: ShieldCheck };

export function KindIcon({ kind, className }: { kind: Kind; className?: string }) {
  const Icon = ICON[kind];
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]", className)}
      strokeWidth={1.6}
    />
  );
}

export function Section({
  title,
  note,
  children,
  className,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={className}>
      <div className="flex items-baseline justify-between gap-4 pb-2">
        <h2 className="text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading" id={id}>
          {title}
        </h2>
        {note && <p className={SECONDARY}>{note}</p>}
      </div>
      {children}
    </section>
  );
}
