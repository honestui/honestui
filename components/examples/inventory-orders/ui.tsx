"use client";

import { ChevronLeft } from "honestui/icons";
import { useId, type ReactNode } from "react";

import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/ui/number-field";
import { cn } from "@/lib/utils";

import { PRODUCT } from "./data";
import type { Filled, Stock } from "./model";
import { STACK_STEP, Vessel, aspectOf, heightOf, stacks } from "./vessel";

/** Dialogs render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f5f5f4] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--faint:rgb(0_0_0/0.1)] [--ink:rgb(0_0_0/0.74)] [--mid:rgb(0_0_0/0.3)] [--page:#ffffff] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.22)] [--rule:rgb(0_0_0/0.08)] [--tab:#ffffff] [--warn:#e07b00] [--wash:#f6f6f5] dark:[--canvas:#0c0c0c] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--caution:#ffb454] dark:[--faint:rgb(255_255_255/0.13)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--ink:rgb(255_255_255/0.8)] dark:[--mid:rgb(255_255_255/0.38)] dark:[--page:#161615] dark:[--raised:#232322] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--tab:#1d1d1c] dark:[--warn:#ffa02e] dark:[--wash:#20201f]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";
export const ACTIONS = "max-sm:[&>*]:w-full";
export const LINK =
  "rounded-sm underline decoration-[var(--rule-strong)] underline-offset-3 outline-none hover:decoration-current focus-visible:[outline:var(--hui-focus-ring)]";

/* ------------------------------------------------------------------- List */

export function ListHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-1 px-3 pt-5 pb-5 lg:pt-7">
      <h1
        className="text-[26px] leading-8 font-medium tracking-[-0.022em] outline-none"
        data-slot="page-heading"
        tabIndex={-1}
      >
        {title}
      </h1>
      <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">{children}</p>
    </header>
  );
}

export function ListGroup({
  title,
  count,
  action,
  children,
}: {
  title: string;
  count: number;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  if (count === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col pb-5">
      <div className="flex min-h-9 items-center justify-between gap-3 px-3">
        <h2
          className="text-[13px] leading-5 font-normal tracking-normal text-[var(--hui-color-foreground-base-secondary)]"
          data-slot="section-heading"
          id={id}
        >
          {title} <span className="tabular-nums">{count}</span>
        </h2>
        {action}
      </div>
      <ul className="flex flex-col gap-px">{children}</ul>
    </section>
  );
}

export function ListRow({
  href,
  current,
  children,
}: {
  href: string;
  current: boolean;
  children: ReactNode;
}) {
  return (
    <li>
      <a
        aria-current={current ? "true" : undefined}
        className={cn(
          "flex min-h-17 scroll-my-3 items-center gap-3 rounded-[14px] px-3 py-2.5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
          current
            ? "lg:bg-[var(--tab)] lg:shadow-[var(--card)]"
            : "hover:bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,transparent)]",
        )}
        data-row=""
        href={href}
      >
        {children}
      </a>
    </li>
  );
}

/* ----------------------------------------------------------------- Detail */

export function Detail({
  back,
  backLabel,
  children,
  footer,
}: {
  back: string;
  backLabel: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-[760px] px-4 pt-4 pb-20 sm:px-8 lg:pt-14">
          <a
            className="-ms-1.5 mb-3 inline-flex h-9 items-center gap-1 rounded-[9px] pe-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] outline-none focus-visible:[outline:var(--hui-focus-ring)] lg:hidden"
            href={back}
          >
            <ChevronLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
            {backLabel}
          </a>
          {children}
        </div>
      </div>
      {footer && (
        <div className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t-[0.5px] border-[var(--rule)] px-4 py-3 max-sm:[&>button]:w-full sm:px-8">
          {footer}
        </div>
      )}
    </>
  );
}

export function DetailHeading({
  over,
  title,
  children,
  action,
}: {
  over: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1">
        <p className={cn("tabular-nums", SECONDARY)}>{over}</p>
        <h2
          className="text-[26px] leading-8 font-medium tracking-[-0.022em] text-balance outline-none"
          data-detail=""
          data-slot="page-heading"
          tabIndex={-1}
        >
          {title}
        </h2>
        {children && (
          <div className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
            {children}
          </div>
        )}
      </div>
      {action && <div className="flex gap-2">{action}</div>}
    </header>
  );
}

export function Section({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="pt-11">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 pb-3">
        <h3
          className="text-[15px] leading-6 font-medium tracking-[-0.01em]"
          data-slot="section-heading"
          id={id}
        >
          {title}
        </h3>
        {note && <p className={SECONDARY}>{note}</p>}
      </div>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ Shelf */

const STACK = 4;
/** How many piece heights wide one shelf may be. */
const SHELF_WIDTH = 7;
const GAP = 6;
const GROUP_GAP = 22;

/**
 * Every piece in an order, standing on a line. Pieces that are not here yet are
 * outlines. Plates stack.
 */
export function Shelf({
  lines,
  packed,
}: {
  lines: Filled[];
  /** Products that are already in the box. */
  packed?: string[];
}) {
  const columns = lines.flatMap((line) => {
    const { form, glaze } = PRODUCT[line.product];
    const size = stacks(form) ? STACK : 1;
    return Array.from({ length: Math.ceil(line.quantity / size) }, (_, index) => ({
      product: line.product,
      form,
      glaze,
      /** True where the piece is not here yet, from the bottom of the stack up. */
      missing: Array.from(
        { length: Math.min(size, line.quantity - index * size) },
        (_, level) => index * size + level >= line.got,
      ),
    }));
  });
  type Column = (typeof columns)[number];

  // A big order stands on two shelves instead of shrinking to fit one.
  const widthOf = (items: Column[]) => items.reduce((sum, { form }) => sum + aspectOf(form), 0);
  const target = widthOf(columns) / Math.ceil(widthOf(columns) / SHELF_WIDTH);
  const rows: Column[][] = [[]];
  for (const column of columns) {
    const last = rows[rows.length - 1];
    if (last.length > 0 && widthOf(last) + aspectOf(column.form) / 2 > target) rows.push([column]);
    else last.push(column);
  }
  const gapsOf = (items: Column[]) =>
    items.reduce((sum, item, index) => {
      if (index === 0) return 0;
      return sum + (items[index - 1].product === item.product ? GAP : GROUP_GAP);
    }, 0);

  // The tallest piece decides the scale, so a shelf of bowls is not mostly air.
  const extent = Math.max(
    ...columns.map(({ form, missing }) => heightOf(form) + ((missing.length - 1) * STACK_STEP) / 100),
  );
  const tallest = Math.min(168, (rows.length > 1 ? 92 : 116) / extent);
  const fits = rows.map((items) => `calc((100cqw - ${gapsOf(items)}px) / ${widthOf(items).toFixed(3)})`);

  return (
    <div className="@container mt-9 flex flex-col gap-6">
      {rows.map((items, row) => (
        <div
          aria-hidden="true"
          className="flex items-end justify-center border-b-[0.5px] border-[var(--rule-strong)]"
          key={row}
          style={{
            height: `calc(var(--h) * ${extent.toFixed(3)} + 1px)`,
            ["--h" as string]: `min(${tallest.toFixed(1)}px, ${fits.join(", ")})`,
          }}
        >
          {items.map(({ product, form, glaze, missing }, index) => (
            <div
              className={cn(
                "relative -mb-[calc(var(--h)*0.045)] h-[var(--h)] shrink-0 motion-safe:transition-opacity motion-safe:duration-300",
                packed?.includes(product) && "opacity-25",
              )}
              key={index}
              style={{
                aspectRatio: aspectOf(form),
                marginInlineStart: index === 0 ? 0 : items[index - 1].product === product ? GAP : GROUP_GAP,
              }}
            >
              {missing.map((ghost, level) => (
                <div
                  className="absolute inset-0 text-[var(--warn)]"
                  key={level}
                  style={{ transform: `translateY(-${level * STACK_STEP}%)` }}
                >
                  <Vessel className="size-full" form={form} ghost={ghost} glaze={glaze} tight />
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A few pieces on a line in a list row. */
export function Pots({ products }: { products: string[] }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-end gap-1 self-center">
      {products.slice(0, 3).map((id) => (
        <Vessel className="h-9" form={PRODUCT[id].form} glaze={PRODUCT[id].glaze} key={id} tight />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ Stock */

/**
 * On the shelf, as one bar: promised pieces are dark, free ones lighter, and
 * pieces on their way are outlined.
 */
export function StockBar({ stock, className }: { stock: Stock; className?: string }) {
  const { onShelf, promised, free, incoming, short } = stock;
  const total = Math.max(1, onShelf + incoming, promised);
  const share = (count: number) => `${(count / total) * 100}%`;
  return (
    <span
      aria-label={[
        `${onShelf} on the shelf`,
        `${promised} promised`,
        short > 0 ? `${short} short` : `${free} free`,
        incoming > 0 && `${incoming} arriving`,
      ]
        .filter(Boolean)
        .join(", ")}
      className={cn("flex h-1.5 gap-0.5", className)}
      role="img"
    >
      {onShelf - free > 0 && <span className="rounded-[2px] bg-[var(--ink)]" style={{ width: share(onShelf - free) }} />}
      {free > 0 && <span className="rounded-[2px] bg-[var(--mid)]" style={{ width: share(free) }} />}
      {short > 0 && <span className="rounded-[2px] bg-[var(--warn)]" style={{ width: share(short) }} />}
      {incoming > short && (
        <span className="rounded-[2px] bg-[var(--faint)]" style={{ width: share(incoming - short) }} />
      )}
    </span>
  );
}

export function Count({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  disabled,
  className,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("w-32 shrink-0 [&_[data-slot=number-field-group]]:w-full [&_[data-slot=number-field]]:w-full [&_input]:w-0", className)}>
    <NumberField
      disabled={disabled}
      max={max}
      min={min}
      onValueChange={onChange}
      step={step}
      value={value}
    >
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput
          aria-label={label}
          onFocus={(event) => {
            const input = event.currentTarget;
            // Typing replaces the number. The field moves the caret first, so this waits for it.
            requestAnimationFrame(() => input.select());
          }}
        />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
    </div>
  );
}
