"use client";

import {
  roundnessClass,
  tooltipVariantClass,
  type TooltipRoundness,
  type TooltipVariant,
} from "@/registry/default/ui/charts/tooltip";
import { colorVar, indicatorBackground } from "@/registry/default/ui/charts/chart";
import { useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

/**
 * The chart tooltip as React markup, for charts drawn with DOM elements
 * instead of a canvas. The classes mirror `tooltipShell` and `tooltipRow`, so
 * a Tracker or Bar List tooltip is indistinguishable from an ECharts one.
 */
export function ChartTooltipCard({
  label,
  children,
  roundness = "lg",
  variant = "default",
}: {
  label?: ReactNode;
  children: ReactNode;
  roundness?: TooltipRoundness;
  variant?: TooltipVariant;
}) {
  return (
    <div
      data-slot="chart-tooltip"
      className={`grid min-w-[min(8rem,100%)] max-w-[min(20rem,100%,90vw)] grid-cols-1 items-start gap-2.5 whitespace-normal border border-[var(--hui-color-border-overlay,var(--border,var(--hui-chart-edge,#e3e6ec)))] px-3.5 py-3 text-xs text-foreground shadow-[var(--hui-shadow-overlay,0_4px_16px_#0002)] [overflow-wrap:anywhere] ${roundnessClass[roundness]} ${tooltipVariantClass[variant]}`}
    >
      {label != null && <div className="text-foreground font-semibold tracking-tight">{label}</div>}
      <div className="grid gap-2">{children}</div>
    </div>
  );
}

export function ChartTooltipItem({
  dataKey,
  colorsCount = 1,
  icon: Icon,
  label,
  value,
  detail,
}: {
  dataKey: string;
  colorsCount?: number;
  /** Replaces the color marker. */
  icon?: ComponentType;
  label: ReactNode;
  value?: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2">
      {Icon ? (
        <div
          aria-hidden
          className="flex size-3 shrink-0 [&_svg]:size-full"
          style={{ color: `var(${colorVar(dataKey)})` }}
        >
          <Icon />
        </div>
      ) : (
        <div
          aria-hidden
          className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
          style={{ background: indicatorBackground(dataKey, colorsCount) }}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 leading-4">
        <span className="text-muted-foreground">{label}</span>
        {value != null && (
          <span className="ms-auto text-end text-foreground font-semibold tabular-nums">{value}</span>
        )}
      </div>
      {detail != null && (
        <div className="text-muted-foreground basis-full ps-[18px] leading-4">{detail}</div>
      )}
    </div>
  );
}

/**
 * Places a tooltip above an anchor point inside a positioned container. Like
 * the ECharts tooltip with `confine`, it is shifted horizontally so it never
 * spills past the container's edges.
 */
export function FloatingChartTooltip({
  anchor,
  containerWidth,
  children,
}: {
  /** Center x and top y of the hovered mark, relative to the container. */
  anchor: { x: number; y: number } | null;
  containerWidth: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!anchor || !ref.current) return;
    const next = ref.current.offsetWidth;
    if (next !== width) setWidth(next);
  }, [anchor, children, containerWidth, width]);

  if (!anchor) return null;
  const left = Math.max(0, Math.min(anchor.x - width / 2, containerWidth - width));

  return (
    <div
      ref={ref}
      role="presentation"
      className="pointer-events-none absolute z-30 w-max"
      style={{
        left,
        maxWidth: containerWidth,
        top: anchor.y,
        transform: "translateY(calc(-100% - 8px))",
        visibility: width ? "visible" : "hidden",
      }}
    >
      {children}
    </div>
  );
}
