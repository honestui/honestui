import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Popups render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f6f5f4] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.04),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--faint:rgb(0_0_0/0.1)] [--ink:#1f1d1c] [--mark:#3e63dd] [--page:#ffffff] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.075)] [--tab:#ffffff] [--wash:#f5f4f2] dark:[--canvas:#0c0b0b] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--faint:rgb(255_255_255/0.13)] dark:[--ink:#f3f0ec] dark:[--mark:#8ca2f5] dark:[--page:#151414] dark:[--raised:#232121] dark:[--rule-strong:rgb(255_255_255/0.26)] dark:[--rule:rgb(255_255_255/0.085)] dark:[--tab:#1d1b1b] dark:[--wash:#211f1f]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";

export function Pill({
  current,
  onClick,
  children,
  className,
}: {
  current: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      aria-pressed={current}
      className={cn(
        "flex h-8 cursor-pointer items-center rounded-[9px] px-2.5 text-[13px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
        current
          ? "bg-[var(--tab)] font-medium shadow-[var(--card)]"
          : "text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
        className,
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
