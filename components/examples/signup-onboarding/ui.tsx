import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { PALETTES, type PaletteId } from "./data";

/** Popups render outside the page, so they carry these too. */
export const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.07),0_2px_4px_rgb(0_0_0/0.04),0_30px_60px_-28px_rgb(0_0_0/0.35)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--faint:rgb(0_0_0/0.1)] [--gap:rgb(0_0_0/0.06)] [--good:#1c6b46] [--page:#ffffff] [--problem:#a0161d] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.24)] [--rule:rgb(0_0_0/0.09)] [--sheet:#ffffff] [--wash:#f5f5f6] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_30px_60px_-28px_rgb(0_0_0/0.8)] dark:[--caution:#ffb454] dark:[--faint:rgb(255_255_255/0.13)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--gap:rgb(255_255_255/0.07)] dark:[--good:#7fd6a5] dark:[--page:#0e0e0f] dark:[--problem:#ff9a9c] dark:[--raised:#232324] dark:[--rule-strong:rgb(255_255_255/0.3)] dark:[--rule:rgb(255_255_255/0.1)] dark:[--sheet:#171718] dark:[--wash:#1c1c1e]";

export const SECONDARY = "text-[14px] leading-[22px] text-[var(--hui-color-foreground-base-secondary)]";
export const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2";

/** The chosen color, as variables. */
export function paint(id: PaletteId | null): CSSProperties {
  const palette = PALETTES[id ?? "bottle"];
  return {
    "--door": palette.door,
    "--on-door": palette.on,
    "--door-shade": palette.shade,
    "--wall-light": palette.wall.light,
    "--wall-dark": palette.wall.dark,
    "--pale": palette.pale,
  } as CSSProperties;
}

export function Title({ children, line }: { children: ReactNode; line?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h1
        className="text-[34px] leading-[1.08] font-medium tracking-[-0.035em] text-balance outline-none sm:text-[40px]"
        data-slot="page-heading"
        tabIndex={-1}
      >
        {children}
      </h1>
      {line && (
        <p className="max-w-[42ch] text-[16px] leading-6 text-pretty text-[var(--hui-color-foreground-base-secondary)]">{line}</p>
      )}
    </div>
  );
}

/** A door, a little open. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("size-6 shrink-0", className)} fill="none" viewBox="0 0 24 24">
      <path d="M5.500 20.500v-17h13v17" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.600" />
      <path d="M5.500 20.500 13 23V6.200L5.500 3.500Z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.600" />
    </svg>
  );
}

export function Tick({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("size-4 shrink-0", className)} fill="none" viewBox="0 0 16 16">
      <path d="m3.500 8.500 3 3 6-7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.600" />
    </svg>
  );
}
