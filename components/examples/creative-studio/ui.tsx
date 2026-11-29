import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Nearly no color of its own. The page takes the color of the piece in view. */
export const TOKENS =
  "[--problem:#a0161d] [--field:rgb(255_255_255/0.55)] [--rule:rgb(0_0_0/0.14)] [--rule-strong:rgb(0_0_0/0.4)] [--soft:rgb(0_0_0/0.7)] [--pill:rgb(255_255_255/0.6)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--raised:#ffffff] dark:[--problem:#ff9a9c] dark:[--field:rgb(255_255_255/0.06)] dark:[--rule:rgb(255_255_255/0.15)] dark:[--rule-strong:rgb(255_255_255/0.45)] dark:[--soft:rgb(255_255_255/0.72)] dark:[--pill:rgb(255_255_255/0.12)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--raised:#232324]";

export const GUTTER = "px-5 md:px-8 lg:px-10";
export const SOFT = "text-[var(--soft)]";
export const FOCUS = "outline-none focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-4";

export function Heading({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={cn("text-[15px] leading-6 font-medium tracking-[-0.01em]", className)}
      data-slot="section-heading"
    >
      {children}
    </h2>
  );
}

/** A choice among a few, as plain words. */
export function Choices({
  legend,
  name,
  options,
  value,
  onChange,
  className,
}: {
  legend: string;
  name: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn("m-0 min-w-0 border-0 p-0", className)}>
      <legend className={cn("p-0 pb-2.5 text-[14px] leading-5", SOFT)}>{legend}</legend>
      <div className="-ms-1 flex flex-wrap gap-1">
        {options.map((option) => (
          <label
            className={cn(
              "flex h-9 cursor-pointer items-center rounded-full px-3.5 text-[15px] leading-6 transition-colors duration-150 has-focus-visible:[outline:2px_solid_currentColor] has-focus-visible:outline-offset-1",
              option.value === value ? "bg-[var(--pill)]" : "text-[var(--soft)] hover:text-[var(--hui-color-foreground-base-primary)]",
            )}
            key={option.value}
          >
            <input
              checked={option.value === value}
              className="sr-only"
              name={name}
              onChange={() => onChange(option.value)}
              type="radio"
              value={option.value}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
