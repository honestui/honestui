"use client";

import {
  buildChartCss,
  observeChartTheme,
  getColorsCount,
  resolveColors,
  withAlpha,
  type ChartConfig,
  type ResolvedColors,
  withChartFont,
} from "@/registry/default/ui/charts/chart";
import { LegendOverlay, type LegendVariant } from "@/registry/default/ui/charts/legend";
import {
  buildReferenceSeries,
  collectReferences,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  referenceColorKeys,
  referenceValues,
} from "@/registry/default/ui/charts/reference";
import {
  buildInsideZoom,
  collectZoom,
  isZoomed,
  Zoom,
  useZoomWheelGuard,
  ZOOM_RESET_CLASS,
} from "@/registry/default/ui/charts/zoom";
import {
  ChartIcons,
  resolveTooltipPosition,
  tooltipIndicatorHtml,
  tooltipRow,
  ChartCanvas,
  tooltipShell,
  type TooltipPosition,
  type TooltipRoundness,
  type TooltipVariant,
} from "@/registry/default/ui/charts/tooltip";
import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FC,
  type ReactNode,
} from "react";
import {
  GridComponent,
  MarkAreaComponent,
  TooltipComponent,
  type GridComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import {
  dataQualityAriaSummary,
  DataStatusKey,
  rangeWhiskerSeries,
  readSeriesQuality,
  reportDataQualityIssues,
  resolveDataStatusText,
  statusNotesHtml,
  statusPointStyles,
  summarizeDataQuality,
  type DataStatus,
  type DataQualitySummary,
  type DataStatusText,
  type PointQuality,
  type ResolvedDataStatusText,
} from "@/registry/default/ui/charts/data-quality";
import {
  axisTruncation,
  fitDomain,
  formatCount,
  HONESTY_PREFIX,
  HonestyKeyItems,
  honestyNotesHtml,
  isLowSample,
  readSampleSizes,
  readValue,
  resolveHonestyText,
  type ChartHonestyText,
  type HonestyKeyEntry,
  type HonestyNote,
  type ResolvedChartHonestyText,
  type SampleSizeDisplay,
} from "@/registry/default/ui/charts/honesty";
import {
  CustomChart,
  ScatterChart as ScatterChartModule,
  type CustomSeriesOption,
  type LineSeriesOption,
  type ScatterSeriesOption,
} from "echarts/charts";
import type { DataZoomComponentOption } from "echarts/components";
import { motion, useReducedMotion } from "motion/react";
import { CanvasRenderer } from "echarts/renderers";
import type { ComposeOption } from "echarts/core";
import * as echarts from "echarts/core";

export type {
  ChartConfig,
  LegendVariant,
  TooltipPosition,
  TooltipRoundness,
  TooltipVariant,
};

echarts.use([
  ScatterChartModule,
  CustomChart,
  GridComponent,
  MarkAreaComponent,
  TooltipComponent,
  CanvasRenderer,
]);

type EChartsInstance = ReturnType<typeof echarts.init>;
type EChartsOption = ComposeOption<
  | ScatterSeriesOption
  | CustomSeriesOption
  | LineSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | DataZoomComponentOption
>;
type ArrayItem<T> = T extends readonly (infer U)[] ? U : T;
type XAxisOption = ArrayItem<NonNullable<EChartsOption["xAxis"]>>;
type YAxisOption = ArrayItem<NonNullable<EChartsOption["yAxis"]>>;

const GRAY = "rgba(120, 120, 120, 1)";
const SELECTION_DIM = 0.2;

export type ScatterVariant = "standard" | "bubble";
export type ScatterSymbol =
  | "circle"
  | "rect"
  | "roundRect"
  | "triangle"
  | "diamond"
  | "pin"
  | "arrow";

export type ScatterPoint<TData extends Record<string, unknown>> = {
  x: number;
  y: number;
  size?: number;
  seriesKey: string;
  datum: TData;
  index: number;
};

export interface ScatterChartProps<TData extends Record<string, unknown>> {
  data: TData[];
  config: ChartConfig;
  xDataKey: keyof TData & string;
  yDataKey: keyof TData & string;
  groupDataKey?: keyof TData & string;
  pointNameDataKey?: keyof TData & string;
  className?: string;
  animation?: boolean;
  defaultSelectedDataKey?: string | null;
  onSelectionChange?: (key: string | null) => void;
  onPointClick?: (point: ScatterPoint<TData>) => void;
  isLoading?: boolean;
  loadingPoints?: number;
  ariaLabel?: string;
  statusKey?: keyof TData & string;
  xLowerKey?: keyof TData & string;
  xUpperKey?: keyof TData & string;
  yLowerKey?: keyof TData & string;
  yUpperKey?: keyof TData & string;
  dataStatusText?: DataStatusText;
  /**
   * The row field with the number of observations behind each point. Shown in
   * the tooltip, or beside each point with `sampleSizeDisplay="label"`.
   */
  sampleSizeKey?: keyof TData & string;
  /** Points with fewer observations get a dashed ring and a key entry. */
  minSampleSize?: number;
  /** Where the sample size shows. Defaults to the tooltip, because scatter plots are dense. */
  sampleSizeDisplay?: SampleSizeDisplay;
  /** Rewords the axis and sample-size text. */
  honestyText?: ScatterHonestyText;
  chartOptions?: Record<string, unknown>;
  children?: ReactNode;
}

/** The shared honesty text, plus a notice for each axis, since both are value axes. */
export type ScatterHonestyText = ChartHonestyText & {
  xAxisStartsAt?: (value: string) => string;
  xAxisEndsAt?: (value: string) => string;
  xAxisDescription?: (value: string) => string;
  yAxisStartsAt?: (value: string) => string;
  yAxisEndsAt?: (value: string) => string;
  yAxisDescription?: (value: string) => string;
};

type ResolvedScatterHonestyText = ResolvedChartHonestyText &
  Required<Omit<ScatterHonestyText, keyof ChartHonestyText>>;

const SCATTER_AXIS_TEXT: Required<Omit<ScatterHonestyText, keyof ChartHonestyText>> = {
  xAxisStartsAt: (value) => `X axis starts at ${value}`,
  xAxisEndsAt: (value) => `X axis ends at ${value}`,
  xAxisDescription: (value) =>
    `The x axis stops at ${value} instead of zero, so distances along it look larger than they are.`,
  yAxisStartsAt: (value) => `Y axis starts at ${value}`,
  yAxisEndsAt: (value) => `Y axis ends at ${value}`,
  yAxisDescription: (value) =>
    `The y axis stops at ${value} instead of zero, so distances along it look larger than they are.`,
};

function resolveScatterHonestyText(text?: ScatterHonestyText): ResolvedScatterHonestyText {
  const axisText = { ...SCATTER_AXIS_TEXT };
  for (const key of Object.keys(SCATTER_AXIS_TEXT) as (keyof typeof SCATTER_AXIS_TEXT)[]) {
    const value = text?.[key];
    if (value) axisText[key] = value;
  }
  return { ...resolveHonestyText(text), ...axisText };
}

export interface ScatterProps {
  dataKey: string;
  variant?: ScatterVariant;
  sizeDataKey?: string;
  symbol?: ScatterSymbol;
  symbolSize?: number;
  minSize?: number;
  maxSize?: number;
  fillOpacity?: number;
  isClickable?: boolean;
  large?: boolean;
  largeThreshold?: number;
}

const Scatter: FC<ScatterProps> = () => null;
Scatter.displayName = "ScatterChart.Scatter";

export interface AxisProps {
  tickFormatter?: (value: number, index: number) => string;
  label?: string;
  hideDots?: boolean;
  /**
   * The axis start. `"auto"` fits it to the data on round numbers. When the
   * axis you set does not reach zero, the chart says so in its key.
   */
  min?: number | "auto";
  max?: number;
  /** `"off"` hides the notice and break mark for an axis that does not reach zero. */
  truncationNotice?: "auto" | "off";
}

const XAxis: FC<AxisProps> = () => null;
XAxis.displayName = "ScatterChart.XAxis";

const YAxis: FC<AxisProps> = () => null;
YAxis.displayName = "ScatterChart.YAxis";

const Grid: FC = () => null;
Grid.displayName = "ScatterChart.Grid";

export type QuadrantLabels = {
  topLeft?: string;
  topRight?: string;
  bottomLeft?: string;
  bottomRight?: string;
};

export interface QuadrantsProps {
  xSplit: number;
  ySplit: number;
  labels?: QuadrantLabels;
  showLabels?: boolean;
}

const Quadrants: FC<QuadrantsProps> = () => null;
Quadrants.displayName = "ScatterChart.Quadrants";

export interface TooltipProps {
  variant?: TooltipVariant;
  roundness?: TooltipRoundness;
  position?: TooltipPosition;
  xValueFormatter?: (value: number) => string;
  yValueFormatter?: (value: number) => string;
  sizeValueFormatter?: (value: number) => string;
  defaultIndex?: number;
}

const Tooltip: FC<TooltipProps> = () => null;
Tooltip.displayName = "ScatterChart.Tooltip";

export interface LegendProps {
  variant?: LegendVariant;
  align?: "left" | "center" | "right";
  verticalAlign?: "top" | "middle" | "bottom";
  isClickable?: boolean;
}

const Legend: FC<LegendProps> = () => null;
Legend.displayName = "ScatterChart.Legend";

type ScatterSlot = Required<
  Pick<
    ScatterProps,
    | "dataKey"
    | "variant"
    | "symbol"
    | "symbolSize"
    | "minSize"
    | "maxSize"
    | "fillOpacity"
    | "isClickable"
    | "large"
    | "largeThreshold"
  >
> &
  Pick<ScatterProps, "sizeDataKey">;
type AxisSlot = AxisProps & { present: boolean };
type QuadrantsSlot = QuadrantsProps & { present: boolean; showLabels: boolean };
type TooltipSlot = Required<Pick<TooltipProps, "variant" | "roundness" | "position">> &
  Omit<TooltipProps, "variant" | "roundness" | "position"> & { present: boolean };
type LegendSlot = Required<
  Pick<LegendProps, "variant" | "align" | "verticalAlign" | "isClickable">
> & { present: boolean };

function matchesSlot(type: unknown, slot: unknown, name: string) {
  if (type === slot) return true;
  if (typeof type !== "function") return false;
  const candidate = (type as FC).displayName ?? type.name;
  return candidate === name || candidate === `ScatterChart.${name}`;
}

function collectConfig(children: ReactNode) {
  const scatters: ScatterSlot[] = [];
  let xAxis: AxisSlot = { present: false };
  let yAxis: AxisSlot = { present: false };
  let grid = false;
  let quadrants: QuadrantsSlot = {
    present: false,
    xSplit: 0,
    ySplit: 0,
    showLabels: true,
  };
  let tooltip: TooltipSlot = {
    present: false,
    variant: "default",
    roundness: "lg",
    position: "variable",
  };
  let legend: LegendSlot = {
    present: false,
    variant: "circle",
    align: "center",
    verticalAlign: "bottom",
    isClickable: false,
  };

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (matchesSlot(child.type, Scatter, "Scatter")) {
      const props = child.props as ScatterProps;
      scatters.push({
        dataKey: props.dataKey,
        variant: props.variant ?? "standard",
        sizeDataKey: props.sizeDataKey,
        symbol: props.symbol ?? "circle",
        symbolSize: props.symbolSize ?? 10,
        minSize: props.minSize ?? 8,
        maxSize: props.maxSize ?? 44,
        fillOpacity: props.fillOpacity ?? 0.78,
        isClickable: props.isClickable ?? false,
        large: props.large ?? false,
        largeThreshold: props.largeThreshold ?? 2000,
      });
    } else if (matchesSlot(child.type, XAxis, "XAxis")) {
      xAxis = { present: true, ...(child.props as AxisProps) };
    } else if (matchesSlot(child.type, YAxis, "YAxis")) {
      yAxis = { present: true, ...(child.props as AxisProps) };
    } else if (matchesSlot(child.type, Grid, "Grid")) {
      grid = true;
    } else if (matchesSlot(child.type, Quadrants, "Quadrants")) {
      const props = child.props as QuadrantsProps;
      quadrants = { present: true, showLabels: props.showLabels ?? true, ...props };
    } else if (matchesSlot(child.type, Tooltip, "Tooltip")) {
      const props = child.props as TooltipProps;
      tooltip = {
        present: true,
        variant: props.variant ?? "default",
        roundness: props.roundness ?? "lg",
        position: props.position ?? "variable",
        xValueFormatter: props.xValueFormatter,
        yValueFormatter: props.yValueFormatter,
        sizeValueFormatter: props.sizeValueFormatter,
        defaultIndex: props.defaultIndex,
      };
    } else if (matchesSlot(child.type, Legend, "Legend")) {
      const props = child.props as LegendProps;
      legend = {
        present: true,
        variant: props.variant ?? "circle",
        align: props.align ?? "center",
        verticalAlign: props.verticalAlign ?? "bottom",
        isClickable: props.isClickable ?? false,
      };
    }
  });

  return { scatters, xAxis, yAxis, grid, quadrants, tooltip, legend };
}

function finiteNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

// The padded extent, snapped outward to round numbers so the edge ticks read
// cleanly (3.0, not 3.0980000000000003).
function extent(values: number[]) {
  if (!values.length) return { min: 0, max: 1 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return { min: min - 1, max: max + 1 };
  const pad = (max - min) * 0.06;
  return fitDomain([min - pad, max + pad]) ?? { min: min - pad, max: max + pad };
}

function scaleBubble(value: number, values: number[], minSize: number, maxSize: number) {
  if (!values.length) return (minSize + maxSize) / 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return (minSize + maxSize) / 2;
  const ratio = Math.sqrt(Math.max(0, value - min) / (max - min));
  return minSize + ratio * (maxSize - minSize);
}

function scatterPaint(slots: string[], opacity: number, bubble: boolean) {
  const colors = slots.length ? slots : [GRAY];
  if (colors.length === 1) return withAlpha(colors[0], opacity);
  if (!bubble) return withAlpha(colors[colors.length - 1], opacity);
  return new echarts.graphic.RadialGradient(0.38, 0.32, 0.78, [
    { offset: 0, color: withAlpha(colors[0], Math.min(1, opacity + 0.16)) },
    { offset: 1, color: withAlpha(colors[colors.length - 1], opacity) },
  ]);
}

function buildMarkArea(params: {
  slot: QuadrantsSlot;
  xRange: { min: number; max: number };
  yRange: { min: number; max: number };
  base: string;
  tokens: ResolvedColors["tokens"];
}): ScatterSeriesOption["markArea"] {
  const { slot, xRange, yRange, base, tokens } = params;
  if (!slot.present) return undefined;
  const labels = slot.labels ?? {};
  const areas = [
    [labels.topLeft, xRange.min, slot.xSplit, slot.ySplit, yRange.max, 0.035],
    [labels.topRight, slot.xSplit, xRange.max, slot.ySplit, yRange.max, 0.065],
    [labels.bottomLeft, xRange.min, slot.xSplit, yRange.min, slot.ySplit, 0.018],
    [labels.bottomRight, slot.xSplit, xRange.max, yRange.min, slot.ySplit, 0.045],
  ] as const;

  return {
    silent: true,
    animation: false,
    label: {
      show: slot.showLabels,
      position: "insideTopLeft",
      color: tokens.mutedForeground,
      fontSize: 11,
      padding: [4, 3],
    },
    data: areas.map(([name, x1, x2, y1, y2, alpha]) => [
      {
        name: name ?? "",
        xAxis: x1,
        yAxis: y1,
        itemStyle: {
          color: withAlpha(base, alpha),
          borderColor: withAlpha(tokens.border, 0.72),
          borderWidth: 1,
        },
      },
      { xAxis: x2, yAxis: y2 },
    ]),
  } as ScatterSeriesOption["markArea"];
}

// A break mark on the edge of the axis that does not reach zero: on the bottom
// edge for x, on the left edge for y. Each sits a little away from the corner,
// so the two never touch when both axes are cut.
function axisBreakMark(params: {
  axis: "x" | "y";
  stroke: string;
  background: string;
  z: number;
}): CustomSeriesOption {
  const { axis, stroke, background, z } = params;
  return {
    id: `${HONESTY_PREFIX}axis-break-${axis}`,
    type: "custom",
    data: [[0]],
    encode: { x: 0 },
    silent: true,
    clip: false,
    z,
    tooltip: { show: false },
    renderItem: (itemParams) => {
      const grid = itemParams.coordSys as unknown as { x: number; y: number; height: number };
      const bottom = grid.y + grid.height;
      if (axis === "x") {
        const x = grid.x + 16;
        const slash = (dx: number) => ({
          type: "line" as const,
          shape: { x1: x + dx - 2.5, y1: bottom + 3.5, x2: x + dx + 2.5, y2: bottom - 3.5 },
          style: { stroke, lineWidth: 1, lineCap: "round" as const },
        });
        return {
          type: "group",
          children: [
            { type: "rect", shape: { x: x - 1, y: bottom - 1.5, width: 6, height: 3 }, style: { fill: background } },
            slash(0),
            slash(4),
          ],
        };
      }
      const x = grid.x;
      const y = bottom - 16;
      const slash = (dy: number) => ({
        type: "line" as const,
        shape: { x1: x - 3.5, y1: y + dy + 2.5, x2: x + 3.5, y2: y + dy - 2.5 },
        style: { stroke, lineWidth: 1, lineCap: "round" as const },
      });
      return {
        type: "group",
        children: [
          { type: "rect", shape: { x: x - 1.5, y: y - 5, width: 3, height: 6 }, style: { fill: background } },
          slash(0),
          slash(-4),
        ],
      };
    },
  };
}

const NO_STATUS: DataQualitySummary = { statuses: [], hasRanges: false };

type SamplePoint = { x: number; y: number; n: number; low: boolean; size: number };

// `n` beside each point when labels are on, and a dashed ring around points
// below the minimum. Low samples are ringed even when labels are off.
function scatterSampleSeries(params: {
  dataKey: string;
  points: SamplePoint[];
  showLabels: boolean;
  format: (n: number) => string;
  labelColor: string;
  ringColor: string;
  opacity: number;
  z: number;
}): CustomSeriesOption | null {
  const { dataKey, points, showLabels, format, labelColor, ringColor, opacity, z } = params;
  const items = points.filter((point) => showLabels || point.low);
  if (!items.length) return null;
  return {
    id: `${HONESTY_PREFIX}n-${dataKey}`,
    type: "custom",
    data: items.map((point) => [point.x, point.y, point.n, point.low ? 1 : 0, point.size]),
    encode: { x: 0, y: 1 },
    silent: true,
    clip: true,
    z,
    tooltip: { show: false },
    renderItem: (_params, api) => {
      const [cx, cy] = api.coord([api.value(0) as number, api.value(1) as number]);
      const n = api.value(2) as number;
      const low = api.value(3) === 1;
      const radius = (api.value(4) as number) / 2;
      const children: unknown[] = [];
      if (low) {
        children.push({
          type: "circle",
          shape: { cx, cy, r: radius + 3 },
          style: { fill: "none", stroke: ringColor, lineWidth: 1.25, lineDash: [2, 1.5] },
        });
      }
      if (showLabels) {
        children.push({
          type: "text",
          style: {
            text: format(n),
            x: cx,
            y: cy - radius - (low ? 5 : 3),
            fill: labelColor,
            fontSize: 9,
            align: "center",
            verticalAlign: "bottom",
          },
        });
      }
      return { type: "group", children, style: { opacity } } as unknown as ReturnType<
        NonNullable<CustomSeriesOption["renderItem"]>
      >;
    },
  };
}

// What a chart that reads data status knows about each row's point.
type ScatterQuality = {
  x: PointQuality[];
  y: PointQuality[];
  statusText: ResolvedDataStatusText;
};

function formatRange(
  point: PointQuality | undefined,
  quality: ScatterQuality | null,
  format: (value: number) => string,
): string | undefined {
  if (!point?.range || !quality) return undefined;
  return `${quality.statusText.rangeLabel} ${format(point.range.lower)} – ${format(point.range.upper)}`;
}

function createTooltipFormatter(params: {
  quality: ScatterQuality | null;
  data: Record<string, unknown>[];
  config: ChartConfig;
  xDataKey: string;
  yDataKey: string;
  pointNameDataKey?: string;
  scatters: ScatterSlot[];
  slot: TooltipSlot;
  selectedDataKey: string | null;
  sampleSizes: (number | null)[] | null;
  minSampleSize?: number;
  honestyText: ResolvedScatterHonestyText;
}) {
  const {
    quality,
    data,
    config,
    xDataKey,
    yDataKey,
    pointNameDataKey,
    scatters,
    slot,
    selectedDataKey,
    sampleSizes,
    minSampleSize,
    honestyText,
  } = params;
  return (raw: unknown) => {
    const p = raw as {
      seriesId?: string;
      seriesName?: string;
      value?: unknown[];
      dataIndex?: number;
    };
    const key = p.seriesId ?? p.seriesName ?? "";
    const scatter = scatters.find((item) => item.dataKey === key);
    const values = p.value ?? [];
    const index = finiteNumber(values[3] ?? p.dataIndex);
    const datum = data[index];
    const x = finiteNumber(values[0] ?? datum?.[xDataKey]);
    const y = finiteNumber(values[1] ?? datum?.[yDataKey]);
    const size = scatter?.sizeDataKey
      ? finiteNumber(values[2] ?? datum?.[scatter.sizeDataKey])
      : undefined;
    const item = config[key];
    const colorsCount = item ? getColorsCount(item) : 1;
    const dimmed = selectedDataKey != null && selectedDataKey !== key ? " opacity-30" : "";
    const xLabel = String(config[xDataKey]?.label ?? xDataKey);
    const yLabel = String(config[yDataKey]?.label ?? yDataKey);
    const formatX = (value: number) => slot.xValueFormatter?.(value) ?? value.toLocaleString();
    const formatY = (value: number) => slot.yValueFormatter?.(value) ?? value.toLocaleString();
    const status = quality?.y[index]?.status ?? null;
    const rows = [
      tooltipRow({
        indicatorHtml: tooltipIndicatorHtml(key, colorsCount, item?.icon),
        labelText: xLabel,
        valueText: formatX(x),
        dimmed,
        detailText: formatRange(quality?.x[index], quality, formatX),
      }),
      tooltipRow({
        indicatorHtml: '<div class="h-2.5 w-2.5 shrink-0"></div>',
        labelText: yLabel,
        valueText: formatY(y),
        dimmed,
        detailText: formatRange(quality?.y[index], quality, formatY),
      }),
    ];
    if (size != null && scatter?.sizeDataKey) {
      rows.push(
        tooltipRow({
          indicatorHtml: '<div class="h-2.5 w-2.5 shrink-0"></div>',
          labelText: String(config[scatter.sizeDataKey]?.label ?? scatter.sizeDataKey),
          valueText: slot.sizeValueFormatter?.(size) ?? size.toLocaleString(),
          dimmed,
        }),
      );
    }
    const n = sampleSizes?.[index] ?? null;
    const honestyNotes: HonestyNote[] = [];
    if (n !== null) {
      rows.push(
        tooltipRow({
          indicatorHtml: '<div class="h-2.5 w-2.5 shrink-0"></div>',
          labelText: honestyText.sampleSizeLabel,
          valueText: formatCount(n),
          dimmed,
        }),
      );
      if (isLowSample(n, minSampleSize)) {
        honestyNotes.push({
          label: honestyText.lowSampleLabel(formatCount(minSampleSize as number)),
          description: honestyText.lowSampleDescription,
        });
      }
    }
    const seriesLabel = typeof item?.label === "string" ? item.label : p.seriesName;
    const pointLabel = pointNameDataKey ? String(datum?.[pointNameDataKey] ?? "") : "";
    const statusLabel = quality && status ? quality.statusText.statuses[status].label : "";
    const notes =
      (quality
        ? statusNotesHtml(new Set<DataStatus>(status ? [status] : []), quality.statusText)
        : "") + honestyNotesHtml(honestyNotes);

    return tooltipShell({
      label: [pointLabel, seriesLabel, statusLabel].filter(Boolean).join(" · "),
      body: rows.join("") + notes,
      roundness: slot.roundness,
      variant: slot.variant,
    });
  };
}

function loadingOption(count: number, tokens: ResolvedColors["tokens"]): EChartsOption {
  const data = Array.from({ length: count }, (_, index) => [
    12 + ((index * 23) % 76),
    14 + ((index * 31) % 72),
  ]);
  return {
    animation: false,
    grid: { left: 8, right: 8, top: 8, bottom: 8 },
    xAxis: { type: "value", show: false, min: 0, max: 100 },
    yAxis: { type: "value", show: false, min: 0, max: 100 },
    tooltip: { show: false },
    series: [
      {
        id: "__loading",
        type: "scatter",
        data,
        silent: true,
        symbolSize: (value: unknown) => 8 + ((finiteNumber((value as unknown[])[0]) * 7) % 18),
        itemStyle: {
          color: withAlpha(tokens.foreground, 0.08),
          borderColor: withAlpha(tokens.foreground, 0.2),
          borderWidth: 1,
        },
      },
    ],
  };
}

type LiveState = {
  resolved: ResolvedColors | null;
  repush: () => void;
  resetZoom: () => void;
  pointSeries: number[];
  clickability: Map<string, boolean>;
  click: {
    data: Record<string, unknown>[];
    xDataKey: string;
    yDataKey: string;
    scatters: ScatterSlot[];
    callback?: (point: ScatterPoint<Record<string, unknown>>) => void;
  };
};

export function ScatterChart<TData extends Record<string, unknown>>({
  data,
  config,
  xDataKey,
  yDataKey,
  groupDataKey,
  pointNameDataKey,
  className,
  animation = true,
  defaultSelectedDataKey = null,
  onSelectionChange,
  onPointClick,
  isLoading = false,
  loadingPoints = 14,
  ariaLabel,
  statusKey,
  xLowerKey,
  xUpperKey,
  yLowerKey,
  yUpperKey,
  dataStatusText,
  sampleSizeKey,
  minSampleSize,
  sampleSizeDisplay = "tooltip",
  honestyText,
  chartOptions,
  children,
}: ScatterChartProps<TData>) {
  const rawId = useId();
  const chartId = `chart-${rawId.replace(/:/g, "")}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<EChartsInstance | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [selectedDataKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey);
  const { scatters, xAxis, yAxis, grid: showGrid, quadrants, tooltip, legend } = useMemo(
    () => collectConfig(children),
    [children],
  );
  const seriesKeys = useMemo(() => scatters.map((scatter) => scatter.dataKey), [scatters]);
  const references = useMemo(() => collectReferences(children), [children]);
  const zoomSlot = useMemo(() => collectZoom(children), [children]);
  useZoomWheelGuard(containerRef, zoomSlot);
  const [zoomed, setZoomed] = useState(false);
  const zoomRef = useRef({
    x: { start: 0, end: 100 },
    y: { start: 0, end: 100 },
  });
  const colorKeys = useMemo(
    () => [...seriesKeys, ...referenceColorKeys(references, config)],
    [seriesKeys, references, config],
  );
  const statusText = useMemo(() => resolveDataStatusText(dataStatusText), [dataStatusText]);
  const quality = useMemo(() => {
    if (!statusKey && !xLowerKey && !xUpperKey && !yLowerKey && !yUpperKey) return null;
    const x = readSeriesQuality(data, xDataKey, { lowerKey: xLowerKey, upperKey: xUpperKey });
    const y = readSeriesQuality(data, yDataKey, {
      statusKey,
      lowerKey: yLowerKey,
      upperKey: yUpperKey,
    });
    const issues = [...x.issues, ...y.issues];
    // A point needs both coordinates. One that is marked missing is counted in
    // the key; one that simply lacks a number is reported instead of drawn at zero.
    let missingCount = 0;
    y.points.forEach((point, index) => {
      if (point.status === "missing") missingCount += 1;
      else if (point.value === null || x.points[index].value === null) {
        issues.push(`row ${index}: x or y is not a number. The point is not drawn.`);
      }
    });
    return {
      x: x.points,
      y: y.points,
      statusText,
      issues,
      missingCount,
      summary: summarizeDataQuality([x.points, y.points]),
    };
  }, [data, xDataKey, yDataKey, statusKey, xLowerKey, xUpperKey, yLowerKey, yUpperKey, statusText]);
  const qualityIssues = quality?.issues.join("\n") ?? "";
  useEffect(() => {
    if (qualityIssues) reportDataQualityIssues("ScatterChart", qualityIssues.split("\n"));
  }, [qualityIssues]);

  // The axes make room for the bounds as well as the points. An absent value
  // is left out, never read as zero.
  const xValues = useMemo(
    () =>
      data
        .flatMap((row, index) => {
          const range = quality?.x[index].range;
          const value = readValue(row[xDataKey]);
          return [...(value === null ? [] : [value]), ...(range ? [range.lower, range.upper] : [])];
        })
        .concat(referenceValues(references, "x"))
        .filter(Number.isFinite),
    [data, xDataKey, quality, references],
  );
  const yValues = useMemo(
    () =>
      data
        .flatMap((row, index) => {
          const range = quality?.y[index].range;
          const value = readValue(row[yDataKey]);
          return [...(value === null ? [] : [value]), ...(range ? [range.lower, range.upper] : [])];
        })
        .concat(referenceValues(references, "y"))
        .filter(Number.isFinite),
    [data, yDataKey, quality, references],
  );
  const xRange = useMemo(() => extent(xValues), [xValues]);
  const yRange = useMemo(() => extent(yValues), [yValues]);

  const honestyTextResolved = useMemo(() => resolveScatterHonestyText(honestyText), [honestyText]);
  const sampleSizes = useMemo(
    () => (sampleSizeKey ? readSampleSizes(data, sampleSizeKey) : null),
    [data, sampleSizeKey],
  );

  // Each axis is planned on its own: the bounds the app set (or fitted with
  // "auto"), and whether they stop short of zero. A default axis fits the
  // points and is not reported: a scatter plot compares positions, not lengths.
  const axisPlan = useMemo(() => {
    const text = honestyTextResolved;
    const plan = (slot: AxisSlot, values: number[], which: "x" | "y") => {
      let min = typeof slot.min === "number" ? slot.min : undefined;
      let max = slot.max;
      if (slot.min === "auto") {
        const domain = fitDomain(values);
        if (domain) {
          min = domain.min;
          max = max ?? domain.max;
        }
      }
      const truncatedAt = axisTruncation(min ?? null, max ?? null);
      const formatted =
        truncatedAt === null ? "" : (slot.tickFormatter?.(truncatedAt, 0) ?? truncatedAt.toLocaleString());
      const atTop = truncatedAt !== null && truncatedAt < 0;
      const startsAt = which === "x" ? text.xAxisStartsAt : text.yAxisStartsAt;
      const endsAt = which === "x" ? text.xAxisEndsAt : text.yAxisEndsAt;
      const describe = which === "x" ? text.xAxisDescription : text.yAxisDescription;
      return {
        min,
        max,
        truncatedAt,
        show: truncatedAt !== null && slot.truncationNotice !== "off",
        label: atTop ? endsAt(formatted) : startsAt(formatted),
        description: describe(formatted),
      };
    };
    return { x: plan(xAxis, xValues, "x"), y: plan(yAxis, yValues, "y") };
  }, [honestyTextResolved, xAxis, yAxis, xValues, yValues]);

  const honestyEntries = useMemo((): HonestyKeyEntry[] => {
    const text = honestyTextResolved;
    const entries: HonestyKeyEntry[] = [];
    for (const axis of [axisPlan.x, axisPlan.y]) {
      if (axis.show) entries.push({ kind: "axis", label: axis.label, description: axis.description });
    }
    if (sampleSizes && sampleSizeDisplay === "label") {
      entries.push({ kind: "sample", label: text.sampleSizeLabel, description: text.sampleSizeDescription });
    }
    if (sampleSizes?.some((n) => isLowSample(n, minSampleSize))) {
      entries.push({
        kind: "low-sample",
        label: text.lowSampleLabel(formatCount(minSampleSize as number)),
        description: text.lowSampleDescription,
      });
    }
    return entries;
  }, [honestyTextResolved, axisPlan, sampleSizes, sampleSizeDisplay, minSampleSize]);
  const honestyAria = honestyEntries
    .filter((entry) => entry.kind !== "sample")
    .map((entry) => (entry.kind === "axis" ? ` ${entry.description}` : ` ${entry.label}.`))
    .join("");
  const css = useMemo(() => buildChartCss(chartId, config, "18rem"), [chartId, config]);
  const defaultAriaLabel = `Scatter chart comparing ${String(
    config[yDataKey]?.label ?? yDataKey,
  )} and ${String(config[xDataKey]?.label ?? xDataKey)}${
    quality ? `.${dataQualityAriaSummary(quality.summary, statusText)}` : ""
  }${honestyAria ? `${quality ? "" : "."}${honestyAria}` : ""}`;

  const liveRef = useRef<LiveState>({
    resolved: null,
    repush: () => {},
    resetZoom: () => {},
    pointSeries: [],
    clickability: new Map(),
    click: {
      data,
      xDataKey,
      yDataKey,
      scatters,
      callback: onPointClick as LiveState["click"]["callback"],
    },
  });

  useEffect(() => {
    liveRef.current.clickability = new Map(
      scatters.map((scatter) => [scatter.dataKey, scatter.isClickable]),
    );
    liveRef.current.click = {
      data,
      xDataKey,
      yDataKey,
      scatters,
      callback: onPointClick as LiveState["click"]["callback"],
    };
  }, [data, onPointClick, scatters, xDataKey, yDataKey]);

  const toggleSelection = useCallback(
    (key: string) => {
      setSelectedDataKey((current) => {
        const next = current === key ? null : key;
        onSelectionChange?.(next);
        return next;
      });
    },
    [onSelectionChange],
  );

  // The rendered series skip missing measurements. Tooltip indices must follow those same rows.
  const groups = useMemo(() => {
    const rows = data.map((datum, index) => ({ datum, index })).filter(({ index }) =>
      !quality || (quality.x[index].value !== null && quality.y[index].value !== null),
    );
    return scatters.map((scatter) =>
      groupDataKey ? rows.filter(({ datum }) => String(datum[groupDataKey]) === scatter.dataKey) : rows,
    );
  }, [data, groupDataKey, quality, scatters]);
  const pointCount = groups.reduce((count, group) => count + group.length, 0);
  const showPoint = useCallback((chart: EChartsInstance, index: number) => {
    for (const [group, rows] of groups.entries()) {
      if (index < rows.length) {
        chart.dispatchAction({ type: "showTip", seriesIndex: liveRef.current.pointSeries[group], dataIndex: index });
        return;
      }
      index -= rows.length;
    }
  }, [groups]);

  const buildOption = useCallback((): EChartsOption => {
    const resolved = liveRef.current.resolved;
    if (!resolved) return {};
    if (isLoading) return loadingOption(loadingPoints, resolved.tokens);

    const legendTop = legend.present && legend.verticalAlign === "top";
    const legendBottom = legend.present && legend.verticalAlign === "bottom";
    const splitColor = withAlpha(resolved.tokens.border, 0.8);
    const xBounds = { min: axisPlan.x.min ?? xRange.min, max: axisPlan.x.max ?? xRange.max };
    const yBounds = { min: axisPlan.y.min ?? yRange.min, max: axisPlan.y.max ?? yRange.max };
    const chartGrid: GridComponentOption = {
      left: 8,
      right: 8,
      top: legendTop ? 42 : 16,
      bottom: legendBottom ? 42 : 12,
      // The bounds hold the axis titles as well as the labels.
      outerBoundsMode: "same",
      outerBoundsContain: "all",
    };
    const buildAxis = (slot: AxisSlot, bounds: { min: number; max: number }): XAxisOption => ({
      type: "value",
      scale: true,
      min: bounds.min,
      max: bounds.max,
      name: slot.label,
      nameLocation: "middle",
      nameGap: 34,
      nameTextStyle: { color: resolved.tokens.mutedForeground, fontSize: 11 },
      axisLine: { show: false },
      axisTick: {
        show: slot.present && !slot.hideDots,
        length: 2,
        lineStyle: { color: splitColor, width: 2, cap: "round" },
      },
      axisLabel: {
        show: slot.present,
        hideOverlap: true,
        color: resolved.tokens.mutedForeground,
        fontSize: 11,
        margin: 8,
        formatter: slot.tickFormatter,
      },
      splitLine: {
        show: showGrid,
        lineStyle: { color: splitColor, type: [3, 3], width: 1 },
      },
    });

    // The axes already make room for the marks, so the carrier holds no points.
    const reference = buildReferenceSeries({
      refs: references,
      resolved,
      valueAxes: { x: false, y: false },
    });
    // Zoom acts on both value axes; points outside the window are clipped,
    // not filtered, so a point never vanishes because one coordinate left.
    const dataZoom = zoomSlot.present
      ? [
          buildInsideZoom({
            zoom: zoomSlot,
            range: zoomRef.current.x,
            axis: { xAxisIndex: [0] },
            filterMode: "none",
          }),
          buildInsideZoom({
            zoom: zoomSlot,
            range: zoomRef.current.y,
            axis: { yAxisIndex: [0] },
            filterMode: "none",
          }),
        ]
      : undefined;

    return {
      animation: animation && !shouldReduceMotion,
      animationDuration: 520,
      dataZoom,
      animationDelay: (index: number) => Math.min(index * 12, 260),
      grid: chartGrid,
      xAxis: buildAxis(xAxis, xBounds),
      yAxis: buildAxis(yAxis, yBounds) as YAxisOption,
      tooltip: {
        show: tooltip.present,
        trigger: "item",
        confine: true,
        backgroundColor: "transparent",
        borderWidth: 0,
        padding: 0,
        extraCssText: "box-shadow:none;",
        transitionDuration: 0,
        position: resolveTooltipPosition(tooltip.position),
        formatter: createTooltipFormatter({
          quality,
          data,
          config,
          xDataKey,
          yDataKey,
          pointNameDataKey,
          scatters,
          slot: tooltip,
          selectedDataKey,
          sampleSizes,
          minSampleSize,
          honestyText: honestyTextResolved,
        }),
      },
      series: [
        ...scatters.flatMap((scatter, seriesIndex) => {
        const filtered = groups[seriesIndex];
        const sizeValues = scatter.sizeDataKey
          ? filtered.map(({ datum }) => finiteNumber(datum[scatter.sizeDataKey as string]))
          : [];
        const colors = resolved.series[scatter.dataKey] ?? [GRAY];
        const base = colors[colors.length - 1] ?? GRAY;
        const selected = selectedDataKey == null || selectedDataKey === scatter.dataKey;
        const statusStyles = quality ? statusPointStyles(base) : null;
        const seriesData = filtered.map(({ datum, index }) => {
          const value = [
            finiteNumber(datum[xDataKey]),
            finiteNumber(datum[yDataKey]),
            scatter.sizeDataKey ? finiteNumber(datum[scatter.sizeDataKey]) : scatter.symbolSize,
            index,
          ];
          const status = quality?.y[index].status;
          const statusStyle = status ? statusStyles?.[status] : undefined;
          return statusStyle ? { value, itemStyle: statusStyle } : value;
        });

        const opacity = selected ? 1 : SELECTION_DIM;
        const whiskers: CustomSeriesOption[] = [];
        if (sampleSizes) {
          const samplePoints = filtered.flatMap(({ datum, index }): SamplePoint[] => {
            const n = sampleSizes[index];
            if (n === null) return [];
            const size =
              scatter.variant === "bubble"
                ? scaleBubble(
                    finiteNumber(datum[scatter.sizeDataKey as string]),
                    sizeValues,
                    scatter.minSize,
                    scatter.maxSize,
                  )
                : scatter.symbolSize;
            return [
              {
                x: finiteNumber(datum[xDataKey]),
                y: finiteNumber(datum[yDataKey]),
                n,
                low: isLowSample(n, minSampleSize),
                size,
              },
            ];
          });
          const sampleMarks = scatterSampleSeries({
            dataKey: scatter.dataKey,
            points: samplePoints,
            showLabels: sampleSizeDisplay === "label",
            format: (count) => honestyTextResolved.sampleSize(formatCount(count)),
            labelColor: resolved.tokens.mutedForeground,
            ringColor: base,
            opacity,
            z: 3,
          });
          if (sampleMarks) whiskers.push(sampleMarks);
        }
        if (quality) {
          const yRanges = filtered.flatMap(({ datum, index }) => {
            const range = quality.y[index].range;
            return range ? [{ index: finiteNumber(datum[xDataKey]), ...range }] : [];
          });
          const xRanges = filtered.flatMap(({ datum, index }) => {
            const range = quality.x[index].range;
            return range ? [{ index: finiteNumber(datum[yDataKey]), ...range }] : [];
          });
          if (yRanges.length) {
            whiskers.push(
              rangeWhiskerSeries({
                dataKey: `${scatter.dataKey}-y`,
                ranges: yRanges,
                color: base,
                opacity,
                z: 1,
              }),
            );
          }
          if (xRanges.length) {
            whiskers.push(
              rangeWhiskerSeries({
                dataKey: `${scatter.dataKey}-x`,
                ranges: xRanges,
                color: base,
                opacity,
                z: 1,
                isHorizontal: true,
              }),
            );
          }
        }

        const points: ScatterSeriesOption = {
          id: scatter.dataKey,
          name:
            typeof config[scatter.dataKey]?.label === "string"
              ? (config[scatter.dataKey]?.label as string)
              : scatter.dataKey,
          type: "scatter" as const,
          data: seriesData,
          symbol: scatter.symbol,
          symbolSize: (value: unknown) =>
            scatter.variant === "bubble"
              ? scaleBubble(
                  finiteNumber((value as unknown[])[2]),
                  sizeValues,
                  scatter.minSize,
                  scatter.maxSize,
                )
              : scatter.symbolSize,
          silent: !tooltip.present && !scatter.isClickable,
          cursor: scatter.isClickable ? "pointer" : "default",
          large: scatter.large,
          largeThreshold: scatter.largeThreshold,
          itemStyle: {
            color: scatterPaint(colors, scatter.fillOpacity, scatter.variant === "bubble"),
            borderColor: base,
            borderWidth: scatter.variant === "bubble" ? 1.25 : 1,
            opacity,
          },
          emphasis: {
            disabled: !scatter.isClickable,
            scale: 1.18,
            itemStyle: {
              borderColor: resolved.tokens.foreground,
              borderWidth: 2,
              shadowBlur: 8,
              shadowColor: withAlpha(resolved.tokens.foreground, 0.18),
            },
          },
          markArea:
            seriesIndex === 0
              ? buildMarkArea({
                  slot: quadrants,
                  xRange: xBounds,
                  yRange: yBounds,
                  base,
                  tokens: resolved.tokens,
                })
              : undefined,
        };
        return [points, ...whiskers];
        }),
        ...(reference ? [reference] : []),
        ...(["x", "y"] as const).flatMap((axis) =>
          axisPlan[axis].show
            ? [
                axisBreakMark({
                  axis,
                  stroke: resolved.tokens.mutedForeground,
                  background: resolved.tokens.background,
                  z: 6,
                }),
              ]
            : [],
        ),
      ],
    };
  }, [
    references,
    zoomSlot,
    animation,
    config,
    data,
    groups,
    isLoading,
    legend,
    loadingPoints,
    pointNameDataKey,
    quadrants,
    scatters,
    selectedDataKey,
    shouldReduceMotion,
    showGrid,
    tooltip,
    xAxis,
    xDataKey,
    xRange,
    yAxis,
    yDataKey,
    yRange,
    quality,
    axisPlan,
    sampleSizes,
    minSampleSize,
    sampleSizeDisplay,
    honestyTextResolved,
  ]);

  useEffect(() => {
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;
    const chart = echarts.init(mount);
    chartRef.current = chart;
    let resizeFrame = 0;
    const resizeObserver = new ResizeObserver(() => {
      if (mount.clientWidth === chart.getWidth() && mount.clientHeight === chart.getHeight()) return;
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        chart.resize({ animation: { duration: 0 } });
      });
    });
    resizeObserver.observe(mount);
    const themeObserver = observeChartTheme(mount, () => liveRef.current.repush());
    chart.on("click", (params) => {
      const p = params as { seriesId?: string; value?: unknown[]; dataIndex?: number };
      const key = String(p.seriesId ?? "");
      const current = liveRef.current;
      if (current.clickability.get(key)) toggleSelection(key);
      if (!current.click.callback) return;
      const index = finiteNumber(p.value?.[3] ?? p.dataIndex);
      const datum = current.click.data[index];
      const scatter = current.click.scatters.find((item) => item.dataKey === key);
      if (!datum || !scatter) return;
      current.click.callback({
        x: finiteNumber(datum[current.click.xDataKey]),
        y: finiteNumber(datum[current.click.yDataKey]),
        size: scatter.sizeDataKey ? finiteNumber(datum[scatter.sizeDataKey]) : undefined,
        seriesKey: key,
        datum,
        index,
      });
    });
    chart.on("datazoom", () => {
      const option = chart.getOption() as { dataZoom?: { start?: number; end?: number }[] };
      const [x, y] = option.dataZoom ?? [];
      const state = zoomRef.current;
      state.x = { start: x?.start ?? 0, end: x?.end ?? 100 };
      state.y = { start: y?.start ?? 0, end: y?.end ?? 100 };
      setZoomed(isZoomed(state.x) || isZoomed(state.y));
      // A zoomed window rarely ends on a round number, so its edge labels
      // (0.26, -1.64) are hidden while zoomed and the inner ticks carry it.
      const xEdges = !isZoomed(state.x);
      const yEdges = !isZoomed(state.y);
      chart.setOption(
        {
          xAxis: { axisLabel: { showMinLabel: xEdges, showMaxLabel: xEdges } },
          yAxis: { axisLabel: { showMinLabel: yEdges, showMaxLabel: yEdges } },
        },
        { lazyUpdate: true, silent: true },
      );
    });
    const resetZoom = () => {
      if (!isZoomed(zoomRef.current.x) && !isZoomed(zoomRef.current.y)) return;
      chart.dispatchAction({
        type: "dataZoom",
        batch: [
          { dataZoomIndex: 0, start: 0, end: 100 },
          { dataZoomIndex: 1, start: 0, end: 100 },
        ],
      });
    };
    liveRef.current.resetZoom = resetZoom;
    chart.getZr().on("dblclick", resetZoom);
    return () => {
      chart.getZr().off("dblclick", resetZoom);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      chart.dispose();
      chartRef.current = null;
    };
  }, [toggleSelection]);

  useEffect(() => {
    const chart = chartRef.current;
    const container = containerRef.current;
    if (!chart || !container) return;
    liveRef.current.resolved = resolveColors(container, config, colorKeys);
    const push = () => {
      const option = buildOption();
      // Ranges and sample marks occupy extra series slots between point groups.
      liveRef.current.pointSeries = Array.isArray(option.series)
        ? option.series.flatMap((series, index) => series.type === "scatter" ? [index] : [])
        : [];
      chart.setOption(withChartFont(chartOptions ? { ...option, ...chartOptions } : option, container) as EChartsOption, {
        notMerge: true,
      });
    };
    push();
    liveRef.current.repush = () => {
      liveRef.current.resolved = resolveColors(container, config, colorKeys);
      push();
    };
  }, [buildOption, chartOptions, config, colorKeys]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart || isLoading || !tooltip.present || tooltip.defaultIndex == null || !pointCount)
      return;
    const timer = setTimeout(() => {
      showPoint(chart, Math.min(Math.max(tooltip.defaultIndex ?? 0, 0), pointCount - 1));
    }, 300);
    return () => clearTimeout(timer);
  }, [pointCount, showPoint, isLoading, tooltip.defaultIndex, tooltip.present]);

  const legendStyle: CSSProperties = {
    position: "absolute",
    left: 16,
    right: 16,
    pointerEvents: "auto",
    ...(legend.verticalAlign === "top"
      ? { top: 12 }
      : legend.verticalAlign === "bottom"
        ? { bottom: 12 }
        : { top: "50%", transform: "translateY(-50%)" }),
  };

  // The status key takes the edge the series legend is not on, so the two never overlap.
  const statusKeyOnTop = legend.present && legend.verticalAlign === "bottom";
  const statusKeyNode = (quality || honestyEntries.length > 0) && !isLoading && (
    <DataStatusKey
      summary={quality?.summary ?? NO_STATUS}
      mark="point"
      text={statusText}
      missingNote={quality?.missingCount ? statusText.notShownLabel(quality.missingCount) : undefined}
      extra={honestyEntries.length ? <HonestyKeyItems entries={honestyEntries} /> : undefined}
    />
  );

  return (
    <div
      ref={containerRef}
      data-hui-chart="scatter-chart" data-chart={chartId}
      className={`relative flex flex-col text-xs ${className ?? ""}`}
      aria-busy={isLoading}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <ChartIcons config={config} />
      {statusKeyOnTop && statusKeyNode}
      <div className="relative min-h-0 w-full flex-1">
        <ChartCanvas
          mountRef={mountRef}
          chartRef={chartRef}
          label={ariaLabel ?? defaultAriaLabel}
          count={tooltip.present && !isLoading ? pointCount : 0}
          showPoint={showPoint}
        />
      </div>
      {!statusKeyOnTop && statusKeyNode}

      {zoomSlot.present && zoomSlot.showReset && zoomed && !isLoading && (
        <button
          type="button"
          className={ZOOM_RESET_CLASS}
          style={{ left: 16, ...(legend.present && legend.verticalAlign === "top" && legend.align !== "right" ? { bottom: 12 } : { top: 12 }) }}
          onClick={() => liveRef.current.resetZoom()}
        >
          Reset zoom
        </button>
      )}

      {legend.present && !isLoading && (
        <LegendOverlay
          seriesKeys={seriesKeys}
          config={config}
          variant={legend.variant}
          align={legend.align}
          verticalAlign={legend.verticalAlign}
          selectedKey={selectedDataKey}
          hoveredKey={null}
          isClickable={legend.isClickable}
          onToggle={toggleSelection}
          style={legendStyle}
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
    </div>
  );
}

ScatterChart.Scatter = Scatter;
ScatterChart.XAxis = XAxis;
ScatterChart.YAxis = YAxis;
ScatterChart.Grid = Grid;
ScatterChart.Quadrants = Quadrants;
ScatterChart.Tooltip = Tooltip;
ScatterChart.Legend = Legend;
ScatterChart.Zoom = Zoom;
ScatterChart.ReferenceLine = ReferenceLine;
ScatterChart.ReferenceArea = ReferenceArea;
ScatterChart.ReferenceDot = ReferenceDot;
