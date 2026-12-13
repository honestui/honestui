"use client";

import {
  ChartIcons,
  tooltipBaseOption,
  tooltipIndicatorHtml,
  tooltipRow,
  ChartCanvas,
  tooltipShell,
  type TooltipPosition,
  type TooltipRoundness,
  type TooltipVariant,
} from "@/registry/default/ui/charts/tooltip";
import {
  Brush,
  buildBrushDataZoom,
  syncBrushOverlay,
  type BrushGeometry,
  type BrushOverlayElements,
  type BrushProps,
  type BrushRange,
} from "@/registry/default/ui/charts/brush";
import {
  DataZoomComponent,
  GridComponent,
  TooltipComponent,
  type DataZoomComponentOption,
  type GridComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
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
  buildChartCss,
  observeChartTheme,
  flattenColor,
  getColorsCount,
  resolveColors,
  seededRandom,
  withAlpha,
  type ChartConfig,
  type ResolvedColors,
  withChartFont,
} from "@/registry/default/ui/charts/chart";
import {
  collectDataQuality,
  dataQualityAriaSummary,
  dataQualityKeys,
  DataStatusKey,
  missingMarkerSeries,
  rangeWhiskerSeries,
  reportDataQualityIssues,
  shareTotals,
  resolveDataStatusText,
  statusDetailText,
  statusFillStyles,
  statusNotesHtml,
  summarizeDataQuality,
  type DataQualityKeys,
  type DataStatus,
  type DataStatusText,
  type PointQuality,
  type RenderItemApi,
  type ResolvedDataStatusText,
} from "@/registry/default/ui/charts/data-quality";
import {
  applyPartialPeriod,
  axisBreakSeries,
  axisTruncation,
  collectHonesty,
  fillMissingRows,
  formatCount,
  gapSpans,
  niceStep,
  HONESTY_PREFIX,
  HonestyKeyItems,
  honestyNotesHtml,
  isLowSample,
  labelStride,
  PartialPeriod,
  readSampleSizes,
  readValue,
  resolveHonestyText,
  resolvePartialPeriod,
  sampleSizeSeriesId,
  type ChartHonestyText,
  type GapSpan,
  type GapsOption,
  type HonestyKeyEntry,
  type HonestyNote,
  type ResolvedChartHonestyText,
  type SampleSizeDisplay,
} from "@/registry/default/ui/charts/honesty";
import { LegendOverlay, type LegendVariant } from "@/registry/default/ui/charts/legend";
import {
  buildReferenceSeries,
  collectReferences,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  referenceColorKeys,
} from "@/registry/default/ui/charts/reference";
import {
  compareLabel,
  compareSeriesId,
  compareValues,
  comparisonDetailHtml,
  readCompareValue,
} from "@/registry/default/ui/charts/comparison";
import { joinChartSync } from "@/registry/default/ui/charts/sync";
import {
  buildInsideZoom,
  collectZoom,
  isZoomed,
  Zoom,
  useZoomWheelGuard,
  ZOOM_RESET_CLASS,
} from "@/registry/default/ui/charts/zoom";
import type { ComposeOption, ImagePatternObject } from "echarts/core";
import {
  BarChart as BarChartModule,
  CustomChart,
  type BarSeriesOption,
  type CustomSeriesOption,
  type LineSeriesOption,
} from "echarts/charts";
import { sampleGradient } from "@/registry/default/ui/charts/dot";
import { motion, useReducedMotion } from "motion/react";
import { CanvasRenderer } from "echarts/renderers";
import * as echarts from "echarts/core";

export type { ChartConfig, LegendVariant, TooltipPosition, TooltipRoundness, TooltipVariant };

echarts.use([BarChartModule, CustomChart, GridComponent, TooltipComponent, DataZoomComponent, CanvasRenderer]);

type EChartsInstance = ReturnType<typeof echarts.init>;

type EChartsOption = ComposeOption<
  | BarSeriesOption
  | CustomSeriesOption
  | LineSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | DataZoomComponentOption
>;

type ArrayItem<T> = T extends readonly (infer U)[] ? U : T;
type XAxisOption = ArrayItem<NonNullable<EChartsOption["xAxis"]>>;
type YAxisOption = ArrayItem<NonNullable<EChartsOption["yAxis"]>>;

const DEFAULT_BAR_RADIUS = 4;
const STROKE_WIDTH = 1; 
const LOADING_ANIMATION_DURATION = 2000; 
const BAR_GROW_DURATION = 500; 
const BAR_STAGGER = 50; 
const LOADING_DEFAULT_BARS = 12;

const SELECTION_DIM = 0.3; 
const HOVER_BLUR = 0.3; 

const GLOW_BLUR = 18; 
const GLOW_OPACITY = 0.65; 

const EXPAND_COLLAPSED = 0.12; 
const EXPAND_TAU = 70; 

const BLOCK_SIZE = 8; 
const BLOCK_GAP = 4; 
const BLOCK_TRACK_OPACITY = 0.22; 

const STACK_SEGMENT_GAP = 4; 
const MAX_HIGHLIGHT_DIM = 0.16; 

const STRIPPED_CAP_HEIGHT = 4; 
const STRIPPED_BODY_ALPHA = 0.2; 
const STRIPPED_CAP_MAX_FRACTION = 0.85; 
const STRIPPED_FALLBACK_FRACTION = 0.12; 

const GRID_LINE_OPACITY = 1; 

const LOADING_SHIMMER_MAX_OPACITY = 0.22; 
const LOADING_SHIMMER_BAND = 0.2; 
const LOADING_SHIMMER_FEATHER = 0.2; 
const BRUSH_FILL_OPACITY = 0.5; 
const BRUSH_FILLER_OPACITY = 0; 

export type BarVariant =
  | "default"
  | "hatched"
  | "duotone"
  | "duotone-reverse"
  | "gradient"
  | "stripped"
  | "blocks"
  | "expandable";
export type StackType = "default" | "stacked" | "percent";
export type BarLayout = "vertical" | "horizontal";
export type BarAnimationType =
  | "none"
  | "left-to-right"
  | "right-to-left"
  | "center-out"
  | "edges-in";

export interface BarChartProps<TData extends Record<string, unknown>> {
  data: TData[]; 
  config: ChartConfig; 
  xDataKey?: keyof TData & string; 
  className?: string; 
  stackType?: StackType; 
  layout?: BarLayout; 
  barRadius?: number; 
  animation?: boolean; 
  animationType?: BarAnimationType; 
  barGap?: number; 
  barCategoryGap?: number; 
  defaultSelectedDataKey?: string | null; 
  onSelectionChange?: (key: string | null) => void; 

  enableMaxValueHighlight?: boolean;
  isLoading?: boolean; 
  loadingBars?: number; 
  ariaLabel?: string;
  dataStatusText?: DataStatusText; 
  /** Rewords the partial-period, gap, axis, and sample-size text. */
  honestyText?: ChartHonestyText;
  /**
   * Shade categories where no series has a value, and mark an absent bar as
   * missing instead of leaving a slot that reads as zero. With an `interval`,
   * rows absent from a time series are found and shown as gaps too.
   */
  gaps?: GapsOption;
  /** Charts with the same id show their crosshair and tooltip together. */
  syncId?: string;
  chartOptions?: Record<string, unknown>; 
  children?: ReactNode; 
}

export interface BarProps {
  dataKey: string; 
  variant?: BarVariant; 
  radius?: number; 
  animationType?: BarAnimationType; 
  isClickable?: boolean; 
  enableHoverHighlight?: boolean; 
  glowing?: boolean; 
  bufferBar?: boolean; 
  statusKey?: string; 
  lowerKey?: string; 
  upperKey?: string; 
  /**
   * A data key holding the same measure for an earlier period, marked on each
   * bar as a tick. On stacked and percent charts only the tooltip compares.
   */
  compareDataKey?: string;
  /** The row field with the number of observations behind each value. */
  sampleSizeKey?: string;
  /** Bars with fewer observations get a dashed outline and are named in the key. */
  minSampleSize?: number;
  /** `label` writes n at the end of each bar; `tooltip` keeps it in the tooltip. Defaults to `label`. */
  sampleSizeDisplay?: SampleSizeDisplay;
}

const Bar: FC<BarProps> = () => null;

export interface XAxisProps {
  dataKey?: string; 

  tickFormatter?: (value: string, index: number) => string; 
  label?: string; 
  hideDots?: boolean; 
  /**
   * The value axis start. Bars are lengths, so the axis starts at zero; a
   * number above zero is kept but flagged. `"auto"` is ignored on bars.
   * Applies to whichever axis carries the values.
   */
  min?: number | "auto";
  /** The value axis end. Defaults to a rounded value above the data. */
  max?: number;
  /** When the value axis does not reach zero, mark the break and say where it starts. Defaults to `auto`. */
  truncationNotice?: "auto" | "off";
}

const XAxis: FC<XAxisProps> = () => null;

export interface YAxisProps {
  dataKey?: string; 
  tickFormatter?: (value: string, index: number) => string; 
  label?: string; 
  hideDots?: boolean; 
  /**
   * The value axis start. Bars are lengths, so the axis starts at zero; a
   * number above zero is kept but flagged. `"auto"` is ignored on bars.
   * Applies to whichever axis carries the values.
   */
  min?: number | "auto";
  /** The value axis end. Defaults to a rounded value above the data. */
  max?: number;
  /** When the value axis does not reach zero, mark the break and say where it starts. Defaults to `auto`. */
  truncationNotice?: "auto" | "off";
}

const YAxis: FC<YAxisProps> = () => null;

const Grid: FC = () => null;

export interface TooltipProps {
  variant?: TooltipVariant; 
  roundness?: TooltipRoundness; 
  defaultIndex?: number; 
  position?: TooltipPosition; 
}

const Tooltip: FC<TooltipProps> = () => null;

export interface LegendProps {
  variant?: LegendVariant; 
  align?: "left" | "center" | "right"; 
  verticalAlign?: "top" | "middle" | "bottom"; 
  isClickable?: boolean; 
}

const Legend: FC<LegendProps> = () => null;

type BarSeriesConfig = {
  dataKey: string;
  variant: BarVariant;
  radius?: number;
  animationType?: BarAnimationType;
  isClickable: boolean;
  enableHoverHighlight: boolean;
  glowing: boolean;
  bufferBar: boolean;
  quality: DataQualityKeys | null;
  compareDataKey?: string;
  sampleSizeKey?: string;
  minSampleSize?: number;
  sampleSizeDisplay: SampleSizeDisplay;
};

type AxisSlot = {
  present: boolean;
  dataKey?: string;
  tickFormatter?: (value: string, index: number) => string;
  label?: string;
  hideDots: boolean;
  min?: number | "auto";
  max?: number;
  truncationNotice: "auto" | "off";
};
type TooltipSlot = {
  present: boolean;
  variant: TooltipVariant;
  roundness: TooltipRoundness;
  defaultIndex?: number;
  position: TooltipPosition;
};
type LegendSlot = {
  present: boolean;
  variant: LegendVariant;
  align: "left" | "center" | "right";
  verticalAlign: "top" | "middle" | "bottom";
  isClickable: boolean;
};
type BrushSlot = {
  present: boolean; 
  height?: number;
  formatLabel?: (value: string, index: number) => string;
  onChange?: (range: { startIndex: number; endIndex: number }) => void;
};

type CollectedConfig = {
  bars: BarSeriesConfig[];
  xAxis: AxisSlot;
  yAxis: AxisSlot;
  showGrid: boolean;
  tooltip: TooltipSlot;
  legend: LegendSlot;
  brush: BrushSlot;
};

function collectConfig(children: ReactNode): CollectedConfig {
  const bars: BarSeriesConfig[] = [];
  let xAxis: AxisSlot = { present: false, hideDots: false, truncationNotice: "auto" };
  let yAxis: AxisSlot = { present: false, hideDots: false, truncationNotice: "auto" };
  let showGrid = false;
  let tooltip: TooltipSlot = {
    present: false,
    variant: "default",
    roundness: "lg",
    position: "variable",
  };
  let legend: LegendSlot = {
    present: false,
    variant: "rounded-square",
    align: "right",
    verticalAlign: "top",
    isClickable: false,
  };
  let brush: BrushSlot = { present: false };

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const type = child.type;

    if (type === Bar) {
      const props = child.props as BarProps;
      bars.push({
        dataKey: props.dataKey,
        variant: props.variant ?? "default",
        radius: props.radius,
        animationType: props.animationType,
        isClickable: props.isClickable ?? false,
        enableHoverHighlight: props.enableHoverHighlight ?? false,
        glowing: props.glowing ?? false,
        bufferBar: props.bufferBar ?? false,
        quality: dataQualityKeys(props),
        compareDataKey: props.compareDataKey,
        sampleSizeKey: props.sampleSizeKey,
        minSampleSize: props.minSampleSize,
        sampleSizeDisplay: props.sampleSizeDisplay ?? "label",
      });
    } else if (type === XAxis) {
      const props = child.props as XAxisProps;
      xAxis = {
        present: true,
        dataKey: props.dataKey,
        tickFormatter: props.tickFormatter,
        label: props.label,
        hideDots: props.hideDots ?? false,
        min: props.min,
        max: props.max,
        truncationNotice: props.truncationNotice ?? "auto",
      };
    } else if (type === YAxis) {
      const props = child.props as YAxisProps;
      yAxis = {
        present: true,
        dataKey: props.dataKey,
        tickFormatter: props.tickFormatter,
        label: props.label,
        hideDots: props.hideDots ?? false,
        min: props.min,
        max: props.max,
        truncationNotice: props.truncationNotice ?? "auto",
      };
    } else if (type === Grid) {
      showGrid = true;
    } else if (type === Tooltip) {
      const props = child.props as TooltipProps;
      tooltip = {
        present: true,
        variant: props.variant ?? "default",
        roundness: props.roundness ?? "lg",
        defaultIndex: props.defaultIndex,
        position: props.position ?? "variable",
      };
    } else if (type === Legend) {
      const props = child.props as LegendProps;
      legend = {
        present: true,
        variant: props.variant ?? "rounded-square",
        align: props.align ?? "right",
        verticalAlign: props.verticalAlign ?? "top",
        isClickable: props.isClickable ?? false,
      };
    } else if (type === Brush) {
      const props = child.props as BrushProps;
      brush = {
        present: true,
        height: props.height,
        formatLabel: props.formatLabel,
        onChange: props.onChange,
      };
    }
  });

  return { bars, xAxis, yAxis, showGrid, tooltip, legend, brush };
}

const GRAY = "rgba(120, 120, 120, 1)";

function solidVerticalPaint(
  slots: string[],
  alpha: number,
): string | echarts.graphic.LinearGradient {
  if (slots.length <= 1) {
    const base = slots[0] ?? GRAY;
    return alpha === 1 ? base : withAlpha(base, alpha);
  }
  const stops = slots.map((color, i) => ({
    offset: i / (slots.length - 1),
    color: withAlpha(color, alpha),
  }));
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, stops);
}

function verticalFadePaint(slots: string[]): echarts.graphic.LinearGradient {
  const offsets = [0, 0.2, 0.45, 0.7, 0.9, 1];
  const alphaAt = (t: number) => (t <= 0.2 ? 1 : t >= 0.9 ? 0 : 1 - (t - 0.2) / 0.7);
  const stops = offsets.map((t) => ({
    offset: t,
    color: withAlpha(sampleGradient(slots, t), alphaAt(t)),
  }));
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, stops);
}

function duotoneSplitPaint(
  base: string,
  leftAlpha: number,
  rightAlpha: number,
  isHorizontal: boolean,
): echarts.graphic.LinearGradient {
  const stops = [
    { offset: 0, color: withAlpha(base, leftAlpha) },
    { offset: 0.5, color: withAlpha(base, leftAlpha) },
    { offset: 0.5, color: withAlpha(base, rightAlpha) },
    { offset: 1, color: withAlpha(base, rightAlpha) },
  ];

  return isHorizontal
    ? new echarts.graphic.LinearGradient(0, 0, 0, 1, stops)
    : new echarts.graphic.LinearGradient(1, 0, 0, 0, stops);
}

function strippedDatumPaint(
  slots: string[],
  isHorizontal: boolean,
  capFraction: number,
): echarts.graphic.LinearGradient {
  const f = Math.min(Math.max(capFraction, 0), 1);
  const cap = withAlpha(sampleGradient(slots, 0), 1);
  const bodyTop = withAlpha(sampleGradient(slots, f), STRIPPED_BODY_ALPHA);
  const bodyEnd = withAlpha(sampleGradient(slots, 1), STRIPPED_BODY_ALPHA);
  const stops = [
    { offset: 0, color: cap },
    { offset: f, color: cap },
    { offset: f, color: bodyTop },
    { offset: 1, color: bodyEnd },
  ];

  return isHorizontal
    ? new echarts.graphic.LinearGradient(1, 0, 0, 0, stops)
    : new echarts.graphic.LinearGradient(0, 0, 0, 1, stops);
}

function strippedCapFraction(value: number, valuePxPerUnit: number | null): number {
  if (valuePxPerUnit == null) return STRIPPED_FALLBACK_FRACTION;
  const barPx = Math.abs(value) * valuePxPerUnit;
  if (!(barPx > 0)) return STRIPPED_FALLBACK_FRACTION;
  return Math.min(STRIPPED_CAP_HEIGHT / barPx, STRIPPED_CAP_MAX_FRACTION);
}

function measureValuePxPerUnit(chart: EChartsInstance, isHorizontal: boolean): number | null {
  const finder = isHorizontal ? { xAxisIndex: 0 } : { yAxisIndex: 0 };

  try {
    const p0 = chart.convertToPixel(finder, 0);
    const p1 = chart.convertToPixel(finder, 1);
    if (typeof p0 !== "number" || typeof p1 !== "number") return null;
    const delta = Math.abs(p1 - p0);
    return Number.isFinite(delta) && delta > 0 ? delta : null;
  } catch {
    return null;
  }
}

function measureBarWidthPx(
  chart: EChartsInstance,
  isHorizontal: boolean,
  barCategoryGap: number | undefined,
): number | null {
  const finder = isHorizontal ? { yAxisIndex: 0 } : { xAxisIndex: 0 };
  try {
    const p0 = chart.convertToPixel(finder, 0);
    const p1 = chart.convertToPixel(finder, 1);
    if (typeof p0 !== "number" || typeof p1 !== "number") return null;
    const pitch = Math.abs(p1 - p0);
    if (!Number.isFinite(pitch) || pitch <= 0) return null;
    const width = barCategoryGap != null ? pitch - barCategoryGap : pitch * 0.8;
    return width > 1 ? width : null;
  } catch {
    return null;
  }
}

function patternFill(
  kind: "hatched" | "buffer" | "blocks",
  color: string,
  blockSize = BLOCK_SIZE,
): ImagePatternObject | null {
  if (typeof document === "undefined") return null;
  const dpr = Math.max(window.devicePixelRatio || 1, 1);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const size = (width: number, height: number) => {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  };
  const pattern = (rotation = 0): ImagePatternObject => ({
    image: canvas,
    repeat: "repeat",
    rotation,
    scaleX: 1 / dpr,
    scaleY: 1 / dpr,
  });

  if (kind === "blocks") {

    size(1, blockSize + BLOCK_GAP);
    ctx.fillStyle = withAlpha(color, 1);
    ctx.fillRect(0, 0, 1, blockSize);
    return pattern();
  }

  if (kind === "hatched") {

    size(5, 5);
    ctx.fillStyle = withAlpha(color, 0.3);
    ctx.fillRect(0, 0, 5, 5);
    ctx.fillStyle = withAlpha(color, 1);
    ctx.fillRect(0, 0, 1.5, 5);
    return pattern(-Math.PI / 4);
  }

  size(5, 5);
  ctx.fillStyle = withAlpha(color, 1);
  ctx.fillRect(0, 0, 1, 5);
  return pattern(-Math.PI / 4);
}

function expandableDatumPaint(slots: string[], fraction: number): echarts.graphic.LinearGradient {
  const base = slots[0] ?? GRAY;
  const half = Math.max(0, Math.min(1, fraction)) / 2;
  const left = 0.5 - half;
  const right = 0.5 + half;
  const clear = withAlpha(base, 0);
  return new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: clear },
    { offset: left, color: clear },
    { offset: left, color: base },
    { offset: right, color: base },
    { offset: right, color: clear },
    { offset: 1, color: clear },
  ]);
}

function barFillPaint(
  variant: BarVariant,
  slots: string[],
  isHorizontal: boolean,
  blockSize = BLOCK_SIZE,
): string | echarts.graphic.LinearGradient | ImagePatternObject {
  const base = slots[0] ?? GRAY;
  switch (variant) {
    case "gradient":
      return verticalFadePaint(slots);
    case "duotone":
      return duotoneSplitPaint(base, 0.4, 1, isHorizontal);
    case "duotone-reverse":
      return duotoneSplitPaint(base, 1, 0.4, isHorizontal);
    case "hatched":
      return patternFill("hatched", base) ?? solidVerticalPaint(slots, 1);
    case "blocks":
      return patternFill("blocks", base, blockSize) ?? solidVerticalPaint(slots, 1);
    case "expandable":

      return expandableDatumPaint(slots, EXPAND_COLLAPSED);
    case "stripped":

      return strippedDatumPaint(slots, isHorizontal, STRIPPED_FALLBACK_FRACTION);
    default:
      return solidVerticalPaint(slots, 1);
  }
}

function barBorderRadius(
  radius: number,
  variant: BarVariant,
  isHorizontal: boolean,
): number | number[] {

  if (variant === "blocks" || variant === "expandable") return 0;
  if (variant !== "stripped") return radius;

  return isHorizontal ? [0, radius, radius, 0] : [radius, radius, 0, 0];
}

function selectionOpacity(selected: string | null, key: string): number {
  return selected === null || selected === key ? 1 : SELECTION_DIM;
}

function barStaggerDelay(type: BarAnimationType, index: number, count: number): number {
  if (type === "none" || count <= 0) return 0;
  const last = count - 1;
  const center = last / 2;
  let step: number;
  switch (type) {
    case "right-to-left":
      step = last - index;
      break;
    case "center-out":
      step = Math.abs(index - center);
      break;
    case "edges-in":
      step = center - Math.abs(index - center);
      break;
    default: 
      step = index;
  }
  return step * BAR_STAGGER;
}

type BarHonestyPlan = {
  text: ResolvedChartHonestyText;
  partial: { start: number; progress: number | null; label: string; note: string } | null;
  gaps: GapSpan[];
  gapLabel: string;
  axis: {
    min?: number;
    max?: number;
    interval?: number;
    truncatedAt: number | null;
    label: string;
    description: string;
  };
  sampleSizes: Record<string, (number | null)[]>;
};

type OptionBuildContext = {
  data: Record<string, unknown>[];
  config: ChartConfig;
  bars: BarSeriesConfig[];
  seriesKeys: string[];
  animationType: BarAnimationType;
  barRadius: number;
  isHorizontal: boolean;
  isStacked: boolean;
  isPercent: boolean;
  selectedDataKey: string | null;
  hasSelection: boolean;
  showGrid: boolean;

  categorySlot: AxisSlot;
  valueSlot: AxisSlot;
  tooltipSlot: TooltipSlot;
  legendSlot: LegendSlot;
  isLoading: boolean;
  loadingData: () => number[];
  showBrush: boolean;
  brushHeight: number;
  barGap?: number;
  barCategoryGap?: number;
  resolved: ResolvedColors;
  quality: Record<string, PointQuality[]>; 
  /** Point quality before the partial period marked its tail provisional. */
  claimedQuality: Record<string, PointQuality[]>;
  statusText: ResolvedDataStatusText;
  honesty: BarHonestyPlan;
  categories: string[];
  brushRange: BrushRange; 
  valuePxPerUnit: number | null; 
  barWidthPx: number | null; 

  expand: { key: string | null; hovered: number | null; progress: Map<number, number> };
  maxHighlightIndex: number | null; 
};

function buildChartLayout({
  legendSlot,
  showBrush,
  brushHeight,
  isHorizontal,
  categorySlot,
  valueSlot,
}: OptionBuildContext): {
  grid: GridComponentOption;
  brushBottom: number;
} {
  const legendTop = legendSlot.present && legendSlot.verticalAlign === "top";
  const legendBottom = legendSlot.present && legendSlot.verticalAlign === "bottom";

  const bottomAxisLabel = isHorizontal ? valueSlot.label : categorySlot.label;
  const brushGap = showBrush ? brushHeight + 30 + (bottomAxisLabel ? 22 : 0) : 0;

  return {
    grid: {
      left: 8,
      right: 8,
      top: legendTop ? 42 : 16,
      bottom: 8 + brushGap + (legendBottom ? 34 : 0),
    },
    brushBottom: legendBottom ? 34 : 6,
  };
}

function buildMainAxes(ctx: OptionBuildContext): { xAxis: XAxisOption; yAxis: YAxisOption } {
  const {
    isHorizontal,
    showGrid,
    isLoading,
    isPercent,
    categories,
    loadingData,
    categorySlot,
    valueSlot,
  } = ctx;
  const { tokens } = ctx.resolved;

  const axisLabelColor = tokens.mutedForeground;
  const splitLineColor = withAlpha(tokens.border, GRID_LINE_OPACITY);

  const tickDotColor = flattenColor(splitLineColor, tokens.background);
  const catData = isLoading ? loadingData().map((_, i) => i) : categories;
  const catFormatter = categorySlot.tickFormatter;
  const valFormatter = valueSlot.tickFormatter;

  const categoryNameGap = isHorizontal ? 38 : 30;
  const valueNameGap = isHorizontal ? 30 : 38;

  const categoryAxis = {
    type: "category" as const,

    boundaryGap: true,
    show: true,

    inverse: isHorizontal,
    data: catData,

    name: isLoading ? undefined : categorySlot.label,
    nameLocation: "middle" as const,
    nameGap: categoryNameGap,
    nameTextStyle: { color: axisLabelColor, fontSize: 11 },
    axisLine: { show: false },

    axisTick: {
      show: !isLoading && categorySlot.present && !categorySlot.hideDots,
      length: 0.5,

      alignWithLabel: true,
      lineStyle: { color: tickDotColor, width: 3, cap: "round" as const },
    },
    splitLine: { show: false },
    axisLabel: {
      show: !isLoading && categorySlot.present,
      color: axisLabelColor,
      fontSize: 11,
      margin: 8,
      formatter: catFormatter
        ? (value: string, index: number) => catFormatter(value, index)
        : undefined,
    },
  };

  const valueAxis = {
    type: "value" as const,
    show: valueSlot.present || showGrid,
    // Bars are lengths: the axis keeps zero unless the app set a start, which
    // the chart then marks as truncated.
    min: isPercent || isLoading ? undefined : ctx.honesty.axis.min,
    max: isPercent ? 1 : isLoading ? undefined : ctx.honesty.axis.max,
    interval: isPercent || isLoading ? undefined : ctx.honesty.axis.interval,

    name: isLoading ? undefined : valueSlot.label,
    nameLocation: "middle" as const,
    nameGap: valueNameGap,
    nameTextStyle: { color: axisLabelColor, fontSize: 11 },
    axisLine: { show: false },

    axisTick: {
      show: valueSlot.present && !isLoading && !valueSlot.hideDots,
      length: 0.5,

      lineStyle: { color: tickDotColor, width: 3, cap: "round" as const },
    },
    splitLine: {

      show: showGrid && !isLoading,
      lineStyle: { color: splitLineColor, type: [3, 3] as [number, number], width: 1 },
    },
    axisLabel: {

      show: valueSlot.present && !isLoading,
      hideOverlap: true,
      showMinLabel: true,
      showMaxLabel: true,
      color: axisLabelColor,
      fontSize: 11,
      margin: 8,
      formatter: isPercent
        ? (value: number) => `${Math.round(value * 100)}%`
        : valFormatter
          ? (value: number, index: number) => valFormatter(String(value), index)
          : undefined,
    },
  };

  return isHorizontal
    ? { xAxis: valueAxis, yAxis: categoryAxis }
    : { xAxis: categoryAxis, yAxis: valueAxis };
}

function createTooltipFormatter(ctx: OptionBuildContext) {
  const { config, selectedDataKey, tooltipSlot, quality, statusText, honesty } = ctx;
  const barsByKey = new Map(ctx.bars.map((bar) => [bar.dataKey, bar]));
  const compareKeys = new Map(
    ctx.bars.flatMap((bar) => (bar.compareDataKey ? [[bar.dataKey, bar.compareDataKey]] : [])),
  );

  return (params: unknown): string => {
    const rows = Array.isArray(params) ? params : [params];
    if (!rows.length) return "";

    const first = rows[0] as { axisValue?: string | number; name?: string };
    const rowIndex = rows
      .map((row) => (row as { dataIndex?: number }).dataIndex)
      .find((index): index is number => typeof index === "number");
    const inPartial = honesty.partial !== null && rowIndex !== undefined && rowIndex >= honesty.partial.start;
    let lowSampleMin: number | null = null;

    const axisValue = first.axisValue ?? first.name ?? "";
    const label = String(axisValue);

    const statuses = new Set<DataStatus>();
    const body = rows
      .map((param) => {
        const p = param as {
          seriesId?: string;
          seriesName?: string;
          value?: number | string | null;
          dataIndex?: number;
        };

        if (String(p.seriesId ?? "").startsWith("__")) return "";
        const key = p.seriesId ?? p.seriesName ?? "";
        const item = config[key];
        const colorsCount = item ? getColorsCount(item) : 1;
        const labelText = typeof item?.label === "string" ? item.label : (p.seriesName ?? key);
        const dimmed = selectedDataKey != null && selectedDataKey !== key ? " opacity-30" : "";
        const point = typeof p.dataIndex === "number" ? quality[key]?.[p.dataIndex] : undefined;
        const hasValue = p.value !== null && p.value !== undefined && p.value !== "-";
        // A bar marked provisional only by the partial period is explained by
        // the period's own note, not again as "Provisional".
        const claimed =
          typeof p.dataIndex === "number" ? ctx.claimedQuality[key]?.[p.dataIndex] : undefined;
        const periodMarked = inPartial && point?.status === "provisional" && claimed?.status !== "provisional";
        if (point?.status && !periodMarked) statuses.add(point.status);
        const n = typeof p.dataIndex === "number" ? honesty.sampleSizes[key]?.[p.dataIndex] : undefined;
        const bar = barsByKey.get(key);
        if (n !== undefined && n !== null && isLowSample(n, bar?.minSampleSize)) {
          lowSampleMin = Math.max(lowSampleMin ?? 0, bar?.minSampleSize ?? 0);
        }
        const detail = [
          periodMarked && honesty.partial ? honesty.partial.label : "",
          point
            ? statusDetailText(
                periodMarked ? { ...point, status: null } : point,
                statusText,
                (bound) => bound.toLocaleString(),
              )
            : "",
          n !== undefined && n !== null ? honesty.text.sampleSize(formatCount(n)) : "",
        ]
          .filter(Boolean)
          .join(" · ");
        const value =
          !hasValue
            ? statusText.noValueLabel
            : typeof p.value === "number"
              ? p.value.toLocaleString()
              : String(p.value ?? "");

        // Compared on the series' own values, so a percent chart compares
        // amounts rather than a share with an amount.
        const compareKey = compareKeys.get(key);
        const row = typeof p.dataIndex === "number" ? ctx.data[p.dataIndex] : undefined;
        const comparison = compareKey
          ? comparisonDetailHtml({
              current: readCompareValue(row, key),
              previous: readCompareValue(row, compareKey),
              label: compareLabel(config, compareKey),
              dimmed,
            })
          : "";

        return (
          tooltipRow({
            indicatorHtml: tooltipIndicatorHtml(key, colorsCount, item?.icon),
            labelText,
            valueText: value,
            dimmed,
            detailText: detail || undefined,
          }) + comparison
        );
      })
      .join("");

    const notes: HonestyNote[] = [];
    if (inPartial && honesty.partial) {
      notes.push({ label: honesty.partial.label, description: honesty.partial.note });
    }
    if (rowIndex !== undefined && honesty.gaps.some((gap) => rowIndex >= gap.start && rowIndex <= gap.end)) {
      notes.push({ label: honesty.gapLabel, description: honesty.text.noDataDescription });
    }
    if (lowSampleMin !== null) {
      notes.push({
        label: honesty.text.lowSampleLabel(formatCount(lowSampleMin)),
        description: honesty.text.lowSampleDescription,
      });
    }

    return tooltipShell({
      label,
      body: body + statusNotesHtml(statuses, statusText) + honestyNotesHtml(notes),
      roundness: tooltipSlot.roundness,
      variant: tooltipSlot.variant,
    });
  };
}

function buildTooltipOption(ctx: OptionBuildContext): TooltipComponentOption {
  const { tooltipSlot, isLoading } = ctx;
  const { tokens } = ctx.resolved;

  return {
    ...tooltipBaseOption({
      present: tooltipSlot.present && !isLoading,

      cursor: false,
      tokens,
      position: tooltipSlot.position,
      axisPointerColor: tokens.border,
      strokeWidth: STROKE_WIDTH,
    }),
    formatter: createTooltipFormatter(ctx),
  };
}

function buildBrushOption(
  ctx: OptionBuildContext,
  brushBottom: number,
): {
  miniGrid: GridComponentOption;
  miniXAxis: XAxisOption;
  miniYAxis: YAxisOption;
  miniSeries: BarSeriesOption[];
  dataZoom: DataZoomComponentOption[];
} {
  const { data, bars, isStacked, selectedDataKey, hasSelection, brushHeight, categories } = ctx;
  const { tokens } = ctx.resolved;

  const miniGrid: GridComponentOption = {
    left: 8,
    right: 8,
    bottom: brushBottom,
    height: brushHeight,

    outerBoundsMode: "none",
  };

  const miniXAxis: XAxisOption = {
    type: "category",
    gridIndex: 1,
    boundaryGap: true,
    show: false,
    data: categories,
    axisPointer: { show: false },
  };

  const miniYAxis: YAxisOption = { type: "value", gridIndex: 1, show: false };

  const miniSeries: BarSeriesOption[] = bars.map((bar) => {
    const key = bar.dataKey;
    const base = (ctx.resolved.series[key] ?? [])[0] ?? GRAY;

    const dim = hasSelection && selectedDataKey !== key ? SELECTION_DIM : 1;

    return {
      id: `__mini-${key}`,
      type: "bar",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: ctx.quality[key]?.map((point) => point.value) ?? data.map((row) => Number(row[key]) || 0),
      stack: isStacked ? "__mini-total" : undefined,
      silent: true,
      barCategoryGap: "20%",
      emphasis: { disabled: true },
      tooltip: { show: false },
      itemStyle: { color: base, opacity: BRUSH_FILL_OPACITY * dim, borderRadius: 1 },
      z: 0,
      animation: false,
    };
  });

  const dataZoom = buildBrushDataZoom({
    brushBottom,
    brushHeight,
    brushRange: ctx.brushRange,
    fillerColor: withAlpha(tokens.foreground, BRUSH_FILLER_OPACITY),
  });

  return { miniGrid, miniXAxis, miniYAxis, miniSeries, dataZoom };
}

function buildLoadingOption(
  ctx: OptionBuildContext,
  frame: { grid: GridComponentOption; xAxis: XAxisOption; yAxis: YAxisOption },
): EChartsOption {
  const { tokens } = ctx.resolved;

  return {
    animation: false,
    grid: frame.grid,
    xAxis: frame.xAxis,
    yAxis: frame.yAxis,
    tooltip: { show: false },
    series: [
      {
        id: "__loading",
        type: "bar",
        data: ctx.loadingData(),
        barCategoryGap: "30%",
        silent: true,

        itemStyle: {
          color: withAlpha(tokens.foreground, 0),
          borderRadius: barBorderRadius(DEFAULT_BAR_RADIUS, "default", ctx.isHorizontal),
        },
        z: 1,
      },
    ],
  };
}

function buildBarSeries(ctx: OptionBuildContext): BarSeriesOption[] {
  const {
    data,
    config,
    bars,
    seriesKeys,
    animationType,
    isHorizontal,
    isStacked,
    isPercent,
    selectedDataKey,
    hasSelection,
    barGap,
    barCategoryGap,
    resolved,
  } = ctx;

  const lastIndex = data.length - 1;

  const rowTotals = isPercent ? shareTotals(data, seriesKeys, ctx.quality) : [];

  const series: BarSeriesOption[] = bars.map((bar) => {
    const key = bar.dataKey;
    const slots = resolved.series[key] ?? [GRAY];
    const base = slots[0] ?? GRAY;
    const isSelected = selectedDataKey === key;
    const dim = selectionOpacity(selectedDataKey, key);
    const resolvedRadius = bar.radius ?? ctx.barRadius;
    const borderRadius = barBorderRadius(resolvedRadius, bar.variant, isHorizontal);

    const blockSize = ctx.barWidthPx ?? BLOCK_SIZE;
    const fill = barFillPaint(bar.variant, slots, isHorizontal, blockSize);
    const barAnim = bar.animationType ?? animationType;
    const isStripped = bar.variant === "stripped";
    const isExpandable = bar.variant === "expandable";

    const mutedFill = withAlpha(resolved.tokens.mutedForeground, MAX_HIGHLIGHT_DIM);
    const isMuted = (i: number) => ctx.maxHighlightIndex != null && i !== ctx.maxHighlightIndex;

    const expandOf = (i: number) =>
      ctx.expand.key === key ? (ctx.expand.progress.get(i) ?? EXPAND_COLLAPSED) : EXPAND_COLLAPSED;
    const expandHovered = ctx.expand.key === key ? ctx.expand.hovered : null;

    const isBlocks = bar.variant === "blocks";
    const blockTrack = isBlocks
      ? patternFill(
          "blocks",
          withAlpha(resolved.tokens.mutedForeground, BLOCK_TRACK_OPACITY),
          blockSize,
        )
      : null;

    // Fill carries data status on a series that reads one, so its buffer bar is not applied.
    const points = ctx.quality[key];
    const statusStyles = points ? statusFillStyles(base) : null;
    // A bar resting on few observations keeps its place but loses its weight:
    // a lighter fill and a dashed outline.
    const sizes = ctx.honesty.sampleSizes[key];
    const isLow = (i: number) => isLowSample(sizes?.[i] ?? null, bar.minSampleSize);
    const hasLow = Boolean(sizes) && data.some((_, i) => isLow(i));
    // An absent value is no bar, never a bar of zero.
    const values: (number | null)[] = data.map((row, i) => {
      const value = points ? points[i].value : readValue(row[key]);
      if (value === null || !isPercent) return value;
      const total = rowTotals[i];
      if (total === null) return null;
      return total ? value / total : 0;
    });

    const bufferStyle = bar.bufferBar && !points
      ? {
          color: patternFill("buffer", base) ?? "transparent",
          borderColor: base,
          borderWidth: STROKE_WIDTH,
          borderRadius,
        }
      : null;

    const glowAt = (i: number) => ({
      shadowBlur: GLOW_BLUR,
      shadowColor: withAlpha(
        sampleGradient(slots, values.length > 1 ? i / (values.length - 1) : 0),
        GLOW_OPACITY,
      ),
    });
    const glowFor = bar.glowing
      ? glowAt
      : ctx.maxHighlightIndex != null
        ? (i: number) => (i === ctx.maxHighlightIndex ? glowAt(i) : {})
        : null;

    const dataPoints =
      isStripped ||
      isExpandable ||
      glowFor ||
      ctx.maxHighlightIndex != null ||
      statusStyles ||
      hasLow ||
      (bufferStyle && lastIndex >= 0)
        ? values.map((value, i) => {
            if (value === null) return null;
            const isBuffer = !!bufferStyle && i === lastIndex;
            const status = points?.[i].status;
            const statusStyle = status ? statusStyles?.[status] : undefined;
            const low = isLow(i);
            if (
              !isBuffer &&
              !glowFor &&
              !isStripped &&
              !isExpandable &&
              !isMuted(i) &&
              !statusStyle &&
              !low
            ) {
              return value;
            }
            return {
              value,
              ...(isExpandable ? { label: { show: i === expandHovered } } : {}),
              itemStyle: {

                ...(isStripped && !isBuffer
                  ? {
                      color: strippedDatumPaint(
                        slots,
                        isHorizontal,
                        strippedCapFraction(value, ctx.valuePxPerUnit),
                      ),
                    }
                  : {}),
                ...(isExpandable && !isBuffer
                  ? { color: expandableDatumPaint(slots, expandOf(i)) }
                  : {}),
                ...(statusStyle ?? {}),
                ...(low
                  ? {
                      ...(statusStyle ? {} : { color: withAlpha(base, LOW_SAMPLE_FILL_OPACITY) }),
                      borderColor: base,
                      borderWidth: LOW_SAMPLE_OUTLINE_WIDTH,
                      borderType: LOW_SAMPLE_DASH,
                    }
                  : {}),
                ...(isBuffer && bufferStyle ? bufferStyle : {}),
                ...(glowFor ? glowFor(i) : {}),

                ...(isMuted(i) ? { color: mutedFill } : {}),
              },
            };
          })
        : values;

    return {
      id: key,
      name: typeof config[key]?.label === "string" ? config[key]?.label : key,
      type: "bar",
      data: dataPoints,
      stack: isStacked ? "total" : undefined,
      barGap,
      barCategoryGap,
      cursor: bar.isClickable ? "pointer" : "default",

      z: isSelected ? 3 : hasSelection ? 1 : 2,

      label: isExpandable
        ? {
            show: false,
            position: "top",
            color: resolved.tokens.foreground,
            fontFamily: "var(--font-mono, monospace)",
            fontSize: 11,
          }
        : undefined,
      showBackground: isBlocks,
      backgroundStyle: blockTrack ? { color: blockTrack, borderRadius } : undefined,
      itemStyle: {
        color: fill,
        borderRadius,
        opacity: dim,

      },

      emphasis:
        bar.enableHoverHighlight && !hasSelection
          ? { focus: "self" as const, blurScope: "coordinateSystem" as const }
          : { disabled: true },
      blur:
        bar.enableHoverHighlight && !hasSelection
          ? { itemStyle: { opacity: HOVER_BLUR } }
          : undefined,

      animationDuration: BAR_GROW_DURATION,
      animationEasing: "cubicOut",
      animationDelay: (idx: number) => barStaggerDelay(barAnim, idx, data.length),
    };
  });

  const gapUnits =
    (isStacked || isPercent) && series.length > 1 && ctx.valuePxPerUnit
      ? STACK_SEGMENT_GAP / ctx.valuePxPerUnit
      : 0;
  if (!gapUnits) return series;

  const spaced: BarSeriesOption[] = [];
  series.forEach((entry, i) => {
    spaced.push(entry);
    if (i === series.length - 1) return;
    spaced.push({
      id: `__stackgap-${i}`,
      type: "bar",
      stack: isStacked ? "total" : undefined,
      data: data.map(() => gapUnits),
      itemStyle: { color: "transparent" },
      silent: true,
      tooltip: { show: false },
      legendHoverLink: false,
      emphasis: { disabled: true },
      animation: false,
      z: 1,
    });
  });
  return spaced;
}

const QUALITY_Z = 4;

function buildBarQualitySeries(ctx: OptionBuildContext): CustomSeriesOption[] {
  const { data, bars, isHorizontal, isStacked, isPercent, selectedDataKey, barGap, barCategoryGap } =
    ctx;
  const { tokens, series: seriesColors } = ctx.resolved;

  const gapUnits =
    isStacked && bars.length > 1 && ctx.valuePxPerUnit
      ? STACK_SEGMENT_GAP / ctx.valuePxPerUnit
      : 0;
  const stackBase: number[] = new Array(data.length).fill(0);
  const layout = {
    count: bars.length,
    ...(barGap !== undefined ? { barGap } : {}),
    ...(barCategoryGap !== undefined ? { barCategoryGap } : {}),
  };

  return bars.flatMap((bar, position): CustomSeriesOption[] => {
    const key = bar.dataKey;
    const points = ctx.quality[key];
    const base = isStacked ? [...stackBase] : null;
    data.forEach((row, i) => {
      const value = points ? (points[i].value ?? 0) : Number(row[key]) || 0;
      stackBase[i] += value + gapUnits;
    });
    if (!points) return [];

    const opacity = selectionOpacity(selectedDataKey, key);
    // Grouped bars sit beside the category centre; stacked bars sit on it.
    const categoryOffset = isStacked
      ? undefined
      : (api: RenderItemApi) => api.barLayout(layout)?.[position]?.offsetCenter ?? 0;

    const marks: CustomSeriesOption[] = [];
    const ranges = points.flatMap((point, index) => {
      if (!point.range) return [];
      const lift = base?.[index] ?? 0;
      return [{ index, lower: point.range.lower + lift, upper: point.range.upper + lift }];
    });
    if (ranges.length) {
      marks.push(
        rangeWhiskerSeries({
          dataKey: key,
          ranges,
          color: tokens.foreground,
          opacity,
          z: QUALITY_Z,
          isHorizontal,
          categoryOffset,
        }),
      );
    }

    const missingMarkers = missingMarkerSeries({
      dataKey: key,
      points,
      color: seriesColors[key]?.[0] ?? GRAY,
      opacity,
      z: QUALITY_Z,
      isHorizontal,
      categoryOffset,
      anchors: isPercent ? null : base,
    });
    if (missingMarkers) marks.push(missingMarkers);
    return marks;
  });
}

// The earlier period on each bar: a short tick at its value, as wide as the
// bar and a little beyond, in the foreground ink so it reads on the bar's
// fill and on the background above it.
function buildBarCompareSeries(ctx: OptionBuildContext): CustomSeriesOption[] {
  const { data, bars, isHorizontal, isStacked, selectedDataKey, barGap, barCategoryGap } = ctx;
  if (isStacked) return [];
  const { tokens } = ctx.resolved;
  const layout = {
    count: bars.length,
    ...(barGap !== undefined ? { barGap } : {}),
    ...(barCategoryGap !== undefined ? { barCategoryGap } : {}),
  };

  return bars.flatMap((bar, position): CustomSeriesOption[] => {
    const compareKey = bar.compareDataKey;
    if (!compareKey) return [];
    const opacity = selectionOpacity(selectedDataKey, bar.dataKey);
    const values = compareValues(data, compareKey);
    const style = {
      stroke: withAlpha(tokens.foreground, 0.7),
      lineWidth: 2,
      lineCap: "round" as const,
      opacity,
    };
    return [
      {
        id: compareSeriesId(bar.dataKey),
        type: "custom",
        data: values.flatMap((value, index) => (value === null ? [] : [[index, value]])),
        encode: isHorizontal ? { y: 0, x: 1 } : { x: 0, y: 1 },
        silent: true,
        z: QUALITY_Z,
        tooltip: { show: false },
        renderItem: (_itemParams, api) => {
          const index = api.value(0) as number;
          const value = api.value(1) as number;
          const slot = (api as RenderItemApi).barLayout(layout)?.[position];
          const [px, py] = api.coord(isHorizontal ? [value, index] : [index, value]);
          const half = (slot?.width ?? 8) / 2 + 2;
          const shift = slot?.offsetCenter ?? 0;
          const shape = isHorizontal
            ? { x1: px, y1: py + shift - half, x2: px, y2: py + shift + half }
            : { x1: px + shift - half, y1: py, x2: px + shift + half, y2: py };
          return { type: "line", shape, style, emphasis: { style } };
        },
      },
    ];
  });
}

// ---------------------------------------------------------------------------
// Honesty marks. Bars occupy whole category slots, so the partial-period and
// gap regions cover slots rather than the space between points, and every
// mark follows the layout: along x for vertical bars, along y for horizontal.

const BAR_NO_DATA_DESCRIPTION = "Nothing was recorded here, so no bars are drawn.";
const LOW_SAMPLE_FILL_OPACITY = 0.45;
const LOW_SAMPLE_OUTLINE_WIDTH = 1.25;
const LOW_SAMPLE_DASH: [number, number] = [3, 2];
const PARTIAL_FILL_OPACITY = 0.035;
const GAP_HATCH_OPACITY = 0.11;
const HONESTY_LABEL_SIZE = 10;
const SAMPLE_LABEL_SIZE = 9;
const SAMPLE_CHAR_WIDTH = 5.2;

type GridRect = { x: number; y: number; width: number; height: number };

function categoryPixels(api: RenderItemApi, grid: GridRect, isHorizontal: boolean, rowCount: number) {
  const size = (api as { size?: (dataSize: number[]) => number[] | number }).size?.(
    isHorizontal ? [0, 1] : [1, 0],
  );
  const measured = Array.isArray(size) ? Math.abs(size[isHorizontal ? 1 : 0]) : NaN;
  if (Number.isFinite(measured) && measured > 0) return measured;
  return (isHorizontal ? grid.height : grid.width) / Math.max(rowCount, 1);
}

/** The pixel span of category slots `from`..`to`, clamped to the plot. */
function slotSpan(
  api: RenderItemApi,
  grid: GridRect,
  isHorizontal: boolean,
  rowCount: number,
  from: number,
  to: number,
): [number, number] {
  const half = categoryPixels(api, grid, isHorizontal, rowCount) / 2;
  const at = (index: number) => {
    const [x, y] = api.coord(isHorizontal ? [0, index] : [index, 0]);
    return isHorizontal ? y : x;
  };
  const a = at(from);
  const b = at(to);
  const lo = Math.min(a, b) - half;
  const hi = Math.max(a, b) + half;
  const min = isHorizontal ? grid.y : grid.x;
  const max = min + (isHorizontal ? grid.height : grid.width);
  return [Math.max(lo, min), Math.min(hi, max)];
}

function honestyText(
  text: string,
  x: number,
  y: number,
  color: string,
  align: "left" | "center" | "right",
  verticalAlign: "top" | "bottom" = "top",
) {
  return {
    type: "text" as const,
    silent: true,
    style: { text, x, y, fill: color, fontSize: HONESTY_LABEL_SIZE, align, verticalAlign },
  };
}

/** The open period: its slots shaded, a dashed edge where it starts, and its label. */
function barPartialSeries(params: {
  start: number;
  rowCount: number;
  label: string;
  isHorizontal: boolean;
  fill: string;
  labelColor: string;
}): CustomSeriesOption {
  const { start, rowCount, label, isHorizontal, fill, labelColor } = params;
  return {
    id: `${HONESTY_PREFIX}partial`,
    type: "custom",
    data: [[start]],
    encode: isHorizontal ? { y: 0 } : { x: 0 },
    silent: true,
    // Unclipped so the label can sit above the plot; the shapes stay inside it.
    clip: false,
    z: 0,
    tooltip: { show: false },
    renderItem: (itemParams, api) => {
      const grid = itemParams.coordSys as unknown as GridRect;
      const [lo, hi] = slotSpan(api as RenderItemApi, grid, isHorizontal, rowCount, start, rowCount - 1);
      const length = Math.max(hi - lo, 0);
      const labelWidth = label.length * 5.5 + 12;
      const rect = isHorizontal
        ? { x: grid.x, y: lo, width: grid.width, height: length }
        : { x: lo, y: grid.y, width: length, height: grid.height };
      const edge = isHorizontal
        ? { x1: grid.x, y1: lo, x2: grid.x + grid.width, y2: lo }
        : { x1: lo, y1: grid.y, x2: lo, y2: grid.y + grid.height };
      // Vertical bars usually reach the top of the plot, where n labels sit
      // too, so the label goes just above the plot: from the region's dashed
      // edge, or against its right end when the region is narrow. Horizontal
      // bars put it at the strip's right end when the strip is tall enough.
      const text = isHorizontal
        ? length >= HONESTY_LABEL_SIZE + 6
          ? [honestyText(label, grid.x + grid.width - 4, lo + 3, labelColor, "right")]
          : []
        : [
            length > labelWidth
              ? honestyText(label, lo + 2, grid.y - 4, labelColor, "left", "bottom")
              : honestyText(label, hi, grid.y - 4, labelColor, "right", "bottom"),
          ];
      return {
        type: "group",
        children: [
          { type: "rect", shape: rect, style: { fill } },
          {
            type: "line",
            shape: edge,
            style: { stroke: labelColor, lineWidth: 1, lineDash: [2, 3], opacity: 0.45 },
          },
          ...text,
        ],
      };
    },
  };
}

/** Diagonal hatching over each stretch of categories with no value in any series. */
function barGapSeries(params: {
  spans: GapSpan[];
  rowCount: number;
  label: string;
  isHorizontal: boolean;
  hatch: string;
  labelColor: string;
}): CustomSeriesOption | null {
  const { spans, rowCount, label, isHorizontal, hatch, labelColor } = params;
  if (!spans.length) return null;
  return {
    id: `${HONESTY_PREFIX}gaps`,
    type: "custom",
    data: spans.map((span) => [span.start, span.end]),
    encode: isHorizontal ? { y: [0, 1] } : { x: [0, 1] },
    silent: true,
    clip: true,
    z: 0,
    tooltip: { show: false },
    renderItem: (itemParams, api) => {
      const grid = itemParams.coordSys as unknown as GridRect;
      const from = api.value(0) as number;
      const to = api.value(1) as number;
      const [lo, hi] = slotSpan(api as RenderItemApi, grid, isHorizontal, rowCount, from, to);
      const rect = isHorizontal
        ? { x: grid.x, y: lo, width: grid.width, height: Math.max(hi - lo, 0) }
        : { x: lo, y: grid.y, width: Math.max(hi - lo, 0), height: grid.height };
      const lines = [];
      const spacing = 6;
      for (let offset = -rect.height; offset < rect.width; offset += spacing) {
        lines.push({
          type: "line" as const,
          shape: {
            x1: rect.x + offset,
            y1: rect.y + rect.height,
            x2: rect.x + offset + rect.height,
            y2: rect.y,
          },
          style: { stroke: hatch, lineWidth: 1 },
        });
      }
      const fits = isHorizontal
        ? rect.height >= HONESTY_LABEL_SIZE + 6
        : rect.width > label.length * 5.5 + 8;
      return {
        type: "group",
        children: [
          { type: "group", clipPath: { type: "rect", shape: rect }, children: lines },
          ...(fits
            ? [
                isHorizontal
                  ? honestyText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 - HONESTY_LABEL_SIZE / 2, labelColor, "center")
                  : honestyText(label, rect.x + rect.width / 2, rect.y + 4, labelColor, "center"),
              ]
            : []),
        ],
      };
    },
  };
}

/**
 * The break mark for a value axis that does not reach zero. Vertical bars
 * grow from the bottom edge, so it sits there as on a line chart; horizontal
 * bars grow from the left edge, so it crosses that edge instead.
 */
function barAxisBreakSeries(params: {
  isHorizontal: boolean;
  stroke: string;
  background: string;
}): CustomSeriesOption {
  const { isHorizontal, stroke, background } = params;
  if (!isHorizontal) return axisBreakSeries({ stroke, background, z: 6 });
  return {
    id: `${HONESTY_PREFIX}axis-break`,
    type: "custom",
    data: [[0]],
    encode: { y: 0 },
    silent: true,
    clip: false,
    z: 6,
    tooltip: { show: false },
    renderItem: (itemParams) => {
      const grid = itemParams.coordSys as unknown as GridRect;
      const x = grid.x;
      const y = grid.y + grid.height - 10;
      const slash = (dy: number) => ({
        type: "line" as const,
        shape: { x1: x - 3.5, y1: y + dy + 2.5, x2: x + 3.5, y2: y + dy - 2.5 },
        style: { stroke, lineWidth: 1, lineCap: "round" as const },
      });
      return {
        type: "group",
        children: [
          { type: "rect", shape: { x: x - 1.5, y: y - 1, width: 3, height: 6 }, style: { fill: background } },
          slash(0),
          slash(4),
        ],
      };
    },
  };
}

/**
 * `n` for each bar: past the bar's end on grouped bars (above it when
 * vertical, to its right when horizontal), inside the segment on stacked
 * bars. A label shows only where it fits its slot, so labels never collide;
 * the tooltip always carries n.
 */
function buildBarSampleSeries(ctx: OptionBuildContext): CustomSeriesOption[] {
  const { data, bars, seriesKeys, isHorizontal, isStacked, isPercent, selectedDataKey, barGap, barCategoryGap } = ctx;
  const { tokens } = ctx.resolved;
  const sizesByKey = ctx.honesty.sampleSizes;
  if (!bars.some((bar) => sizesByKey[bar.dataKey])) return [];

  const rowTotals = isPercent ? shareTotals(data, seriesKeys, ctx.quality) : [];
  const gapUnits =
    isStacked && bars.length > 1 && ctx.valuePxPerUnit ? STACK_SEGMENT_GAP / ctx.valuePxPerUnit : 0;
  const stackBase: number[] = new Array(data.length).fill(0);
  const layout = {
    count: isStacked ? 1 : bars.length,
    ...(barGap !== undefined ? { barGap } : {}),
    ...(barCategoryGap !== undefined ? { barCategoryGap } : {}),
  };

  return bars.flatMap((bar, position): CustomSeriesOption[] => {
    const key = bar.dataKey;
    const points = ctx.quality[key];
    const values = data.map((row, i) => {
      const value = points ? points[i].value : readValue(row[key]);
      if (value === null || !isPercent) return value;
      const total = rowTotals[i];
      return total ? value / total : null;
    });
    const starts = values.map((value, i) => {
      const startAt = isStacked ? stackBase[i] : 0;
      if (isStacked) stackBase[i] += (value ?? 0) + gapUnits;
      return startAt;
    });
    const sizes = sizesByKey[key];
    if (!sizes) return [];
    const showLabels = bar.sampleSizeDisplay === "label";
    const items = values.flatMap((value, index) => {
      const n = sizes[index];
      if (value === null || n === null) return [];
      const low = isLowSample(n, bar.minSampleSize);
      if (!showLabels && !low) return [];
      return [[index, starts[index] + value, n, low ? 1 : 0, starts[index]]];
    });
    // Low samples are already outlined on the bar; their label is what the
    // tooltip-only mode adds.
    if (!items.length) return [];
    const opacity = selectionOpacity(selectedDataKey, key);
    const format = (n: number) => ctx.honesty.text.sampleSize(formatCount(n));

    return [
      {
        id: sampleSizeSeriesId(key),
        type: "custom",
        data: items,
        encode: isHorizontal ? { y: 0, x: 1 } : { x: 0, y: 1 },
        silent: true,
        clip: false,
        z: QUALITY_Z + 1,
        tooltip: { show: false },
        renderItem: (itemParams, api) => {
          const grid = itemParams.coordSys as unknown as GridRect;
          const index = api.value(0) as number;
          const end = api.value(1) as number;
          const n = api.value(2) as number;
          const low = api.value(3) === 1;
          const start = api.value(4) as number;
          const slot = (api as RenderItemApi).barLayout(layout)?.[isStacked ? 0 : position];
          const thickness = slot?.width ?? 8;
          const shift = isStacked ? 0 : (slot?.offsetCenter ?? 0);
          const text = format(n);
          const textWidth = text.length * SAMPLE_CHAR_WIDTH;
          const [endX, endY] = api.coord(isHorizontal ? [end, index] : [index, end]);
          const [startX, startY] = api.coord(isHorizontal ? [start, index] : [index, start]);
          const style = { fill: tokens.mutedForeground, fontSize: SAMPLE_LABEL_SIZE, opacity };

          const reachesEdge = isHorizontal && (
            end < 0 ? endX - textWidth - 6 < grid.x : endX + textWidth + 6 > grid.x + grid.width
          );
          if (isStacked || reachesEdge || (isHorizontal && Math.abs(endX - startX) >= textWidth + 8 && grid.width < 240)) {
            // Inside the segment, on a small plate so it reads on any fill.
            const segment = isHorizontal ? Math.abs(endX - startX) : Math.abs(endY - startY);
            const fits = isHorizontal
              ? segment >= textWidth + 8 && thickness >= SAMPLE_LABEL_SIZE + 4
              : segment >= SAMPLE_LABEL_SIZE + 6 && thickness >= textWidth + 4;
            if (!fits) return { type: "group", children: [] };
            const cx = isHorizontal ? (startX + endX) / 2 : endX;
            const cy = isHorizontal ? endY + shift : (startY + endY) / 2;
            return {
              type: "group",
              children: [
                {
                  type: "rect",
                  shape: { x: cx - textWidth / 2 - 3, y: cy - 6.5, width: textWidth + 6, height: 13, r: 3 },
                  style: { fill: withAlpha(tokens.background, 0.85), opacity },
                },
                {
                  type: "text",
                  style: { ...style, fill: tokens.foreground, text, x: cx, y: cy, align: "center", verticalAlign: "middle" },
                },
              ],
            };
          }

          if (isHorizontal) {
            if (thickness < SAMPLE_LABEL_SIZE - 1 && !low) return { type: "group", children: [] };
            const negative = end < 0;
            return {
              type: "text",
              style: {
                ...style,
                text,
                x: negative ? endX - 4 : endX + 4,
                y: endY + shift,
                align: negative ? "right" : "left",
                verticalAlign: "middle",
              },
            };
          }

          // Vertical, grouped or single: above the bar's end. Grouped labels
          // need their own slot's width; a single series thins by category.
          const categoryPx = categoryPixels(api as RenderItemApi, grid, false, data.length);
          const fits =
            layout.count === 1
              ? index % labelStride(categoryPx, textWidth + 6) === 0
              : thickness + 4 >= textWidth;
          if (!fits && !low) return { type: "group", children: [] };
          const negative = end < 0;
          return {
            type: "text",
            style: {
              ...style,
              text,
              x: endX + shift,
              y: negative ? endY + 3 : endY - 3,
              align: "center",
              verticalAlign: negative ? "top" : "bottom",
            },
          };
        },
      },
    ];
  });
}

function buildBarHonestySeries(ctx: OptionBuildContext): CustomSeriesOption[] {
  const { honesty, isHorizontal, data } = ctx;
  const { tokens } = ctx.resolved;
  const out: CustomSeriesOption[] = [];

  if (honesty.partial) {
    out.push(
      barPartialSeries({
        start: honesty.partial.start,
        rowCount: data.length,
        label: honesty.partial.label,
        isHorizontal,
        fill: withAlpha(tokens.foreground, PARTIAL_FILL_OPACITY),
        labelColor: tokens.mutedForeground,
      }),
    );
  }

  const gaps = barGapSeries({
    spans: honesty.gaps,
    rowCount: data.length,
    label: honesty.gapLabel,
    isHorizontal,
    hatch: withAlpha(tokens.foreground, GAP_HATCH_OPACITY),
    labelColor: tokens.mutedForeground,
  });
  if (gaps) out.push(gaps);

  if (honesty.axis.truncatedAt !== null && ctx.valueSlot.truncationNotice !== "off") {
    out.push(barAxisBreakSeries({ isHorizontal, stroke: tokens.mutedForeground, background: tokens.background }));
  }

  return [...out, ...buildBarSampleSeries(ctx)];
}

type LiveState = {
  resolved: ResolvedColors | null; 
  hasRevealed: boolean; 
  revealEndsAt: number; 
  valuePxPerUnit: number | null; 
  barWidthPx: number | null; 

  expand: { key: string | null; hovered: number | null; progress: Map<number, number> };
  expandRaf: number; 
  animateExpand: (key: string | null, index: number | null) => void;
  loadingRows: number[] | null; 
  categories: string[]; 
  dataLength: number; 
  brushRange: BrushRange; 
  brushGeom: BrushGeometry | null; 
  brushOverlay: BrushOverlayElements | null; 
  brushHover: { inside: boolean; left: boolean; right: boolean };

  handlers: {
    onBrushChange?: (range: { startIndex: number; endIndex: number }) => void;
    clickableKeys: Set<string>;
    brushFormatLabel?: (value: string, index: number) => string;
    seriesKeys: string[];
    hasStripped: boolean; 
    hasBlocks: boolean; 
    hasStackGap: boolean; 
    expandableKey: string | null; 
    barCategoryGap?: number; 
    isHorizontal: boolean; 
    onZoomChange?: (range: { startIndex: number; endIndex: number }) => void;
  };

  repush: () => void;

  patchStrippedCaps: () => void;
};

export function BarChart<TData extends Record<string, unknown>>({
  data: inputData,
  config,
  xDataKey,
  className,
  stackType = "default",
  layout = "vertical",
  barRadius = DEFAULT_BAR_RADIUS,
  animation = true,
  animationType = "left-to-right",
  barGap,
  barCategoryGap,
  defaultSelectedDataKey = null,
  onSelectionChange,
  enableMaxValueHighlight = false,
  isLoading = false,
  loadingBars = LOADING_DEFAULT_BARS,
  ariaLabel,
  dataStatusText,
  honestyText,
  gaps,
  syncId,
  chartOptions,
  children,
}: BarChartProps<TData>) {
  const rawId = useId();
  const chartId = `chart-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const echartsRef = useRef<EChartsInstance | null>(null);

  const liveRef = useRef<LiveState>({
    resolved: null,
    hasRevealed: false,
    revealEndsAt: 0,
    valuePxPerUnit: null,
    barWidthPx: null,
    expand: { key: null, hovered: null, progress: new Map<number, number>() },
    expandRaf: 0,
    animateExpand: () => {},
    loadingRows: null,
    categories: [],
    dataLength: 0,
    brushRange: { start: 0, end: 100 },
    brushGeom: null,
    brushOverlay: null,
    brushHover: { inside: false, left: false, right: false },
    handlers: {
      onBrushChange: undefined, 
      clickableKeys: new Set<string>(),
      brushFormatLabel: undefined, 
      seriesKeys: [],
      hasStripped: false,
      hasBlocks: false,
      hasStackGap: false,
      expandableKey: null,
      isHorizontal: false,
    },
    repush: () => {},
    patchStrippedCaps: () => {},
  });

  const loadingData = useCallback(
    () => (liveRef.current.loadingRows ??= getLoadingBarData(loadingBars)),
    [loadingBars],
  );
  const shouldReduceMotion = useReducedMotion();

  const [selectedDataKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey);

  const collected = useMemo(() => collectConfig(children), [children]);
  const {
    bars,
    xAxis: xAxisSlot,
    yAxis: yAxisSlot,
    showGrid,
    tooltip: tooltipSlot,
    legend: legendSlot,
    brush: brushSlot,
  } = collected;

  const showBrush = brushSlot.present;
  const brushHeight = brushSlot.height ?? 56;

  const isHorizontal = layout === "horizontal";
  const isPercent = stackType === "percent";
  const isStacked = stackType === "stacked" || isPercent;

  const categorySlot = isHorizontal ? yAxisSlot : xAxisSlot;
  const valueSlot = isHorizontal ? xAxisSlot : yAxisSlot;

  const seriesKeys = useMemo(() => bars.map((bar) => bar.dataKey), [bars]);

  const references = useMemo(() => collectReferences(children), [children]);
  const zoomSlot = useMemo(() => collectZoom(children), [children]);
  useZoomWheelGuard(containerRef, zoomSlot);
  const [zoomed, setZoomed] = useState(false);
  const colorKeys = useMemo(
    () => [...seriesKeys, ...referenceColorKeys(references, config)],
    [seriesKeys, references, config],
  );

  const honestySlots = useMemo(() => collectHonesty(children), [children]);

  const categoryKey = useMemo(() => {
    if (categorySlot.dataKey) return categorySlot.dataKey;
    if (xDataKey) return xDataKey as string;
    const firstRow = inputData[0];
    if (firstRow) {
      const claimed = new Set(seriesKeys);
      const found = Object.keys(firstRow).find((key) => !claimed.has(key));
      if (found) return found;
    }
    return "";
  }, [categorySlot.dataKey, xDataKey, inputData, seriesKeys]);

  // With a gap interval, rows absent from the time series are put back as
  // empty rows, so the axis keeps time even and the hole shows.
  const gapInterval = typeof gaps === "object" ? gaps.interval : undefined;
  const data = useMemo(
    () =>
      gapInterval && categoryKey
        ? fillMissingRows(inputData, categoryKey, gapInterval).data
        : (inputData as Record<string, unknown>[]),
    [inputData, categoryKey, gapInterval],
  );

  // A partial period or gap shading reads every series' values as claims, so
  // an absent value is never drawn as zero.
  const trackAll = Boolean(honestySlots.partial || gaps);
  const qualitySeries = useMemo(
    () =>
      bars.map((bar) => ({
        dataKey: bar.dataKey,
        quality: bar.quality ?? (trackAll ? {} : null),
      })),
    [bars, trackAll],
  );

  // Bounds on a value say nothing about bounds on its share of a total, so a
  // percent chart keeps the status and drops the range.
  const readQuality = useMemo(
    () => collectDataQuality(data, qualitySeries, { dropRanges: isPercent }),
    [data, qualitySeries, isPercent],
  );

  const gapList = useMemo(() => {
    if (!gaps) return [];
    const series = Object.values(readQuality.points).map((points) => points.map((point) => point.value));
    return series.length ? gapSpans(series, data.length) : [];
  }, [gaps, readQuality, data.length]);

  // An empty bar slot reads as zero. With gaps on, a value absent outside a
  // shaded no-data stretch is marked missing, so its slot carries a ring.
  const claimed = useMemo(() => {
    if (!gaps) return readQuality;
    const inGap = (index: number) => gapList.some((gap) => index >= gap.start && index <= gap.end);
    const points: Record<string, PointQuality[]> = {};
    for (const [key, list] of Object.entries(readQuality.points)) {
      points[key] = list.map((point, index) =>
        point.value === null && point.status === null && !inGap(index)
          ? { ...point, status: "missing" }
          : point,
      );
    }
    return { ...readQuality, points, summary: summarizeDataQuality(Object.values(points)) };
  }, [gaps, readQuality, gapList]);

  const [renderedAt] = useState(() => Date.now());
  // Bars draw nothing across a gap, so the default note says bars, not a line.
  const honestyTextResolved = useMemo(
    () => resolveHonestyText({
        ...honestyText,
        noDataDescription: honestyText?.noDataDescription ?? BAR_NO_DATA_DESCRIPTION,
      }),
    [honestyText],
  );
  const partial = useMemo(() => {
    if (!honestySlots.partial) return null;
    const found = resolvePartialPeriod(
      honestySlots.partial,
      data.map((row) => row[categoryKey]),
      renderedAt,
    );
    if (!found) return null;
    const description = honestySlots.partial.note ?? [
      honestyTextResolved.partialPeriodDescription,
      found.progress !== null ? honestyTextResolved.partialProgress(found.progress) : "",
    ]
      .filter(Boolean)
      .join(" ");
    return {
      start: found.start,
      progress: found.progress,
      label: honestySlots.partial.label ?? honestyTextResolved.partialPeriodLabel,
      note: description,
    };
  }, [honestySlots, data, categoryKey, renderedAt, honestyTextResolved]);

  // The open period's bars take the provisional fill: hatched and outlined.
  const quality = useMemo(() => {
    if (!partial) return claimed;
    const points: Record<string, PointQuality[]> = {};
    for (const [key, value] of Object.entries(claimed.points)) {
      points[key] = applyPartialPeriod(value, partial.start);
    }
    return { ...claimed, points };
  }, [claimed, partial]);

  const statusText = useMemo(() => resolveDataStatusText(dataStatusText), [dataStatusText]);

  const sampleSizes = useMemo(() => {
    const sizes: Record<string, (number | null)[]> = {};
    for (const bar of bars) {
      if (bar.sampleSizeKey) sizes[bar.dataKey] = readSampleSizes(data, bar.sampleSizeKey);
    }
    return sizes;
  }, [bars, data]);

  // Bars are lengths, so the value axis keeps zero. A start the app sets
  // above zero (or an end below it) is kept but flagged; "auto" is refused.
  const valueAxisName = isHorizontal ? "XAxis" : "YAxis";
  const axis = useMemo(() => {
    const issues: string[] = [];
    let min = typeof valueSlot.min === "number" ? valueSlot.min : undefined;
    let max = valueSlot.max;
    if (valueSlot.min === "auto") {
      issues.push(
        `${valueAxisName} min="auto" is ignored: a bar's length is its value, so the axis starts at zero.`,
      );
    }
    if (isPercent && (min !== undefined || max !== undefined)) {
      issues.push(`${valueAxisName} min and max are ignored on a percent chart, which always runs from 0% to 100%.`);
      min = undefined;
      max = undefined;
    }
    const truncatedAt = axisTruncation(min ?? null, max ?? null);
    if (truncatedAt !== null) {
      issues.push(
        `${valueAxisName} ${truncatedAt > 0 ? "min" : "max"} is ${truncatedAt}, so the axis does not reach zero. Bars must start at zero: their lengths are the values. The chart marks the axis as truncated.`,
      );
    }
    // A start the app set rarely falls on ECharts' own tick step, which then
    // crowds an extra label against it. Step from the start instead.
    let interval: number | undefined;
    if (truncatedAt !== null && min !== undefined && max === undefined) {
      let dataMax = -Infinity;
      for (let i = 0; i < data.length; i++) {
        let rowTotal = 0;
        for (const bar of bars) {
          const value = quality.points[bar.dataKey]?.[i]?.value ?? readValue(data[i][bar.dataKey]);
          if (value === null) continue;
          if (isStacked) rowTotal += Math.max(value, 0);
          else dataMax = Math.max(dataMax, value);
        }
        if (isStacked) dataMax = Math.max(dataMax, rowTotal);
      }
      if (Number.isFinite(dataMax) && dataMax > min) {
        const step = niceStep(dataMax - min);
        const digits = Math.max(0, Math.ceil(-Math.log10(step))) + 1;
        interval = step;
        max = Number((min + Math.ceil((dataMax - min) / step) * step).toFixed(digits));
      }
    }
    const formatted =
      truncatedAt === null
        ? ""
        : (valueSlot.tickFormatter?.(String(truncatedAt), 0) ?? truncatedAt.toLocaleString());
    const atTop = truncatedAt !== null && truncatedAt < 0;
    return {
      min,
      max,
      interval,
      truncatedAt,
      issues,
      label: atTop
        ? honestyTextResolved.axisEndsAt(formatted)
        : honestyTextResolved.axisStartsAt(formatted),
      description: honestyTextResolved.axisDescription(formatted),
    };
  }, [valueSlot, valueAxisName, isPercent, isStacked, bars, data, quality, honestyTextResolved]);

  const honesty = useMemo<BarHonestyPlan>(
    () => ({
      text: honestyTextResolved,
      partial,
      gaps: gapList,
      gapLabel: (typeof gaps === "object" ? gaps.label : undefined) ?? honestyTextResolved.noDataLabel,
      axis,
      sampleSizes,
    }),
    [honestyTextResolved, partial, gapList, gaps, axis, sampleSizes],
  );

  const qualityIssues = quality.issues.join("\n");
  useEffect(() => {
    if (qualityIssues) reportDataQualityIssues("BarChart", qualityIssues.split("\n"));
  }, [qualityIssues]);

  const honestyIssues = [
    ...axis.issues,
    ...(honestySlots.bands.length
      ? ["Band is not drawn on bars. Give each Bar lowerKey and upperKey to show its range."]
      : []),
  ].join("\n");
  useEffect(() => {
    if (!honestyIssues) return;
    if (typeof process !== "undefined" && process.env.NODE_ENV === "production") return;
    console.warn(`[BarChart] ${honestyIssues.split("\n").join("\n  ")}`);
  }, [honestyIssues]);

  // The key and summary name what the app claimed; the partial period has its own entry.
  const keySummary = claimed.summary;

  const honestyEntries = useMemo((): HonestyKeyEntry[] => {
    const text = honestyTextResolved;
    const entries: HonestyKeyEntry[] = [];
    if (partial) entries.push({ kind: "partial", label: partial.label, description: partial.note });
    if (gapList.length) {
      entries.push({ kind: "gap", label: honesty.gapLabel, description: text.noDataDescription });
    }
    if (axis.truncatedAt !== null && valueSlot.truncationNotice !== "off") {
      entries.push({ kind: "axis", label: axis.label, description: axis.description });
    }
    const counted = bars.filter((bar) => sampleSizes[bar.dataKey]);
    if (counted.some((bar) => bar.sampleSizeDisplay === "label")) {
      entries.push({ kind: "sample", label: text.sampleSizeLabel, description: text.sampleSizeDescription });
    }
    const lowMins = counted.flatMap((bar) =>
      sampleSizes[bar.dataKey].some((n) => isLowSample(n, bar.minSampleSize))
        ? [bar.minSampleSize as number]
        : [],
    );
    if (lowMins.length) {
      entries.push({
        kind: "low-sample",
        label: text.lowSampleLabel(formatCount(Math.max(...lowMins))),
        description: text.lowSampleDescription,
      });
    }
    return entries;
  }, [honestyTextResolved, partial, gapList, honesty.gapLabel, axis, valueSlot, bars, sampleSizes]);

  // Categories are read the way the axis writes them, so "Nov 7", not "2026-11-07".
  const categoryText = (index: number) => {
    const raw = String(data[index]?.[categoryKey] ?? "");
    return categorySlot.tickFormatter ? categorySlot.tickFormatter(raw, index) : raw;
  };
  const honestyAria = honestyEntries
    .filter((entry) => entry.kind !== "sample")
    .map((entry) =>
      entry.kind === "partial" && partial
        ? ` ${entry.label} from ${categoryText(partial.start)}.`
        : entry.kind === "gap"
          ? ` ${entry.label}: ${gapList
              .map((gap) => {
                const first = categoryText(gap.start);
                const last = categoryText(gap.end);
                return gap.start === gap.end ? first : `${first} to ${last}`;
              })
              .join(", ")}.`
          : entry.kind === "axis"
            ? ` ${entry.description}`
            : ` ${entry.label}.`,
    )
    .join("");

  const defaultAriaLabel = `Bar chart with ${seriesKeys.join(", ") || "no series"} over ${String(xDataKey ?? "categories")}.${dataQualityAriaSummary(keySummary, statusText)}${honestyAria}`;

  const effectiveAnimation = bars[0]?.animationType ?? animationType;

  const maxHighlightIndex = useMemo(() => {
    if (!enableMaxValueHighlight || !data.length || !seriesKeys.length) return null;
    let best = 0;
    let bestTotal = -Infinity;
    data.forEach((row, i) => {
      const total = seriesKeys.reduce((sum, key) => sum + (Number(row[key]) || 0), 0);
      if (total > bestTotal) {
        bestTotal = total;
        best = i;
      }
    });
    return best;
  }, [enableMaxValueHighlight, data, seriesKeys]);

  const css = useMemo(() => buildChartCss(chartId, config, "18rem"), [chartId, config]);

  const hasSelection = selectedDataKey !== null;

  const clickableKeys = useMemo(
    () => new Set(bars.filter((bar) => bar.isClickable).map((bar) => bar.dataKey)),
    [bars],
  );

  const hasStrippedBars = !isLoading && bars.some((bar) => bar.variant === "stripped");

  useEffect(() => {
    liveRef.current.handlers = {
      onBrushChange: brushSlot.onChange,
      clickableKeys,
      brushFormatLabel: brushSlot.formatLabel,
      seriesKeys,
      hasStripped: hasStrippedBars,
      hasBlocks: bars.some((bar) => bar.variant === "blocks"),
      hasStackGap: (stackType === "stacked" || stackType === "percent") && bars.length > 1,
      expandableKey: bars.find((bar) => bar.variant === "expandable")?.dataKey ?? null,
      barCategoryGap,
      isHorizontal,
      onZoomChange: zoomSlot.onChange,
    };
    liveRef.current.dataLength = data.length;
  });

  const toggleSelection = useCallback(
    (key: string) => {
      setSelectedDataKey((prev) => {
        const next = prev === key ? null : key;
        onSelectionChange?.(next);
        return next;
      });
    },
    [onSelectionChange],
  );

  const brushEnabled = showBrush && !isHorizontal;

  const syncBrushOverlayNow = useCallback(() => {
    const chart = echartsRef.current;
    if (!chart) return;

    const geom = liveRef.current.brushGeom;
    const tokens = liveRef.current.resolved?.tokens;
    if (!geom || !tokens) {
      syncBrushOverlay(chart, liveRef.current, null);
      return;
    }

    const range = liveRef.current.brushRange;
    const categories = liveRef.current.categories;
    const format = liveRef.current.handlers.brushFormatLabel;
    const lastIndex = Math.max(categories.length - 1, 0);
    const startIndex = Math.round((range.start / 100) * lastIndex);
    const endIndex = Math.round((range.end / 100) * lastIndex);
    const labels =
      format && categories.length
        ? {
            start: format(categories[startIndex] ?? "", startIndex),
            end: format(categories[endIndex] ?? "", endIndex),
          }
        : null;

    syncBrushOverlay(chart, liveRef.current, {
      range,
      geom,
      size: { width: chart.getWidth(), height: chart.getHeight() },
      tokens,
      labels,
      showLabels: liveRef.current.brushHover.inside,
      hover: liveRef.current.brushHover,
    });
  }, []);

  const buildOption = useCallback((): EChartsOption => {
    const resolved = liveRef.current.resolved;
    if (!resolved) return {};

    const categories = data.map((row) => String(row[categoryKey]));
    liveRef.current.categories = categories;

    const ctx: OptionBuildContext = {
      data,
      config,
      bars,
      seriesKeys,
      animationType,
      barRadius,
      isHorizontal,
      isStacked,
      isPercent,
      selectedDataKey,
      hasSelection,
      showGrid,
      categorySlot,
      valueSlot,
      tooltipSlot,
      legendSlot,
      isLoading,
      loadingData,
      showBrush: brushEnabled,
      brushHeight,
      barGap,
      barCategoryGap,
      resolved,
      quality: quality.points,
      claimedQuality: claimed.points,
      statusText,
      honesty,
      categories,
      brushRange: liveRef.current.brushRange,
      valuePxPerUnit: liveRef.current.valuePxPerUnit,
      barWidthPx: liveRef.current.barWidthPx,
      expand: liveRef.current.expand,
      maxHighlightIndex,
    };

    const { grid, brushBottom } = buildChartLayout(ctx);
    liveRef.current.brushGeom = brushEnabled ? { bottom: brushBottom, height: brushHeight } : null;

    const { xAxis, yAxis } = buildMainAxes(ctx);

    if (isLoading) return buildLoadingOption(ctx, { grid, xAxis, yAxis });

    const brush = brushEnabled ? buildBrushOption(ctx, brushBottom) : null;
    const reference = buildReferenceSeries({
      refs: references,
      resolved,
      valueAxes: isHorizontal ? { x: true, y: false } : { x: false, y: true },
    });

    // Zoom shares the brush's window: it replaces the brush's own inside
    // zoom, or stands alone without a brush.
    const insideZoom = zoomSlot.present
      ? buildInsideZoom({
          zoom: zoomSlot,
          range: liveRef.current.brushRange,
          axis: isHorizontal ? { yAxisIndex: [0] } : { xAxisIndex: [0] },
        })
      : null;
    const dataZoom = brush
      ? insideZoom
        ? [brush.dataZoom[0], insideZoom]
        : brush.dataZoom
      : insideZoom
        ? [insideZoom]
        : undefined;

    return {
      animation: false,
      grid: brush ? [grid, brush.miniGrid] : grid,
      xAxis: brush ? [xAxis, brush.miniXAxis] : xAxis,
      yAxis: brush ? [yAxis, brush.miniYAxis] : yAxis,
      tooltip: buildTooltipOption(ctx),
      dataZoom,
      series: [
        ...buildBarHonestySeries(ctx),
        ...buildBarSeries(ctx),
        ...buildBarQualitySeries(ctx),
        ...buildBarCompareSeries(ctx),
        ...(reference ? [reference] : []),
        ...(brush?.miniSeries ?? []),
      ],
    };
  }, [
    references,
    zoomSlot,
    data,
    config,
    bars,
    seriesKeys,
    categoryKey,
    animationType,
    barRadius,
    isHorizontal,
    isStacked,
    isPercent,
    selectedDataKey,
    hasSelection,
    showGrid,
    categorySlot,
    valueSlot,
    tooltipSlot,
    legendSlot,
    isLoading,
    loadingData,
    brushEnabled,
    brushHeight,
    barGap,
    barCategoryGap,
    maxHighlightIndex,
    quality,
    claimed,
    statusText,
    honesty,
  ]);

  useEffect(() => {
    const live = liveRef.current;
    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const chart = echarts.init(mount);
    echartsRef.current = chart;

    const resizeObserver = new ResizeObserver(() => {

      if (mount.clientWidth === chart.getWidth() && mount.clientHeight === chart.getHeight()) {
        return;
      }
      chart.resize();
      liveRef.current.repush();
    });
    resizeObserver.observe(mount);

    const themeObserver = observeChartTheme(mount, () => liveRef.current.repush());

    chart.getZr().on("mousemove", (event: { offsetX: number; offsetY: number }) => {
      const { expandableKey } = liveRef.current.handlers;
      if (!expandableKey) return;
      const point = [event.offsetX, event.offsetY];
      if (!chart.containPixel({ gridIndex: 0 }, point)) {
        liveRef.current.animateExpand(expandableKey, null);
        return;
      }

      const converted = chart.convertFromPixel({ gridIndex: 0 }, point);
      const index = Array.isArray(converted) ? converted[0] : converted;
      liveRef.current.animateExpand(expandableKey, typeof index === "number" ? Math.round(index) : null);
    });
    chart.getZr().on("globalout", () => {
      const { expandableKey } = liveRef.current.handlers;
      if (expandableKey) liveRef.current.animateExpand(expandableKey, null);
    });

    chart.on("click", (params) => {
      const { clickableKeys: clickable, seriesKeys: keys } = liveRef.current.handlers;
      const p = params as { seriesId?: string; seriesIndex?: number };

      const id =
        p.seriesId ?? (typeof p.seriesIndex === "number" ? keys[p.seriesIndex] : undefined);
      if (typeof id === "string" && clickable.has(id)) toggleSelection(id);
    });

    chart.on("datazoom", () => {
      const option = chart.getOption() as { dataZoom?: { start?: number; end?: number }[] };
      const zoom = option.dataZoom?.[0];
      if (!zoom) return;

      liveRef.current.brushRange = { start: zoom.start ?? 0, end: zoom.end ?? 100 };
      setZoomed(isZoomed(liveRef.current.brushRange));
      syncBrushOverlayNow();

      const { onBrushChange: onChange, onZoomChange } = liveRef.current.handlers;
      if (!onChange && !onZoomChange) return;
      const len = liveRef.current.dataLength;
      const startIndex = Math.round(((zoom.start ?? 0) / 100) * (len - 1));
      const endIndex = Math.round(((zoom.end ?? 100) / 100) * (len - 1));
      onChange?.({ startIndex, endIndex });
      onZoomChange?.({ startIndex, endIndex });
    });

    const onDoubleClick = () => {
      if (!isZoomed(liveRef.current.brushRange)) return;
      chart.dispatchAction({ type: "dataZoom", start: 0, end: 100 });
    };
    chart.getZr().on("dblclick", onDoubleClick);

    const leaveSync = syncId
      ? joinChartSync({
          syncId,
          chart,
          categories: () => liveRef.current.categories,
          categoryAxis: () => (liveRef.current.handlers.isHorizontal ? "y" : "x"),
        })
      : null;

    chart.on("finished", () => {
      const { hasStripped, isHorizontal: horiz } = liveRef.current.handlers;
      if (!hasStripped || performance.now() < liveRef.current.revealEndsAt) return;
      const measured = measureValuePxPerUnit(chart, horiz);
      if (measured == null) return;
      if (liveRef.current.valuePxPerUnit != null && Math.abs(measured - liveRef.current.valuePxPerUnit) < 0.5) return;
      liveRef.current.valuePxPerUnit = measured;
      liveRef.current.patchStrippedCaps();
    });

    const zr = chart.getZr();
    const applyHover = (next: { inside: boolean; left: boolean; right: boolean }) => {
      const prev = liveRef.current.brushHover;
      if (prev.inside === next.inside && prev.left === next.left && prev.right === next.right) {
        return;
      }
      liveRef.current.brushHover = next;
      syncBrushOverlayNow();
    };
    const onZrMove = (event: { offsetX?: number; offsetY?: number }) => {
      const geom = liveRef.current.brushGeom;
      if (!geom) return;
      const x = event.offsetX ?? -1;
      const y = event.offsetY ?? -1;
      const top = chart.getHeight() - geom.bottom - geom.height;
      const inside = y >= top - 4 && y <= top + geom.height + 4;
      const trackLeft = 8;
      const trackWidth = Math.max(chart.getWidth() - 16, 1);
      const { start, end } = liveRef.current.brushRange;
      const selectionLeft = trackLeft + (trackWidth * start) / 100;
      const selectionRight = trackLeft + (trackWidth * end) / 100;
      applyHover({
        inside,
        left: inside && Math.abs(x - selectionLeft) <= 8,
        right: inside && Math.abs(x - selectionRight) <= 8,
      });
    };
    const onZrOut = () => applyHover({ inside: false, left: false, right: false });
    zr.on("mousemove", onZrMove);
    zr.on("globalout", onZrOut);

    return () => {
      leaveSync?.();
      zr.off("dblclick", onDoubleClick);
      zr.off("mousemove", onZrMove);
      zr.off("globalout", onZrOut);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      chart.dispose();
      echartsRef.current = null;

      live.brushOverlay = null;

      live.hasRevealed = false;
    };

  }, [syncBrushOverlayNow, toggleSelection, syncId]);

  useEffect(() => {
    const chart = echartsRef.current;
    const container = containerRef.current;
    if (!chart || !container) return;

    liveRef.current.resolved = resolveColors(container, config, colorKeys);

    const push = (withEntrance: boolean) => {

      const measured = measureValuePxPerUnit(chart, isHorizontal);
      if (measured != null) liveRef.current.valuePxPerUnit = measured;

      const apply = () => {
        const option = buildOption();
        const merged = withChartFont(chartOptions ? { ...option, ...chartOptions } : option, container);
        Object.assign(merged, {
          animation: withEntrance,
          animationDuration: BAR_GROW_DURATION,
          animationDurationUpdate: 0,
        });

        chart.setOption(merged as EChartsOption, { notMerge: true });
      };

      apply();

      let needsRebuild = false;
      if (liveRef.current.handlers.hasBlocks) {
        const width = measureBarWidthPx(chart, isHorizontal, barCategoryGap);
        if (width != null && (liveRef.current.barWidthPx == null || Math.abs(width - liveRef.current.barWidthPx) > 0.5)) {
          liveRef.current.barWidthPx = width;
          needsRebuild = true;
        }
      }
      if (liveRef.current.handlers.hasStackGap) {
        const scale = measureValuePxPerUnit(chart, isHorizontal);
        if (scale != null && (liveRef.current.valuePxPerUnit == null || liveRef.current.valuePxPerUnit !== scale)) {
          liveRef.current.valuePxPerUnit = scale;
          needsRebuild = true;
        }
      }
      if (needsRebuild) apply();

      const maxStagger = data.length > 1 ? (data.length - 1) * BAR_STAGGER : 0;
      liveRef.current.revealEndsAt = withEntrance ? performance.now() + BAR_GROW_DURATION + maxStagger : 0;

      syncBrushOverlayNow();
    };

    liveRef.current.animateExpand = (key: string | null, index: number | null) => {
      const expandKeys = new Set(
        bars.filter((bar) => bar.variant === "expandable").map((bar) => bar.dataKey),
      );
      if (!expandKeys.size) return;

      const next = index != null && key != null ? index : null;
      if (liveRef.current.expand.hovered === next && (key == null || liveRef.current.expand.key === key)) return;
      if (key != null) liveRef.current.expand.key = key;
      liveRef.current.expand.hovered = next;

      if (next != null && !liveRef.current.expand.progress.has(next)) {
        liveRef.current.expand.progress.set(next, EXPAND_COLLAPSED);
      }
      if (liveRef.current.expandRaf) return;

      const patchOnce = () => {
        const option = buildOption();
        const series = Array.isArray(option.series)
          ? option.series
          : option.series
            ? [option.series]
            : [];
        const patch = series.filter(
          (s): s is BarSeriesOption => typeof s?.id === "string" && expandKeys.has(s.id),
        );
        if (patch.length) chart.setOption({ series: patch }, { silent: true, lazyUpdate: true });
      };

      let last = performance.now();
      const step = () => {
        const now = performance.now();
        const dt = Math.min(64, now - last);
        last = now;

        const k = 1 - Math.exp(-dt / EXPAND_TAU);
        let moving = false;
        for (const [i, value] of liveRef.current.expand.progress) {
          const target = i === liveRef.current.expand.hovered ? 1 : EXPAND_COLLAPSED;
          const eased = value + (target - value) * k;
          if (Math.abs(target - eased) < 0.004) {
            if (target === EXPAND_COLLAPSED) liveRef.current.expand.progress.delete(i);
            else liveRef.current.expand.progress.set(i, target);
          } else {
            liveRef.current.expand.progress.set(i, eased);
            moving = true;
          }
        }
        patchOnce();
        liveRef.current.expandRaf = moving ? requestAnimationFrame(step) : 0;
      };
      liveRef.current.expandRaf = requestAnimationFrame(step);
    };

    liveRef.current.patchStrippedCaps = () => {
      const option = buildOption();
      const series = Array.isArray(option.series)
        ? option.series
        : option.series
          ? [option.series]
          : [];
      const strippedKeys = new Set(
        bars.filter((bar) => bar.variant === "stripped").map((bar) => bar.dataKey),
      );
      const patch = series.filter(
        (s): s is BarSeriesOption => typeof s?.id === "string" && strippedKeys.has(s.id),
      );
      if (patch.length) chart.setOption({ series: patch }, { silent: true, lazyUpdate: true });
    };

    if (isLoading) liveRef.current.hasRevealed = false;
    const shouldReveal = !liveRef.current.hasRevealed && !isLoading;
    if (shouldReveal) liveRef.current.hasRevealed = true;
    const revealEnabled =
      animation && shouldReveal && effectiveAnimation !== "none" && !shouldReduceMotion;
    push(revealEnabled);

    liveRef.current.repush = () => {
      liveRef.current.resolved = resolveColors(container, config, colorKeys);
      push(false);
    };
  }, [
    buildOption,
    chartOptions,
    isLoading,
    animation,
    effectiveAnimation,
    shouldReduceMotion,
    config,
    colorKeys,
    data.length,
    bars,
    isHorizontal,
    barCategoryGap,
    syncBrushOverlayNow,
  ]);

  useEffect(() => {
    const chart = echartsRef.current;
    const index = tooltipSlot.defaultIndex;
    if (!chart || isLoading || !tooltipSlot.present || index == null) return;
    const timer = setTimeout(() => {
      chart.dispatchAction({ type: "showTip", seriesIndex: 0, dataIndex: index });
    }, 300);
    return () => clearTimeout(timer);
  }, [tooltipSlot.present, tooltipSlot.defaultIndex, isLoading, data.length, seriesKeys.length]);

  useEffect(() => {
    const chart = echartsRef.current;
    if (!chart || !isLoading || shouldReduceMotion) return;

    let raf = 0;
    let lastPhase = 0;
    let pass = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const phase = ((((now - start) / LOADING_ANIMATION_DURATION) % 1) + 1) % 1;

      if (phase < lastPhase) liveRef.current.loadingRows = getLoadingBarData(loadingBars, ++pass);
      lastPhase = phase;

      const foreground = liveRef.current.resolved?.tokens.foreground ?? GRAY;
      const w = chart.getWidth();
      const h = chart.getHeight();
      if (!w || !h) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const maxT = (w + h) / (2 * w);
      const center = phase * (maxT + 2 * LOADING_SHIMMER_BAND) - LOADING_SHIMMER_BAND;
      const fill = new echarts.graphic.LinearGradient(
        0,
        0,
        w,
        w,
        shimmerWindowStops(center, foreground, LOADING_SHIMMER_MAX_OPACITY),
        true,
      );
      chart.setOption(
        { series: [{ id: "__loading", data: loadingData(), itemStyle: { color: fill } }] },
        { silent: true, lazyUpdate: true },
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLoading, loadingBars, loadingData, shouldReduceMotion]);

  const legendStyle: CSSProperties = {
    position: "absolute",
    left: 16,
    right: 16,
    pointerEvents: "auto",
    ...(legendSlot.verticalAlign === "top"
      ? { top: 12 }
      : legendSlot.verticalAlign === "bottom"
        ? { bottom: 12 }
        : { top: "50%", transform: "translateY(-50%)" }),
  };

  // The status key takes the edge the series legend is not on, so the two never overlap.
  const statusKeyOnTop = legendSlot.present && legendSlot.verticalAlign === "bottom";
  const statusKey = !isLoading && (
    <DataStatusKey
      summary={keySummary}
      mark="fill"
      text={statusText}
      extra={honestyEntries.length ? <HonestyKeyItems entries={honestyEntries} /> : undefined}
    />
  );

  return (
    <div
      ref={containerRef}
      data-hui-chart="bar-chart" data-chart={chartId}
      className={`relative flex flex-col text-xs ${className ?? ""}`}
      aria-busy={isLoading}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <ChartIcons config={config} />

      {statusKeyOnTop && statusKey}

      <div className="relative min-h-0 w-full flex-1">
        <ChartCanvas
          mountRef={mountRef}
          chartRef={echartsRef}
          label={ariaLabel ?? defaultAriaLabel}
          count={tooltipSlot.present && !isLoading ? data.length : 0}
          range={() => liveRef.current.brushRange}
        />
      </div>

      {!statusKeyOnTop && statusKey}

      {zoomSlot.present && zoomSlot.showReset && zoomed && !isLoading && (
        <button
          type="button"
          className={ZOOM_RESET_CLASS}
          style={{ left: 16, ...(legendSlot.present && legendSlot.verticalAlign === "top" && legendSlot.align !== "right" ? { bottom: 12 } : { top: 12 }) }}
          onClick={() => echartsRef.current?.dispatchAction({ type: "dataZoom", start: 0, end: 100 })}
        >
          Reset zoom
        </button>
      )}

      {legendSlot.present && !isLoading && (
        <LegendOverlay
          seriesKeys={seriesKeys}
          config={config}
          variant={legendSlot.variant}
          align={legendSlot.align}
          verticalAlign={legendSlot.verticalAlign}
          selectedKey={selectedDataKey}
          hoveredKey={null}
          isClickable={legendSlot.isClickable}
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

function getLoadingBarData(bars: number, pass = 0): number[] {
  const random = seededRandom(pass);
  const rows: number[] = [];
  let value = 40 + random() * 25;
  for (let i = 0; i < bars; i++) {
    value = Math.min(85, Math.max(20, value + (random() - 0.5) * 30));
    rows.push(Math.round(value));
  }
  return rows;
}

function shimmerWindowStops(center: number, color: string, peak: number) {
  const half = LOADING_SHIMMER_BAND;
  const feather = LOADING_SHIMMER_FEATHER;

  const alphaAt = (x: number) => {
    const dist = Math.abs(x - center);
    if (dist <= half - feather) return peak;
    if (dist >= half) return 0;

    return peak * Math.sin(((1 - (dist - (half - feather)) / feather) * Math.PI) / 2);
  };

  const offsets = [
    0,
    center - half,
    center - half + feather,
    center,
    center + half - feather,
    center + half,
    1,
  ]
    .filter((x) => x >= 0 && x <= 1)
    .sort((a, b) => a - b);

  const stops: { offset: number; color: string }[] = [];
  for (const offset of offsets) {
    if (stops.length === 0 || offset - stops[stops.length - 1].offset > 1e-4) {
      stops.push({ offset, color: withAlpha(color, alphaAt(offset)) });
    }
  }
  return stops;
}

BarChart.Bar = Bar;
BarChart.XAxis = XAxis;
BarChart.YAxis = YAxis;
BarChart.Grid = Grid;
BarChart.Tooltip = Tooltip;
BarChart.Legend = Legend;
BarChart.Brush = Brush;
BarChart.Zoom = Zoom;
BarChart.ReferenceLine = ReferenceLine;
BarChart.ReferenceArea = ReferenceArea;
BarChart.ReferenceDot = ReferenceDot;
BarChart.PartialPeriod = PartialPeriod;
