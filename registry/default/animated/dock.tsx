"use client";

import { motion, useReducedMotion } from "motion/react";
import { createContext, useContext, useId, useMemo, type ReactNode } from "react";
import { SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

type DockContextValue = {
  size: number;
  pillLayoutId: string;
};

const DockContext = createContext<DockContextValue | null>(null);

export interface DockProps {
  children: ReactNode;
  className?: string;
  /** Name for the group of shortcuts. */
  "aria-label"?: string;
  /** Size of each item in px. */
  size?: number;
}

export function Dock({ children, size = 40, className, "aria-label": label }: DockProps) {
  const pillLayoutId = useId();
  const ctx = useMemo<DockContextValue>(
    () => ({ size, pillLayoutId }),
    [size, pillLayoutId],
  );

  return (
    <DockContext.Provider value={ctx}>
      <div
        data-slot="dock"
        role={label ? "group" : undefined}
        aria-label={label}
        onKeyDown={(event) => {
          if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
          const root = event.currentTarget;
          const items = Array.from(root.querySelectorAll<HTMLElement>("button:enabled, a[href]"))
            .filter((item) => item.tabIndex >= 0 && item.getAttribute("aria-disabled") !== "true" && item.getClientRects().length > 0);
          const current = items.indexOf(event.target as HTMLElement);
          if (current < 0) return;
          const rtl = getComputedStyle(root).direction === "rtl";
          const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
          const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
            : (current + step + items.length) % items.length;
          event.preventDefault();
          items[next].focus();
        }}
        className={cn(
          "inline-flex h-auto max-w-full flex-wrap items-end justify-center gap-1 rounded-[18px] border border-border bg-card/90 p-1.5 shadow-[var(--hui-shadow-lifted,var(--hui-shadow-soft))] backdrop-blur-xl",
          className,
        )}
      >
        {children}
      </div>
    </DockContext.Provider>
  );
}

export interface DockItemProps {
  children: ReactNode;
  className?: string;
  /** When set, the item renders as a <button>. Omit when children carry their own link or button. */
  onClick?: () => void;
  active?: boolean;
  "aria-label"?: string;
}

export function DockItem({
  children,
  className,
  onClick,
  active,
  ...rest
}: DockItemProps) {
  const dock = useContext(DockContext);
  const reduce = useReducedMotion();
  const size = dock?.size ?? 40;
  const pillLayoutId = dock?.pillLayoutId ?? "dock-pill";

  const pill = active ? (
    <motion.span
      layoutId={pillLayoutId}
      transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
      className="absolute inset-0 -z-10 rounded-xl border border-[var(--hui-accent-5)] bg-[var(--hui-accent-3)] shadow-[var(--hui-shadow-feather)]"
    />
  ) : null;
  const sharedStyle = { width: size, height: size };
  const sharedClass = cn(
    "relative isolate flex shrink-0 items-center justify-center rounded-[10px] text-muted-foreground motion-safe:transition-colors hover:text-foreground aria-pressed:text-foreground",
    active && "text-foreground",
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={rest["aria-label"]}
        title={rest["aria-label"]}
        aria-pressed={active}
        style={sharedStyle}
        className={cn(
          sharedClass,
          "cursor-pointer border-0 bg-transparent p-0 outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        {pill}
        {children}
      </button>
    );
  }

  // Children carry their own link or button (and its accessible name).
  return (
    <div style={sharedStyle} className={sharedClass}>
      {pill}
      {children}
    </div>
  );
}

export function DockSeparator({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("mx-0.5 h-5 w-px self-center bg-border", className)}
    />
  );
}
