"use client";

import {
  buildChartCss,
  getColorsCount,
  indicatorBackground,
  type ChartConfig,
} from "@/registry/default/ui/charts/chart";
import { LegendOverlay, type LegendVariant } from "@/registry/default/ui/charts/legend";
import {
  ChartTooltipCard,
  ChartTooltipItem,
  FloatingChartTooltip,
} from "@/registry/default/ui/charts/tooltip-card";
import type { TooltipRoundness, TooltipVariant } from "@/registry/default/ui/charts/tooltip";
import { motion, useReducedMotion } from "motion/react";
import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type { ChartConfig, LegendVariant, TooltipRoundness, TooltipVariant };

export interface CategoryBarMarker {
  /** Position on the same scale as the summed values. */
  value: number;
  /** Shown in the marker's tooltip and accessible name. */
  label?: ReactNode;
}

export interface CategoryBarProps<TData extends Record<string, unknown>> {
  data: TData[];
  /** One entry per segment. Each row's `nameKey` value names its entry. */
  config: ChartConfig;
  nameKey: keyof TData & string;
  valueKey: keyof TData & string;
  className?: string;
  /** Bar height in pixels. */
  height?: number;
  /** Gap between segments in pixels. */
  gap?: number;
  marker?: CategoryBarMarker;
  /** Show cumulative values under each segment boundary. */
  showLabels?: boolean;
  /** Show percentages instead of values in labels and tooltips. */
  percent?: boolean;
  /** Formats segment values in tooltips and the accessible name. */
  valueFormatter?: (value: number) => string;
  /**
   * Formats positions on the scale: boundary labels and the marker. Defaults
   * to `valueFormatter`. Use it when the scale has an origin other than zero.
   */
  labelFormatter?: (value: number) => string;
  tooltip?: boolean;
  tooltipVariant?: TooltipVariant;
  tooltipRoundness?: TooltipRoundness;
  showLegend?: boolean;
  legendVariant?: LegendVariant;
  animation?: boolean;
  isLoading?: boolean;
  ariaLabel?: string;
}

type Segment = {
  key: string;
  label: string;
  value: number;
  start: number;
  share: number;
  colorsCount: number;
};

type Active =
  | { kind: "segment"; index: number; anchor: { x: number; y: number }; width: number }
  | { kind: "marker"; anchor: { x: number; y: number }; width: number };

/** Keep the two ends and as many intermediate labels as their rendered text allows. */
function ScaleLabels({ ticks, total, format }: {
  ticks: number[];
  total: number;
  format: (value: number) => string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const scale = ref.current;
    if (!scale) return;
    const labels = Array.from(scale.querySelectorAll("span"));
    const fit = () => {
      const rects = labels.map((label) => label.getBoundingClientRect());
      const end = rects.at(-1);
      if (!end) return;
      let right = -Infinity;
      for (const [index, rect] of rects.entries()) {
        const visible = rect === end || (rect.left >= right + 6 && rect.right + 6 <= end.left);
        labels[index].style.visibility = visible ? "visible" : "hidden";
        if (visible) right = rect.right;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(scale);
    for (const label of labels) observer.observe(label);
    return () => observer.disconnect();
  }, [ticks]);

  return (
    <div ref={ref} aria-hidden className="text-muted-foreground relative h-3 overflow-hidden font-mono text-[10px] tabular-nums">
      {ticks.map((tick, index) => {
        const last = index === ticks.length - 1;
        return (
          <span
            key={tick}
            className="absolute top-0 max-w-full truncate leading-none"
            style={{
              left: last ? undefined : `${(tick / total) * 100}%`,
              right: last ? 0 : undefined,
              transform: index === 0 || last ? undefined : "translateX(-50%)",
            }}
          >
            {format(tick)}
          </span>
        );
      })}
    </div>
  );
}

export function CategoryBar<TData extends Record<string, unknown>>({
  data,
  config,
  nameKey,
  valueKey,
  className,
  height = 8,
  gap = 2,
  marker,
  showLabels = false,
  percent = false,
  valueFormatter,
  labelFormatter,
  tooltip = true,
  tooltipVariant = "default",
  tooltipRoundness = "lg",
  showLegend = false,
  legendVariant = "rounded-square",
  animation = true,
  isLoading = false,
  ariaLabel,
}: CategoryBarProps<TData>) {
  const rawId = useId();
  const chartId = `chart-${rawId.replace(/:/g, "")}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const animate = animation && !shouldReduceMotion;
  const css = useMemo(() => buildChartCss(chartId, config), [chartId, config]);
  const [active, setActive] = useState<Active | null>(null);

  const { segments, total } = useMemo(() => {
    let running = 0;
    const list: Segment[] = [];
    for (const datum of data) {
      const key = String(datum[nameKey] ?? "");
      const raw = Number(datum[valueKey]);
      const value = Number.isFinite(raw) ? Math.max(0, raw) : 0;
      list.push({
        key,
        label: String(config[key]?.label ?? key),
        value,
        start: running,
        share: 0,
        colorsCount: getColorsCount(config[key] ?? {}),
      });
      running += value;
    }
    for (const segment of list) segment.share = running > 0 ? segment.value / running : 0;
    return { segments: list, total: running };
  }, [data, config, nameKey, valueKey]);

  const formatValue = (value: number) => valueFormatter?.(value) ?? value.toLocaleString();
  const formatShare = (share: number) =>
    `${(share * 100).toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
  const formatPosition = (value: number) =>
    percent
      ? formatShare(total > 0 ? value / total : 0)
      : (labelFormatter?.(value) ?? formatValue(value));
  const markerPosition =
    marker && Number.isFinite(marker.value) && total > 0 ? Math.min(Math.max(marker.value / total, 0), 1) : null;

  const defaultAriaLabel = `${segments
    .map((segment) => `${segment.label} ${formatValue(segment.value)} (${formatShare(segment.share)})`)
    .join(", ")}${
    marker && markerPosition != null ? `. Marker at ${formatPosition(marker.value)}${marker.label ? `, ${String(marker.label)}` : ""}` : ""
  }`;

  const anchorFor = (x: number) => {
    const container = containerRef.current;
    const bar = barRef.current;
    if (!container || !bar) return null;
    const outer = container.getBoundingClientRect();
    const rect = bar.getBoundingClientRect();
    return {
      anchor: { x: rect.left - outer.left + rect.width * x, y: rect.top - outer.top - (marker ? 4 : 0) },
      width: outer.width,
    };
  };

  const showSegment = (index: number) => {
    if (!tooltip) return;
    const segment = segments[index];
    const at = anchorFor(total > 0 ? (segment.start + segment.value / 2) / total : 0);
    if (at) setActive({ kind: "segment", index, ...at });
  };
  const showMarker = () => {
    if (!tooltip || markerPosition === null) return;
    const at = anchorFor(markerPosition);
    if (at) setActive({ kind: "marker", ...at });
  };

  const visibleIndices = useMemo(
    () => segments.flatMap((segment, index) => (segment.value > 0 ? [index] : [])),
    [segments],
  );
  const labels = useMemo(
    () => [0, ...visibleIndices.map((index) => segments[index].start + segments[index].value)],
    [segments, visibleIndices],
  );

  const inspect = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = active?.kind === "segment" ? visibleIndices.indexOf(active.index) : visibleIndices.length;
    const last = visibleIndices.length - (markerPosition == null ? 1 : 0);
    let next: number;
    switch (event.key) {
      case "ArrowLeft": next = Math.max(0, current - 1); break;
      case "ArrowRight": next = Math.min(last, current + 1); break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      case "Escape": setActive(null); return;
      default: return;
    }
    event.preventDefault();
    if (next === visibleIndices.length) showMarker();
    else if (visibleIndices[next] != null) showSegment(visibleIndices[next]);
  };
  const activeSegment = active?.kind === "segment" ? segments[active.index] : null;

  return (
    <div
      ref={containerRef}
      data-hui-chart="category-bar" data-chart={chartId}
      className={`relative flex min-w-0 flex-col gap-3 text-xs ${className ?? ""}`}
      aria-busy={isLoading}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="relative" style={{ paddingTop: marker ? 4 : 0, paddingBottom: marker ? 4 : 0 }}>
        <div
          ref={barRef}
          role="img"
          aria-label={isLoading ? "Loading" : (ariaLabel ?? defaultAriaLabel)}
          dir="ltr"
          className="relative flex w-full rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
          tabIndex={tooltip && !isLoading && total > 0 ? 0 : undefined}
          onFocus={() => { if (visibleIndices.length) showSegment(visibleIndices[0]); }}
          onBlur={() => setActive(null)}
          onKeyDown={inspect}
          style={{ height, gap: `min(${gap}px, ${50 / Math.max(visibleIndices.length, 1)}%)` }}
          onPointerLeave={() => setActive(null)}
        >
          {isLoading ? (
            <div className="bg-foreground/5 w-full rounded-full" />
          ) : (
            segments.map((segment, index) =>
              segment.value > 0 ? (
                <motion.div
                  key={`${segment.key}-${index}`}
                  className="h-full min-w-0 origin-left rounded-[2px] transition-opacity first:rounded-l-full last:rounded-r-full hover:opacity-70"
                  style={{
                    flexGrow: segment.value,
                    flexBasis: 0,
                    background: indicatorBackground(segment.key, segment.colorsCount),
                  }}
                  initial={animate ? { opacity: 0, scaleX: 0.6 } : false}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{
                    duration: 0.48,
                    ease: [0.22, 1, 0.36, 1],
                    delay: animate ? Math.min(index * 0.04, 0.24) : 0,
                  }}
                  onPointerEnter={() => showSegment(index)}
                />
              ) : null,
            )
          )}
        </div>
        {markerPosition !== null && !isLoading && (
          <div
            aria-hidden
            className="absolute top-0 bottom-0 flex w-3 -translate-x-1/2 cursor-default justify-center"
            style={{ left: `${markerPosition * 100}%` }}
            onPointerEnter={showMarker}
            onPointerLeave={() => setActive(null)}
          >
            <div className="bg-foreground ring-background h-full w-1 rounded-full ring-2" />
          </div>
        )}
      </div>
      {showLabels && total > 0 && !isLoading && (
        <ScaleLabels ticks={labels} total={total} format={formatPosition} />
      )}
      {showLegend && !isLoading && (
        <LegendOverlay
          seriesKeys={segments.map((segment) => segment.key)}
          config={config}
          variant={legendVariant}
          align="left"
          verticalAlign="bottom"
          selectedKey={null}
          hoveredKey={activeSegment?.key ?? null}
          isClickable={false}
          onToggle={() => {}}
          wrap
          style={{}}
        />
      )}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <motion.div
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="text-foreground bg-background flex items-center justify-center gap-2 rounded-full border border-border px-3.5 py-2 text-xs font-medium shadow-[var(--hui-shadow-soft,0_2px_6px_#0001)]"
          >
            <div
              aria-hidden
              className={`border-border border-t-[var(--hui-accent-9,currentColor)] size-3.5 rounded-full border-2 ${shouldReduceMotion ? "" : "animate-spin"}`}
            />
            <span>Loading</span>
          </motion.div>
        </div>
      )}
      <FloatingChartTooltip anchor={active?.anchor ?? null} containerWidth={active?.width ?? 0}>
        {activeSegment && (
          <ChartTooltipCard variant={tooltipVariant} roundness={tooltipRoundness}>
            <ChartTooltipItem
              dataKey={activeSegment.key}
              colorsCount={activeSegment.colorsCount}
              icon={config[activeSegment.key]?.icon}
              label={activeSegment.label}
              value={percent ? formatShare(activeSegment.share) : formatValue(activeSegment.value)}
              // With a custom scale, the segment's range on that scale says more than its share.
              detail={
                labelFormatter && !percent
                  ? `${formatPosition(activeSegment.start)}–${formatPosition(activeSegment.start + activeSegment.value)}`
                  : percent
                    ? formatValue(activeSegment.value)
                    : formatShare(activeSegment.share)
              }
            />
          </ChartTooltipCard>
        )}
        {active?.kind === "marker" && marker && (
          <ChartTooltipCard variant={tooltipVariant} roundness={tooltipRoundness}>
            <div className="flex items-center justify-between gap-4 leading-none">
              <span className="text-muted-foreground">{marker.label ?? "Marker"}</span>
              <span className="text-foreground font-semibold tabular-nums">
                {formatPosition(marker.value)}
              </span>
            </div>
          </ChartTooltipCard>
        )}
      </FloatingChartTooltip>
    </div>
  );
}
