"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type FC,
  type ReactNode,
} from "react";
import * as echarts from "echarts/core";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import { motion, useReducedMotion } from "motion/react";
import {
  buildChartCss,
  flattenColor,
  getColorsCount,
  observeChartTheme,
  resolveColors,
  withAlpha,
  withChartFont,
  type ChartConfig,
  type ResolvedColors,
} from "./chart";
import { LegendOverlay, type LegendVariant } from "./legend";
import {
  ChartCanvas,
  ChartIcons,
  resolveTooltipPosition,
  tooltipIndicatorHtml,
  tooltipRow,
  tooltipShell,
  type TooltipPosition,
  type TooltipRoundness,
  type TooltipVariant,
} from "./tooltip";

echarts.use([GridComponent, TooltipComponent, CanvasRenderer]);

export interface PlotProps {
  config: ChartConfig;
  className?: string;
  style?: CSSProperties;
  animation?: boolean;
  isLoading?: boolean;
  ariaLabel?: string;
  chartOptions?: Record<string, unknown>;
  children?: ReactNode;
}

export interface PlotLegendProps {
  variant?: LegendVariant;
  align?: "left" | "center" | "right";
  verticalAlign?: "top" | "bottom";
}

export interface PlotTooltipProps {
  variant?: TooltipVariant;
  roundness?: TooltipRoundness;
  position?: TooltipPosition;
  valueFormatter?: (value: number) => string;
}

export interface ValueAxisProps {
  tickFormatter?: (value: number) => string;
  tickCount?: number;
  hideDots?: boolean;
}

export interface CategoryAxisProps {
  tickFormatter?: (value: string, index: number) => string;
  hideDots?: boolean;
}

export function part<Props extends object = object>(name: string) {
  const Part: FC<Props> = () => null;
  Part.displayName = name;
  return Part;
}

export function readPart<Props extends object>(children: ReactNode, slot: FC<Props>): Props | undefined {
  let result: Props | undefined;
  Children.forEach(children, (child) => {
    if (isValidElement<Props>(child) && child.type === slot) result = child.props;
  });
  return result;
}

export function labelOf(config: ChartConfig, key: string) {
  const label = config[key]?.label;
  return typeof label === "string" ? label : key;
}

export function quantity(count: number, singular: string, plural = singular + "s") {
  return `${count} ${count === 1 ? singular : plural}`;
}

export const formatNumber = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 6 });
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export type TipRow = { key?: string; label: string; value: string; detail?: string };
export type PlotView = ResolvedColors & {
  width: number;
  height: number;
  font: string;
  loading: boolean;
  color: (key: string) => string;
  tip: (title: string, rows: TipRow[]) => string;
};

/** The small round ticks, muted labels and dashed guides used on the Cartesian charts. */
export function axis(view: PlotView, options?: ValueAxisProps | CategoryAxisProps, grid = false) {
  const { tokens, loading } = view;
  return {
    axisLine: { show: false },
    axisTick: {
      show: !!options && !options.hideDots && !loading,
      alignWithLabel: true,
      length: 0.5,
      lineStyle: { color: flattenColor(tokens.border, tokens.background), width: 3, cap: "round" },
    },
    axisLabel: {
      show: !!options && !loading,
      color: tokens.mutedForeground,
      fontSize: 11,
      margin: 9,
      hideOverlap: true,
      formatter: options?.tickFormatter,
    },
    splitLine: { show: grid && !loading, lineStyle: { color: tokens.border, type: [3, 3], width: 1 } },
  };
}

type PlotFrameProps = PlotProps & {
  name: string;
  summary: string;
  count: number;
  keys?: string[];
  tooltip?: PlotTooltipProps;
  legend?: PlotLegendProps;
  footer?: ReactNode;
  render: (view: PlotView) => echarts.EChartsCoreOption;
  showPoint?: (chart: echarts.ECharts, index: number) => void;
  onItemClick?: (index: number, series: number, type?: string) => void;
};

/** Keep the canvas alive across React updates. A resize can change labels and geometry,
 * so rebuild the option after measuring the plot, including a newly wrapped legend. */
export function PlotFrame({
  name,
  summary,
  count,
  config,
  className,
  style,
  animation = true,
  isLoading = false,
  ariaLabel,
  chartOptions,
  keys = Object.keys(config),
  tooltip,
  legend,
  footer,
  render,
  showPoint,
  onItemClick,
}: PlotFrameProps) {
  const chartId = "chart-" + useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);
  const reduceMotion = useReducedMotion();
  const paint = useRef<(animate: boolean) => void>(() => {});
  const click = useRef(onItemClick);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      const chart = chartRef.current;
      if (chart && mount.clientWidth === chart.getWidth() && mount.clientHeight === chart.getHeight()) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => paint.current(false));
    });
    observer.observe(mount);
    const theme = observeChartTheme(mount, () => paint.current(false));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      theme.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    click.current = isLoading ? undefined : onItemClick;
    paint.current = (animate) => {
      const mount = mountRef.current;
      const container = containerRef.current;
      if (!mount || !container || !mount.clientWidth || !mount.clientHeight) return;
      if (!chartRef.current) {
        chartRef.current = echarts.init(mount);
        chartRef.current.on("click", (params) => {
          if (params.componentType === "series")
            click.current?.(params.dataIndex, params.seriesIndex ?? 0, params.dataType);
        });
      }
      const chart = chartRef.current;
      if (mount.clientWidth !== chart.getWidth() || mount.clientHeight !== chart.getHeight()) {
        chart.resize({ animation: { duration: 0 } });
      }
      const resolved = resolveColors(container, config, Object.keys(config));
      const view: PlotView = {
        ...resolved,
        width: chart.getWidth(),
        height: chart.getHeight(),
        font: getComputedStyle(container).fontFamily,
        loading: isLoading,
        color: (key) =>
          isLoading
            ? withAlpha(resolved.tokens.foreground, 0.09)
            : (resolved.series[key]?.[0] ?? resolved.tokens.mutedForeground),
        tip: (label, rows) =>
          tooltipShell({
            label,
            roundness: tooltip?.roundness ?? "lg",
            variant: tooltip?.variant ?? "default",
            body: rows
              .map(({ key, label, value, detail }) => {
                const item = key && config[key];
                return tooltipRow({
                  indicatorHtml:
                    key && item
                      ? tooltipIndicatorHtml(key, getColorsCount(item), item.icon)
                      : '<div class="h-2.5 w-2.5 shrink-0"></div>',
                  labelText: label,
                  valueText: value,
                  detailText: detail,
                  dimmed: "",
                });
              })
              .join(""),
          }),
      };
      const { tooltip: tip, ...option } = render(view);
      const merged: echarts.EChartsCoreOption = {
        animation: animate && animation && !reduceMotion && !isLoading,
        animationDuration: 480,
        animationDurationUpdate: 320,
        animationEasing: "cubicOut",
        tooltip: {
          show: !!tooltip && !isLoading,
          trigger: "item",
          confine: true,
          backgroundColor: "transparent",
          borderWidth: 0,
          padding: 0,
          transitionDuration: 0,
          extraCssText: "box-shadow:none;",
          position: resolveTooltipPosition(tooltip?.position ?? "variable"),
          ...(typeof tip === "object" && tip),
        },
        ...option,
        ...(!isLoading && chartOptions),
      };
      chart.setOption(withChartFont(merged, container), { notMerge: true });
    };
    paint.current(true);
  }, [animation, chartOptions, config, isLoading, onItemClick, reduceMotion, render, tooltip]);

  const legendElement = legend && !isLoading && keys.length > 0 && (
    <LegendOverlay
      seriesKeys={keys}
      config={config}
      variant={legend.variant ?? "rounded-square"}
      align={legend.align ?? "center"}
      verticalAlign={legend.verticalAlign ?? "bottom"}
      selectedKey={null}
      hoveredKey={null}
      isClickable={false}
      onToggle={() => {}}
      wrap
      style={{ flexShrink: 0 }}
    />
  );

  return (
    <div
      ref={containerRef}
      data-hui-chart={name}
      data-chart={chartId}
      aria-busy={isLoading}
      className={`relative flex min-w-0 flex-col gap-2 text-xs ${className ?? ""}`}
      style={style}
    >
      <style dangerouslySetInnerHTML={{ __html: buildChartCss(chartId, config, "18rem") }} />
      <ChartIcons config={config} />
      {legend?.verticalAlign === "top" && legendElement}
      {/* Clip transformed tooltips at the canvas so its own focus outline stays visible. */}
      <div className="relative min-h-0 flex-1 [&>[role=img]]:overflow-clip">
        <ChartCanvas
          mountRef={mountRef}
          chartRef={chartRef}
          label={isLoading ? "Loading chart" : (ariaLabel ?? summary)}
          count={tooltip && !isLoading ? count : 0}
          showPoint={showPoint}
        />
      </div>
      {legend?.verticalAlign !== "top" && legendElement}
      {!isLoading && footer}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <motion.div
            role="status"
            aria-live="polite"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="text-foreground bg-background flex items-center justify-center gap-2 rounded-full border border-border px-3.5 py-2 text-xs font-medium shadow-[var(--hui-shadow-soft,0_2px_6px_#0001)]"
          >
            <div
              aria-hidden
              className={`border-border border-t-[var(--hui-accent-9,currentColor)] size-3.5 rounded-full border-2 ${reduceMotion ? "" : "animate-spin"}`}
            />
            <span>Loading</span>
          </motion.div>
        </div>
      )}
    </div>
  );
}
