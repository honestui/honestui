import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { ChangeValue } from "./format";

/**
 * A quiet surface: no border, one soft shadow. It also tells the charts inside
 * which color they sit on.
 */
export function Card({
  children,
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col overflow-hidden rounded-[var(--hui-radius-5)] bg-[var(--surface)] [--background:var(--surface)] [--color-background:var(--surface)] [--color-border:var(--hui-color-border-base-primary)]",
        "shadow-[0_0_0_0.5px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.07)]",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

/** A small label above the finding the card exists to state. */
export function CardHeading({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2
        className="text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
        data-slot="section-heading"
        id={id}
      >
        {label}
      </h2>
      <p className="text-[17px] leading-6 font-medium tracking-[-0.014em] text-balance text-[var(--hui-color-foreground-base-primary)]">
        {children}
      </p>
    </div>
  );
}

/** Color says good or bad. The sign says up or down, so color is never alone. */
export function Change({ value, className }: { value: ChangeValue | null; className?: string }) {
  if (value === null) {
    return (
      <span className={cn("text-[var(--hui-color-foreground-base-secondary)]", className)}>
        <span aria-hidden="true">–</span>
        <span className="sr-only">No comparison</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "tabular-nums",
        value.direction > 0 && "text-[var(--hui-success-11)]",
        value.direction < 0 && "text-[var(--hui-danger-11)]",
        value.direction === 0 && "text-[var(--hui-color-foreground-base-secondary)]",
        className,
      )}
    >
      {value.text}
    </span>
  );
}
