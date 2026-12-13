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
  buildChartCss,
  observeChartTheme,
  colorVar,
  flattenColor,
  normalizeColor,
  getColorsCount,
  resolveColors,
  seededRandom,
  seriesPaint,
  withAlpha,
  type ChartConfig,
  type ResolvedColors,
  withChartFont,
} from "@/registry/default/ui/charts/chart";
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
import { dotItemStyle, dotStyle, sampleGradient, type DotVariant } from "@/registry/default/ui/charts/dot";
import {
  collectDataQuality,
  dataQualityAriaSummary,
  dataQualityKeys,
  DataStatusKey,
  isQualityRunId,
  missingMarkerSeries,
  qualityRunId,
  qualitySeriesOwner,
  rangeWhiskerSeries,
  reportDataQualityIssues,
  runFocusPatch,
  resolveDataStatusText,
  runValues,
  statusDetailText,
  statusNotesHtml,
  STROKE_DASH,
  summarizeDataQuality,
  strokeRuns,
  type DataQualityKeys,
  type DataStatus,
  type DataStatusText,
  type PointQuality,
  type ResolvedDataStatusText,
} from "@/registry/default/ui/charts/data-quality";
import {
  buildReferenceSeries,
  collectReferences,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  referenceColorKeys,
} from "@/registry/default/ui/charts/reference";
import {
  COMPARE_DASH,
  COMPARE_OPACITY,
  compareLabel,
  compareSeriesId,
  compareValues,
  comparisonDetailHtml,
  readCompareValue,
} from "@/registry/default/ui/charts/comparison";
import { joinChartSync } from "@/registry/default/ui/charts/sync";
import {
  renderGrainientTexture,
  retainGrainientRenderer,
  type GrainientFillOptions,
} from "@/registry/default/ui/charts/grainient-fill";
import {
  buildInsideZoom,
  collectZoom,
  isZoomed,
  Zoom,
  useZoomWheelGuard,
  ZOOM_RESET_CLASS,
} from "@/registry/default/ui/charts/zoom";
import { LegendOverlay, type LegendVariant } from "@/registry/default/ui/charts/legend";
import {
  applyPartialPeriod,
  axisBreakSeries,
  axisTruncation,
  Band,
  bandRuns,
  bandSeries,
  bandSeriesId,
  collectHonesty,
  fillMissingRows,
  fitDomain,
  formatCount,
  gapRegionSeries,
  gapSpans,
  HonestyKeyItems,
  honestyNotesHtml,
  isLowSample,
  PartialPeriod,
  partialPeriodSeries,
  readBand,
  readSampleSizes,
  readValue,
  resolveHonestyText,
  resolvePartialPeriod,
  sampleSizeSeries,
  type BandRun,
  type ChartHonestyText,
  type GapSpan,
  type GapsOption,
  type HonestyKeyEntry,
  type HonestyNote,
  type ResolvedChartHonestyText,
  type SampleSizeDisplay,
} from "@/registry/default/ui/charts/honesty";
import type { ComposeOption, ImagePatternObject } from "echarts/core";
import { CustomChart, LineChart, type CustomSeriesOption, type LineSeriesOption } from "echarts/charts";
import { motion, useReducedMotion } from "motion/react";
import { CanvasRenderer } from "echarts/renderers";
import * as echarts from "echarts/core";

export type {
  ChartConfig,
  ChartHonestyText,
  GapsOption,
  SampleSizeDisplay,
  DotVariant,
  LegendVariant,
  TooltipPosition,
  TooltipRoundness,
  TooltipVariant,
};

echarts.use([LineChart, CustomChart, GridComponent, TooltipComponent, DataZoomComponent, CanvasRenderer]);

type EChartsInstance = ReturnType<typeof echarts.init>;

type EChartsOption = ComposeOption<
  LineSeriesOption | CustomSeriesOption | GridComponentOption | TooltipComponentOption | DataZoomComponentOption
>;

type ArrayItem<T> = T extends readonly (infer U)[] ? U : T;
type XAxisOption = ArrayItem<NonNullable<EChartsOption["xAxis"]>>;
type YAxisOption = ArrayItem<NonNullable<EChartsOption["yAxis"]>>;

const STROKE_WIDTH = 1.75;
const LOADING_ANIMATION_DURATION = 2000; 
const REVEAL_DURATION = 1000; 

const LOADING_DEFAULT_POINTS = 14;

const BUFFER_DASH: [number, number] = [4, 3];

const GRID_LINE_OPACITY = 0.78;
const AXIS_POINTER_OPACITY = 1; 

const LOADING_STROKE_OPACITY = 0.5; 
const LOADING_SHIMMER_MAX_OPACITY = 0.03; 
const LOADING_SHIMMER_BAND = 0.2; 
const LOADING_SHIMMER_FEATHER = 0.2; 
const BRUSH_STROKE_OPACITY = 0.5; 
const BRUSH_FILL_OPACITY = 0.15; 
const BRUSH_FILLER_OPACITY = 0; 

export type AreaVariant =
  | "gradient"
  | "gradient-reverse"
  | "solid"
  | "dotted"
  | "lines"
  | "hatched"
  | "grainient"
  | "none"; 
export type StrokeVariant = "solid" | "dashed" | "animated-dashed";
export type StackType = "default" | "stacked" | "expanded";
export type AreaAnimationType =
  | "none"
  | "left-to-right"
  | "right-to-left"
  | "center-out"
  | "edges-in";
export type CurveType =
  | "linear"
  | "smooth"
  | "bump"
  | "monotone"
  | "monotoneX"
  | "monotoneY"
  | "natural"
  | "step";

export interface AreaChartProps<TData extends Record<string, unknown>> {
  data: TData[]; 
  config: ChartConfig; 
  xDataKey?: keyof TData & string; 
  className?: string; 
  curveType?: CurveType; 
  stackType?: StackType; 
  animation?: boolean; 
  animationType?: AreaAnimationType; 
  enableHoverHighlight?: boolean; 
  enableHoverReveal?: boolean; 
  defaultSelectedDataKey?: string | null; 
  selectedDataKey?: string | null; 
  onSelectionChange?: (key: string | null) => void; 
  isLoading?: boolean; 
  loadingPoints?: number; 
  ariaLabel?: string;
  dataStatusText?: DataStatusText; 
  /** Rewords the partial-period, interval, gap, axis, and sample-size text. */
  honestyText?: ChartHonestyText;
  /**
   * Shade stretches where no series has a value. With an `interval`, rows
   * absent from a time series are found and shown as gaps too.
   */
  gaps?: GapsOption;
  /** Charts with the same id show their crosshair and tooltip together. */
  syncId?: string;
  chartOptions?: Record<string, unknown>; 
  children?: ReactNode; 
}

export interface AreaProps {
  dataKey: string; 
  variant?: AreaVariant; 
  /** Colors, grain, intensity, and drift for `variant="grainient"`. */
  grainient?: GrainientFillOptions;
  strokeVariant?: StrokeVariant; 
  strokeWidth?: number; 
  curveType?: CurveType; 
  animationType?: AreaAnimationType; 
  connectNulls?: boolean; 
  isClickable?: boolean; 
  enableBufferLine?: boolean; 
  statusKey?: string; 
  lowerKey?: string; 
  upperKey?: string; 
  /**
   * A data key holding the same measure for an earlier period, drawn as a
   * ghost line. On stacked and expanded charts only the tooltip compares.
   */
  compareDataKey?: string;
  /** The row field with the number of observations behind each value. */
  sampleSizeKey?: string;
  /** Values with fewer observations are ringed and named in the key. */
  minSampleSize?: number;
  /** `label` writes n above the points; `tooltip` keeps it in the tooltip. Defaults to `label`. */
  sampleSizeDisplay?: SampleSizeDisplay;
  children?: ReactNode; 
}

const Area: FC<AreaProps> = () => null;

export interface DotProps {
  variant?: DotVariant; 
}

const Dot: FC<DotProps> = () => null;

const ActiveDot: FC<DotProps> = () => null;

export interface XAxisProps {
  dataKey?: string; 

  tickFormatter?: (value: string, index: number) => string; 
  label?: string; 
  hideDots?: boolean; 
}

const XAxis: FC<XAxisProps> = () => null;

export interface YAxisProps {
  /** A field the axis range also covers, such as a limit that no series draws. */
  dataKey?: string; 
  tickFormatter?: (value: number, index: number) => string; 
  label?: string; 
  hideDots?: boolean; 
  /** The axis start. `"auto"` fits the data instead of starting at zero. Defaults to zero. */
  min?: number | "auto";
  /** The axis end. Defaults to a rounded value above the data. */
  max?: number;
  /** When the axis does not reach zero, mark the break and say where it starts. Defaults to `auto`. */
  truncationNotice?: "auto" | "off";
}

const YAxis: FC<YAxisProps> = () => null;

const Grid: FC = () => null;

export interface TooltipProps {
  variant?: TooltipVariant; 
  roundness?: TooltipRoundness; 
  cursor?: boolean; 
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

type AreaSeriesConfig = {
  dataKey: string;
  variant: AreaVariant;
  grainient?: GrainientFillOptions;
  strokeVariant: StrokeVariant;
  strokeWidth: number;
  curveType?: CurveType;
  animationType?: AreaAnimationType;
  connectNulls: boolean;
  isClickable: boolean;
  enableBufferLine: boolean;
  quality: DataQualityKeys | null;
  dotVariant: DotVariant; 
  activeDotVariant: DotVariant; 
  compareDataKey?: string;
  sampleSizeKey?: string;
  minSampleSize?: number;
  sampleSizeDisplay: SampleSizeDisplay;
};

type XAxisSlot = {
  present: boolean;
  dataKey?: string;
  tickFormatter?: (value: string, index: number) => string;
  label?: string;
  hideDots: boolean;
};
type YAxisSlot = {
  present: boolean;
  dataKey?: string;
  tickFormatter?: (value: number, index: number) => string;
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
  cursor: boolean;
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
  areas: AreaSeriesConfig[];
  xAxis: XAxisSlot;
  yAxis: YAxisSlot;
  showGrid: boolean;
  tooltip: TooltipSlot;
  legend: LegendSlot;
  brush: BrushSlot;
};

function collectConfig(children: ReactNode): CollectedConfig {
  const areas: AreaSeriesConfig[] = [];
  let xAxis: XAxisSlot = { present: false, hideDots: false };
  let yAxis: YAxisSlot = { present: false, hideDots: false, truncationNotice: "auto" };
  let showGrid = false;
  let tooltip: TooltipSlot = {
    present: false,
    variant: "default",
    roundness: "lg",
    cursor: true,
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

    if (type === Area) {
      const props = child.props as AreaProps;
      let dotVariant: DotVariant = "none";
      let activeDotVariant: DotVariant = "none";
      Children.forEach(props.children, (dotChild) => {
        if (!isValidElement(dotChild)) return;
        if (dotChild.type === Dot) {
          dotVariant = (dotChild.props as DotProps).variant ?? "default";
        } else if (dotChild.type === ActiveDot) {
          activeDotVariant = (dotChild.props as DotProps).variant ?? "default";
        }
      });
      areas.push({
        dataKey: props.dataKey,
        variant: props.variant ?? "gradient",
        grainient: props.grainient,
        strokeVariant: props.strokeVariant ?? "dashed",
        strokeWidth: props.strokeWidth ?? STROKE_WIDTH,
        curveType: props.curveType,
        animationType: props.animationType,
        connectNulls: props.connectNulls ?? false,
        isClickable: props.isClickable ?? false,
        enableBufferLine: props.enableBufferLine ?? false,
        quality: dataQualityKeys(props),
        dotVariant,
        activeDotVariant,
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
        cursor: props.cursor ?? true,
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

  return { areas, xAxis, yAxis, showGrid, tooltip, legend, brush };
}

function patternFill(
  kind: "dotted" | "lines" | "hatched" | "stripe",
  color: string,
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

  if (kind === "dotted") {
    size(6, 6);

    ctx.fillStyle = withAlpha(color, 0.7);
    ctx.beginPath();
    ctx.arc(3, 3, 0.85, 0, Math.PI * 2);
    ctx.fill();
    return pattern();
  }

  if (kind === "lines" || kind === "stripe") {

    size(5, 5);
    ctx.strokeStyle = withAlpha(color, 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2.5, -1);
    ctx.lineTo(2.5, 6);
    ctx.stroke();
    return pattern(-Math.PI / 4);
  }

  size(20, 20);
  ctx.fillStyle = withAlpha(color, 0.06);
  ctx.fillRect(0, 0, 10, 20);
  ctx.fillStyle = withAlpha(color, 0.22);
  ctx.fillRect(10, 0, 10, 20);
  return pattern((20 * Math.PI) / 180);
}

function gradientFillTexture(
  slots: string[],
  width: number,
  height: number,
  reverse: boolean,
): HTMLCanvasElement | null {
  if (typeof document === "undefined" || width < 1 || height < 1) return null;

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const colors = ctx.createLinearGradient(0, 0, canvas.width, 0);
  slots.forEach((color, i) => colors.addColorStop(i / (slots.length - 1), color));
  ctx.fillStyle = colors;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const fade = ctx.createLinearGradient(0, 0, 0, canvas.height);
  fade.addColorStop(0, `rgba(0, 0, 0, ${reverse ? 0 : 0.22})`);
  fade.addColorStop(1, `rgba(0, 0, 0, ${reverse ? 0.22 : 0})`);
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  return canvas;
}

function patternFadeTexture(
  kind: "dotted" | "lines" | "hatched",
  color: string,
  width: number,
  height: number,
): HTMLCanvasElement | null {
  const patternObj = patternFill(kind, color);
  if (!patternObj || typeof document === "undefined" || width < 1 || height < 1) return null;
  const tile = patternObj.image;
  if (!(tile instanceof HTMLCanvasElement)) return null;
  const rotation = patternObj.rotation ?? 0;
  const tileScale = patternObj.scaleX ?? 1; 

  const w = Math.ceil(width);
  const h = Math.ceil(height);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const pat = ctx.createPattern(tile, "repeat");
  if (!pat) return null;

  if (typeof pat.setTransform === "function") {
    const m = new DOMMatrix();
    m.rotateSelf((rotation * 180) / Math.PI);
    m.scaleSelf(tileScale, tileScale);
    pat.setTransform(m);
  }
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);

  const fade = ctx.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, "rgba(0, 0, 0, 1)"); 
  fade.addColorStop(1, "rgba(0, 0, 0, 0)"); 
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

type GrainSinkEntry = {
  key: string;
  options: GrainientFillOptions;
  slots: string[];
  surface?: string;
};

type GrainPaint = {
  id: string;
  key: string;
  options?: GrainientFillOptions;
  time: number;
  sink: Map<string, GrainSinkEntry>;
  surface: string;
};

function grainientPattern(
  entry: GrainSinkEntry,
  size: { width: number; height: number },
  time: number | undefined,
): ImagePatternObject | null {
  const texture = renderGrainientTexture({
    options: entry.options,
    slots: entry.slots,
    key: entry.key,
    surface: entry.surface,
    width: size.width,
    height: size.height,
    time,
  });
  if (!texture) return null;
  return {
    image: texture.image,
    repeat: "no-repeat",
    scaleX: 1 / texture.dpr,
    scaleY: 1 / texture.dpr,
  };
}

function fillPaint(
  variant: AreaVariant,
  showUnselected: boolean,
  slots: string[],
  size: { width: number; height: number },
  grain?: GrainPaint,
): string | echarts.graphic.LinearGradient | ImagePatternObject {
  const base = slots[0] ?? "rgba(120, 120, 120, 1)";
  const multi = slots.length > 1;

  if (variant === "none") return "transparent";

  if (showUnselected) {
    return patternFill("stripe", base) ?? withAlpha(base, 0.16);
  }

  if (variant === "grainient") {
    if (grain) {
      const entry: GrainSinkEntry = {
        key: grain.key,
        options: grain.options ?? {},
        slots,
        surface: grain.surface,
      };
      const pattern = grainientPattern(entry, size, entry.options.animate ? grain.time : undefined);
      if (pattern) {
        grain.sink.set(grain.id, entry);
        return pattern;
      }
    }
    // No WebGL2: the default gradient stands in.
    return fillPaint("gradient", false, slots, size);
  }

  switch (variant) {
    case "gradient":
    case "gradient-reverse": {
      const reverse = variant === "gradient-reverse";
      if (multi) {
        const texture = gradientFillTexture(slots, size.width, size.height, reverse);
        if (texture) return { image: texture, repeat: "no-repeat" };
      }
      return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: withAlpha(base, reverse ? 0 : 0.22) },
        { offset: 1, color: withAlpha(base, reverse ? 0.22 : 0) },
      ]);
    }
    case "solid": {

      if (multi) {
        return new echarts.graphic.LinearGradient(
          0,
          0,
          1,
          0,
          slots.map((color, i) => ({
            offset: i / (slots.length - 1),
            color: withAlpha(color, 0.16),
          })),
        );
      }
      return withAlpha(base, 0.16);
    }
    case "dotted":
    case "lines":
    case "hatched": {

      const texture = patternFadeTexture(variant, base, size.width, size.height);
      if (texture) return { image: texture, repeat: "no-repeat" };
      return patternFill(variant, base) ?? withAlpha(base, 0.16);
    }
    default:
      return withAlpha(base, 0.16);
  }
}

// An unseen series that makes the value axis cover another field.
function axisRangeSeries(data: Record<string, unknown>[], dataKey: string): LineSeriesOption {
  return {
    id: "__axis-range",
    type: "line",
    data: data.map((row) => readValue(row[dataKey])),
    silent: true,
    showSymbol: false,
    symbol: "none",
    tooltip: { show: false },
    lineStyle: { opacity: 0 },
    emphasis: { disabled: true },
  };
}

type CurveConfig = {
  /** How far each curve reaches towards the next point. */
  smooth: number | false;
  /** "x" levels the line at every point. */
  smoothMonotone: "x" | "none";
  step: "middle" | false;
};

function curveConfig(curveType: CurveType): CurveConfig {
  switch (curveType) {
    case "linear":
      return { smooth: false, smoothMonotone: "none", step: false };
    case "step":
      return { smooth: false, smoothMonotone: "none", step: "middle" };
    case "bump":
      return { smooth: 0.5, smoothMonotone: "x", step: false };
    case "natural":
      return { smooth: 0.65, smoothMonotone: "none", step: false };
    case "monotone":
    case "monotoneX":
    case "monotoneY":
      return { smooth: 1 / 3, smoothMonotone: "none", step: false };
    default:
      return { smooth: 0.5, smoothMonotone: "none", step: false };
  }
}

function getOpacity(selected: string | null, key: string) {
  if (selected === null || selected === key) return { fill: 0.8, stroke: 1, dot: 1 };
  return { fill: 0.1, stroke: 0.3, dot: 0.3 };
}

function getLoadingData(points: number, pass = 0): number[] {
  const random = seededRandom(pass);
  const rows: number[] = [];
  let value = 30 + random() * 20;
  for (let i = 0; i < points; i++) {
    value = Math.min(58, Math.max(16, value + (random() - 0.5) * 16));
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

const BUFFER_PREFIX = "__buffer-";

const BUFFERFILL_PREFIX = "__bufferfill-";

const REVEAL_PREFIX = "__reveal-";

type ResolvedBand = {
  index: number;
  dataKey?: string;
  label: string;
  color?: string;
  bounds: ({ lower: number; upper: number } | null)[];
  runs: BandRun[];
};

type HonestyPlan = {
  text: ResolvedChartHonestyText;
  partial: { start: number; progress: number | null; label: string; note: string } | null;
  bands: ResolvedBand[];
  gaps: GapSpan[];
  gapLabel: string;
  axis: { min?: number; max?: number; truncatedAt: number | null; label: string; description: string };
  sampleSizes: Record<string, (number | null)[]>;
};

type OptionBuildContext = {
  data: Record<string, unknown>[];
  config: ChartConfig;
  areas: AreaSeriesConfig[];
  seriesKeys: string[];
  curveType: CurveType;
  isStacked: boolean;
  isExpanded: boolean;
  selectedDataKey: string | null;
  hasSelection: boolean;
  showGrid: boolean;
  xAxisSlot: XAxisSlot;
  yAxisSlot: YAxisSlot;
  tooltipSlot: TooltipSlot;
  legendSlot: LegendSlot;
  isLoading: boolean;
  loadingData: () => number[];
  showBrush: boolean;
  brushHeight: number;
  enableHoverHighlight: boolean;
  enableHoverReveal: boolean; 
  revealIndex: number | null; 
  revealSink: Record<string, unknown[]>; 
  resolved: ResolvedColors;
  quality: Record<string, PointQuality[]>; 
  /** Point quality before the partial period marked its tail provisional. */
  claimedQuality: Record<string, PointQuality[]>;
  statusText: ResolvedDataStatusText;
  honesty: HonestyPlan;
  rendererSize: { width: number; height: number }; 
  /** Seconds of drift for animated grainient fills. */
  grainTime: number;
  /** Every series drawn with a grainient fill, by series id, so drift can repaint it. */
  grainSink: Map<string, GrainSinkEntry>;
  categories: string[];
  brushRange: BrushRange; 
  getHoveredKey: () => string | null; 
};

function buildChartLayout({ legendSlot, xAxisSlot, showBrush, brushHeight }: OptionBuildContext): {
  grid: GridComponentOption;
  brushBottom: number;
} {
  const legendTop = legendSlot.present && legendSlot.verticalAlign === "top";
  const legendBottom = legendSlot.present && legendSlot.verticalAlign === "bottom";

  const brushGap = showBrush ? brushHeight + 30 + (xAxisSlot.label ? 22 : 0) : 0;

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
  const { xAxisSlot, yAxisSlot, showGrid, isLoading, isExpanded, categories, loadingData } = ctx;
  const { tokens } = ctx.resolved;

  const axisLabelColor = tokens.mutedForeground;
  const splitLineColor = withAlpha(tokens.border, GRID_LINE_OPACITY);

  const tickDotColor = flattenColor(splitLineColor, tokens.background);

  const xTickFormatter = xAxisSlot.tickFormatter;
  const yTickFormatter = yAxisSlot.tickFormatter;

  const xAxis: XAxisOption = {
    type: "category",
    boundaryGap: false,
    show: true,
    data: isLoading ? loadingData().map((_, i) => i) : categories,

    name: isLoading ? undefined : xAxisSlot.label,
    nameLocation: "middle",
    nameGap: 30,
    nameTextStyle: { color: axisLabelColor, fontSize: 11 },
    axisLine: { show: false },

    axisTick: {
      show: !isLoading && xAxisSlot.present && !xAxisSlot.hideDots,

      alignWithLabel: true,
      length: 0.5,
      lineStyle: { color: tickDotColor, width: 3, cap: "round" },
    },
    splitLine: { show: false },
    axisLabel: {
      show: !isLoading && xAxisSlot.present,
      color: axisLabelColor,
      fontSize: 11,
      margin: 8,
      // End ticks sit on the plot boundary. Keep wide labels inside the canvas.
      alignMinLabel: "left",
      alignMaxLabel: "right",
      hideOverlap: true,
      formatter: xTickFormatter
        ? (value: string, index: number) => xTickFormatter(value, index)
        : undefined,
    },
  };

  const yAxis: YAxisOption = {
    type: "value",
    show: yAxisSlot.present || showGrid,
    min: isLoading || isExpanded ? undefined : ctx.honesty.axis.min,
    max: isExpanded ? 1 : isLoading ? undefined : ctx.honesty.axis.max,

    name: isLoading ? undefined : yAxisSlot.label,
    nameLocation: "middle",
    nameGap: 38,
    nameTextStyle: { color: axisLabelColor, fontSize: 11 },
    axisLine: { show: false },

    axisTick: {
      show: yAxisSlot.present && !isLoading && !yAxisSlot.hideDots,
      length: 0.5,
      lineStyle: { color: tickDotColor, width: 3, cap: "round" },
    },
    splitLine: {

      show: showGrid && !isLoading,
      lineStyle: { color: splitLineColor, type: [3, 3] as [number, number], width: 1 },
    },
    axisLabel: {

      show: yAxisSlot.present && !isLoading,
      color: axisLabelColor,
      fontSize: 11,
      margin: 8,
      formatter: isExpanded
        ? (value: number) => `${Math.round(value * 100)}%`
        : yTickFormatter
          ? (value: number, index: number) => yTickFormatter(value, index)
          : undefined,
    },
  };

  return { xAxis, yAxis };
}

function createTooltipFormatter(ctx: OptionBuildContext) {
  const { config, selectedDataKey, tooltipSlot, getHoveredKey, quality, statusText, honesty } = ctx;
  const areasByKey = new Map(ctx.areas.map((area) => [area.dataKey, area]));
  const compareKeys = new Map(
    ctx.areas.flatMap((area) => (area.compareDataKey ? [[area.dataKey, area.compareDataKey]] : [])),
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

    const seen = new Set<string>();
    const statuses = new Set<DataStatus>();
    const body = rows
      .map((param) => {
        const p = param as {
          seriesId?: string;
          seriesName?: string;
          value?: number | string | null;
          dataIndex?: number;
        };
        const rawId = String(p.seriesId ?? "");

        const key = rawId.startsWith(BUFFER_PREFIX)
          ? rawId.slice(BUFFER_PREFIX.length)
          : rawId.startsWith("__")
            ? ""
            : (p.seriesId ?? p.seriesName ?? "");
        if (!key) return "";

        const point = typeof p.dataIndex === "number" ? quality[key]?.[p.dataIndex] : undefined;
        // A value above a hole in the stack is not drawn, but it is still known.
        if (
          (p.value === null || p.value === undefined || p.value === "-") &&
          ctx.isStacked &&
          !ctx.isExpanded &&
          typeof p.dataIndex === "number"
        ) {
          const own = point ? point.value : readValue(ctx.data[p.dataIndex]?.[key]);
          if (own !== null) p.value = own;
        }
        const hasValue = p.value !== null && p.value !== undefined && p.value !== "-";
        if (!hasValue && !point) return "";
        if (seen.has(key)) return "";
        seen.add(key);
        // A tail marked provisional only by the partial period is explained by
        // the period's own note, not again as "Provisional".
        const claimed =
          typeof p.dataIndex === "number" ? ctx.claimedQuality[key]?.[p.dataIndex] : undefined;
        const periodMarked = inPartial && point?.status === "provisional" && claimed?.status !== "provisional";
        if (point?.status && !periodMarked) statuses.add(point.status);

        const item = config[key];
        const colorsCount = item ? getColorsCount(item) : 1;
        const labelText = typeof item?.label === "string" ? item.label : (p.seriesName ?? key);
        const hovered = getHoveredKey();
        const dimmed =
          (selectedDataKey != null && selectedDataKey !== key) ||
          (hovered != null && hovered !== key)
            ? " opacity-30"
            : "";
        const value = !hasValue
          ? statusText.noValueLabel
          : typeof p.value === "number"
            ? p.value.toLocaleString()
            : String(p.value);

        // Compared on the series' own values, so a stacked or expanded
        // chart still compares like with like.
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
            detailText: honestyDetail({
              base: point
                ? statusDetailText(
                    periodMarked ? { ...point, status: null } : point,
                    statusText,
                    (bound) => bound.toLocaleString(),
                  )
                : "",
              periodLabel: periodMarked && honesty.partial ? honesty.partial.label : "",
              bands: honesty.bands
                .filter((band) => band.dataKey === key)
                .flatMap((band) => {
                  const range = typeof p.dataIndex === "number" ? band.bounds[p.dataIndex] : null;
                  return range
                    ? [`${band.label} ${range.lower.toLocaleString()} – ${range.upper.toLocaleString()}`]
                    : [];
                }),
              sample: (() => {
                const n =
                  typeof p.dataIndex === "number" ? honesty.sampleSizes[key]?.[p.dataIndex] : undefined;
                if (n === undefined || n === null) return "";
                const area = areasByKey.get(key);
                if (isLowSample(n, area?.minSampleSize)) {
                  lowSampleMin = Math.max(lowSampleMin ?? 0, area?.minSampleSize ?? 0);
                }
                return honesty.text.sampleSize(formatCount(n));
              })(),
            }) || undefined,
          }) + comparison
        );
      })
      .join("");

    const looseBands = honesty.bands
      .filter((band) => !band.dataKey)
      .map((band) => {
        const range = rowIndex !== undefined ? band.bounds[rowIndex] : null;
        if (!range) return "";
        return tooltipRow({
          indicatorHtml: `<div class="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-current opacity-20"></div>`,
          labelText: band.label,
          valueText: `${range.lower.toLocaleString()} – ${range.upper.toLocaleString()}`,
          dimmed: "",
        });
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
      body: body + looseBands + statusNotesHtml(statuses, statusText) + honestyNotesHtml(notes),
      roundness: tooltipSlot.roundness,
      variant: tooltipSlot.variant,
    });
  };
}

function honestyDetail(parts: {
  base: string;
  periodLabel: string;
  bands: string[];
  sample: string;
}): string {
  return [parts.periodLabel, parts.base, ...parts.bands, parts.sample].filter(Boolean).join(" · ");
}

function buildTooltipOption(ctx: OptionBuildContext): TooltipComponentOption {
  const { tooltipSlot, isLoading } = ctx;
  const { tokens } = ctx.resolved;

  return {
    ...tooltipBaseOption({
      present: tooltipSlot.present && !isLoading,
      cursor: tooltipSlot.cursor,
      tokens,
      position: tooltipSlot.position,
      axisPointerColor: withAlpha(tokens.border, AXIS_POINTER_OPACITY),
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
  miniSeries: LineSeriesOption[];
  dataZoom: DataZoomComponentOption[];
} {
  const { data, areas, curveType, isStacked, selectedDataKey, brushHeight, categories } = ctx;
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
    boundaryGap: false,
    show: false,
    data: categories,
    axisPointer: { show: false },
  };

  const miniYAxis: YAxisOption = { type: "value", gridIndex: 1, show: false };

  const miniSeries: LineSeriesOption[] = areas.map((area) => {
    const key = area.dataKey;
    const base = (ctx.resolved.series[key] ?? [])[0] ?? "rgba(120, 120, 120, 1)";
    const curve = curveConfig(area.curveType ?? curveType);

    const opacity = getOpacity(selectedDataKey, key);
    const strokeDim = opacity.stroke;
    const fillDim = opacity.fill / 0.8;

    return {
      id: `__mini-${key}`,
      type: "line",
      xAxisIndex: 1,
      yAxisIndex: 1,
      data: ctx.quality[key]?.map((point) => point.value) ?? data.map((row) => Number(row[key]) || 0),
      stack: isStacked ? "__mini-total" : undefined,
      ...curve,
      connectNulls: area.connectNulls && !ctx.quality[key],
      silent: true,
      showSymbol: false,
      emphasis: { disabled: true },
      tooltip: { show: false },
      lineStyle: { color: base, width: 1, opacity: BRUSH_STROKE_OPACITY * strokeDim },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: withAlpha(base, BRUSH_FILL_OPACITY * fillDim) },
          { offset: 1, color: withAlpha(base, 0) },
        ]),
      },
      z: 0,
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
  const curve = curveConfig(ctx.curveType);

  return {
    animation: false,
    grid: frame.grid,
    xAxis: frame.xAxis,
    yAxis: frame.yAxis,
    tooltip: { show: false },
    series: [
      {
        id: "__loading",
        type: "line",
        data: ctx.loadingData(),
        ...curve,
        showSymbol: false,
        silent: true,

        lineStyle: { color: withAlpha(tokens.foreground, 0), width: 1 },
        areaStyle: { color: withAlpha(tokens.foreground, 0) },
        z: 1,
      },
    ],
  };
}

function buildAreaSeries(ctx: OptionBuildContext): (LineSeriesOption | CustomSeriesOption)[] {
  const {
    data,
    config,
    areas,
    curveType,
    isStacked,
    isExpanded,
    selectedDataKey,
    hasSelection,
    enableHoverHighlight,
    enableHoverReveal,
    revealIndex,
    revealSink,
    resolved,
    rendererSize,
  } = ctx;

  // An absent value is a gap, never a zero, and a stack never builds across
  // one: a value above a hole has no known height.
  const ownValues = seriesValuesByKey(data, areas, ctx.quality, isStacked, isExpanded);

  // Status strokes are drawn unstacked, so a stacked chart places them at the
  // cumulative height its own stack reaches.
  const plottedTops = isStacked
    ? plottedValuesByKey(data, areas, ctx.quality, isStacked, isExpanded)
    : null;
  const partialStart = ctx.honesty.partial?.start ?? null;

  return areas.flatMap((area): (LineSeriesOption | CustomSeriesOption)[] => {
    const key = area.dataKey;
    const slots = resolved.series[key] ?? ["rgba(120, 120, 120, 1)"];
    const paint = seriesPaint(slots);
    const grainFor = (id: string): GrainPaint => ({
      id,
      key,
      options: area.grainient,
      time: ctx.grainTime,
      sink: ctx.grainSink,
      surface: resolved.tokens.background,
    });
    const isSelected = selectedDataKey === key;
    const showUnselected = hasSelection && !isSelected;
    const opacity = getOpacity(selectedDataKey, key);
    const curve = curveConfig(area.curveType ?? curveType);

    // Dashes carry data status on a series that reads one, so its own stroke
    // variant, buffer segment, and null bridging are not applied.
    const points = ctx.quality[key];
    const tracked = points !== undefined;
    const values: (number | null)[] = ownValues[key];
    const n = values.length;

    const reveal = enableHoverReveal;
    const buffer = !reveal && !tracked && area.enableBufferLine && n >= 2;
    const revealActive = reveal && revealIndex !== null;

    const restingDot = dotStyle(area.dotVariant, paint, resolved.tokens.background);
    const activeDot = dotStyle(area.activeDotVariant, paint, resolved.tokens.background);
    const restingVisible = area.dotVariant !== "none";
    const dotOpacity = opacity.dot;
    const multiColor = slots.length > 1;

    const strokePaint =
      reveal && multiColor
        ? new echarts.graphic.LinearGradient(
            8,
            0,
            Math.max(rendererSize.width - 8, 9),
            0,
            slots.map((color, i) => ({ offset: i / (slots.length - 1), color })),
            true,
          )
        : paint;

    type AreaPoint =
      | number
      | null
      | {
          value: number | null;
          itemStyle: Record<string, unknown>;
          emphasis: { itemStyle: Record<string, unknown> };
        };
    const toPoints = (vals: (number | null)[]): AreaPoint[] =>
      !multiColor
        ? vals
        : vals.map((value, i): AreaPoint => {
            if (value === null) return null;
            const t = vals.length > 1 ? i / (vals.length - 1) : 0;
            const pointColor = sampleGradient(slots, t);
            return {
              value,
              itemStyle: {
                ...dotItemStyle(
                  restingVisible ? area.dotVariant : area.activeDotVariant,
                  pointColor,
                  resolved.tokens.background,
                ),
                opacity: dotOpacity,
              },
              emphasis: {
                itemStyle: {
                  ...dotItemStyle(
                    area.activeDotVariant === "none" ? "default" : area.activeDotVariant,
                    pointColor,
                    resolved.tokens.background,
                  ),
                  opacity: 1,
                },
              },
            };
          });

    if (reveal) revealSink[key] = toPoints(values);

    const mainValues: (number | null)[] = buffer
      ? values.map((v, i) => (i === n - 1 ? null : v))
      : revealActive
        ? sliceToNull(values, revealIndex as number)
        : values;

    const mainDash: "solid" | [number, number] =
      buffer || tracked || area.strokeVariant === "solid" ? "solid" : ([3, 3] as [number, number]);

    const z = isSelected ? 3 : hasSelection ? 1 : 2;

    // In the open period the stroke is dashed by its status, and the fill is
    // drawn by two fill-only series so the unfinished tail reads lighter.
    const splitFill = partialStart !== null && !reveal && !buffer && n > 0;

    const mainSeries: LineSeriesOption = {
      id: key,
      name: typeof config[key]?.label === "string" ? config[key]?.label : key,
      type: "line",
      data: toPoints(mainValues),
      stack: isStacked ? "total" : undefined,
      ...curve,
      connectNulls: area.connectNulls && !tracked,
      cursor: area.isClickable ? "pointer" : "default",

      triggerEvent: area.isClickable,
      showSymbol: restingVisible,
      symbol: "circle",
      symbolSize: restingVisible ? restingDot.size : activeDot.size,
      z,
      lineStyle: {
        color: strokePaint,
        width: area.strokeWidth,
        opacity: tracked ? 0 : opacity.stroke,
        type: mainDash,
        dashOffset: 0,
      },
      itemStyle: multiColor
        ? { opacity: dotOpacity }
        : {
            ...(restingVisible ? restingDot.itemStyle : activeDot.itemStyle),
            opacity: dotOpacity,
          },
      areaStyle: {
        color: fillPaint(area.variant, showUnselected, slots, rendererSize, grainFor(key)),
        opacity: splitFill ? 0 : opacity.fill,
      },
      emphasis: {

        focus: enableHoverHighlight && !enableHoverReveal && !hasSelection ? "series" : "none",
        scale: restingVisible ? activeDot.size / Math.max(restingDot.size, 1) : 1,
        ...(tracked ? { lineStyle: { opacity: 0 } } : {}),
        ...(multiColor ? {} : { itemStyle: { ...activeDot.itemStyle, opacity: 1 } }),
      },

      blur: {
        lineStyle: { opacity: tracked ? 0 : 0.3 },
        areaStyle: { opacity: splitFill ? 0 : 0.1 },
        itemStyle: { opacity: 0.3 },
      },
    };

    const qualitySeries: (LineSeriesOption | CustomSeriesOption)[] = [];
    if (splitFill) {
      const edge = Math.max((partialStart as number) - 1, 0);
      const fillOnly = (
        id: string,
        fillValues: (number | null)[],
        stack: string,
        fillOpacity: number,
      ): LineSeriesOption => ({
        id,
        type: "line",
        data: fillValues,
        stack: isStacked ? stack : undefined,
        ...curve,
        connectNulls: false,
        silent: true,
        showSymbol: false,
        z: z - 1,
        lineStyle: { opacity: 0 },
        areaStyle: {
          color: fillPaint(area.variant, showUnselected, slots, rendererSize, grainFor(id)),
          opacity: fillOpacity,
        },
        emphasis: { disabled: true },
        blur: { areaStyle: { opacity: 0.1 * (fillOpacity / Math.max(opacity.fill, 0.01)) } },
        tooltip: { show: false },
      });
      qualitySeries.push(
        fillOnly(
          `${CLOSED_FILL_PREFIX}${key}`,
          values.map((v, i) => (i <= edge && partialStart !== 0 ? v : null)),
          "__closedfill-total",
          opacity.fill,
        ),
        fillOnly(
          `${PARTIAL_FILL_PREFIX}${key}`,
          values.map((v, i) => (i >= edge ? v : null)),
          "__partialfill-total",
          opacity.fill * PARTIAL_AREA_FILL_SCALE,
        ),
      );
    }
    // The earlier period as a line only, faded and finely dashed, so it never
    // adds to a filled total. A stack has no single baseline for it, so
    // stacked and expanded charts compare in the tooltip alone.
    if (area.compareDataKey && !isStacked) {
      qualitySeries.push({
        id: compareSeriesId(key),
        type: "line",
        data: compareValues(data, area.compareDataKey),
        ...curve,
        connectNulls: area.connectNulls,
        silent: true,
        showSymbol: false,
        symbol: "none",
        z: z + 1,
        tooltip: { show: false },
        lineStyle: {
          color: slots[0],
          width: Math.max(area.strokeWidth, 1),
          opacity: COMPARE_OPACITY * opacity.stroke,
          type: COMPARE_DASH,
          cap: "round",
        },
        emphasis: { disabled: true },
        blur: { lineStyle: { opacity: COMPARE_OPACITY * 0.3 } },
      });
    }
    if (points) {
      const tops = plottedTops?.[key];
      const plotted = tops ? values.map((value, i) => (value === null ? null : tops[i])) : values;
      const markColor = multiColor ? resolved.tokens.foreground : slots[0];
      const runPaint = multiColor
        ? new echarts.graphic.LinearGradient(
            8,
            0,
            Math.max(rendererSize.width - 8, 9),
            0,
            slots.map((color, i) => ({ offset: i / (slots.length - 1), color })),
            true,
          )
        : paint;

      strokeRuns(points).forEach((run, runIndex) => {
        const id = qualityRunId(key, runIndex);
        const runData = runValues(plotted, run);
        if (reveal) revealSink[id] = runData;
        qualitySeries.push({
          id,
          type: "line",
          data: revealActive ? sliceToNull(runData, revealIndex as number) : runData,
          ...curve,
          connectNulls: false,
          silent: true,
          showSymbol: false,
          z,
          tooltip: { show: false },
          lineStyle: {
            color: runPaint,
            width: area.strokeWidth,
            opacity: opacity.stroke,
            type: STROKE_DASH[run.stroke],
            cap: run.stroke === "estimated" ? "round" : "butt",
          },
          emphasis: {
            focus: "none",
            lineStyle: { opacity: opacity.stroke, width: area.strokeWidth },
          },
          blur: { lineStyle: { opacity: opacity.stroke } },
        });
      });

      const ranges = points.flatMap((point, index) => {
        if (!point.range) return [];
        // In a stack, the bounds move up with the series they belong to.
        const top = tops ? tops[index] : null;
        if (tops && top === null) return [];
        const lift = top !== null ? top - (point.value ?? 0) : 0;
        return [{ index, lower: point.range.lower + lift, upper: point.range.upper + lift }];
      });
      if (ranges.length) {
        qualitySeries.push(
          rangeWhiskerSeries({
            dataKey: key,
            ranges,
            color: markColor,
            opacity: opacity.stroke,
            z,
          }),
        );
      }

      const missingMarkers = missingMarkerSeries({
        dataKey: key,
        points,
        color: markColor,
        opacity: opacity.stroke,
        z,
        anchors: isExpanded || !plottedTops ? null : stackBelow(plottedTops, areas, key, n),
      });
      if (missingMarkers) qualitySeries.push(missingMarkers);
    }

    const sizes = ctx.honesty.sampleSizes[key];
    if (sizes) {
      const tops = plottedTops?.[key];
      const sampleMarks = sampleSizeSeries({
        dataKey: key,
        values: tops ? values.map((value, i) => (value === null ? null : tops[i])) : values,
        sizes,
        minSampleSize: area.minSampleSize,
        showLabels: area.sampleSizeDisplay === "label",
        format: (count) => ctx.honesty.text.sampleSize(formatCount(count)),
        labelColor: resolved.tokens.mutedForeground,
        ringColor: multiColor ? resolved.tokens.foreground : slots[0],
        background: resolved.tokens.background,
        opacity: opacity.stroke,
        z: z + 1,
      });
      if (sampleMarks) qualitySeries.push(sampleMarks);
    }

    if (reveal) {
      const muted = resolved.tokens.mutedForeground;
      const revealBase: LineSeriesOption = {
        id: `${REVEAL_PREFIX}${key}`,
        type: "line",

        data: revealActive ? sliceFrom(values, revealIndex as number) : values,

        stack: isStacked ? "__reveal-total" : undefined,
        ...curve,
        connectNulls: false,
        silent: true,
        showSymbol: false,
        symbol: "circle",
        z: z - 1,

        lineStyle: {
          color: muted,
          width: area.strokeWidth,
          type: mainDash,
          opacity: revealActive ? 0.3 : 0,
        },
        emphasis: { disabled: true },
        blur: { lineStyle: { opacity: revealActive ? 0.3 : 0 } },
        tooltip: { show: false },
      };
      return [revealBase, mainSeries, ...qualitySeries];
    }

    if (!buffer) return [mainSeries, ...qualitySeries];

    const bufferValues: (number | null)[] = values.map((v, i) => (i >= n - 2 ? v : null));
    const bufferSeries: LineSeriesOption = {
      id: `${BUFFER_PREFIX}${key}`,
      type: "line",
      data: toPoints(bufferValues),

      stack: isStacked ? "__buffer-total" : undefined,
      ...curve,
      connectNulls: true,
      silent: true,
      showSymbol: restingVisible,
      symbol: "circle",
      symbolSize: restingVisible ? restingDot.size : activeDot.size,
      z,
      lineStyle: {
        color: paint,
        width: area.strokeWidth,
        opacity: opacity.stroke,
        type: BUFFER_DASH,
      },
      itemStyle: multiColor
        ? { opacity: dotOpacity }
        : {
            ...(restingVisible ? restingDot.itemStyle : activeDot.itemStyle),
            opacity: dotOpacity,
          },

      emphasis: {
        focus: "none",
        scale: false,
        lineStyle: { opacity: opacity.stroke },
        itemStyle: { opacity: dotOpacity },
      },
      blur: { lineStyle: { opacity: 0.3 }, itemStyle: { opacity: 0.3 } },
    };

    const bufferFillSeries: LineSeriesOption = {
      id: `${BUFFERFILL_PREFIX}${key}`,
      type: "line",
      data: toPoints(bufferValues),
      stack: isStacked ? "__bufferfill-total" : undefined,
      ...curve,
      connectNulls: true,
      silent: true,
      showSymbol: false,
      z: z - 1,
      lineStyle: { opacity: 0 },
      areaStyle: {
        color: fillPaint(
          area.variant,
          showUnselected,
          slots,
          rendererSize,
          grainFor(`${BUFFERFILL_PREFIX}${key}`),
        ),
        opacity: opacity.fill,
      },
      emphasis: { disabled: true },
      blur: { areaStyle: { opacity: 0.1 } },
      tooltip: { show: false },
    };

    return [mainSeries, bufferSeries, bufferFillSeries, ...qualitySeries];
  });
}

/** Where a missing value's ring sits in a stack: on top of the known stack below it. */
function stackBelow(
  tops: Record<string, (number | null)[]>,
  areas: AreaSeriesConfig[],
  key: string,
  rowCount: number,
): number[] {
  return Array.from({ length: rowCount }, (_, i) => {
    let anchor = 0;
    for (const area of areas) {
      if (area.dataKey === key) break;
      const top = tops[area.dataKey]?.[i];
      if (top === null || top === undefined) break;
      anchor = top;
    }
    return anchor;
  });
}

// Bands sit above the fill and under the strokes, and fade with the selection
// like their series.
function bandColor(ctx: OptionBuildContext, band: ResolvedBand): string {
  const { resolved } = ctx;
  if (band.color) return resolved.series[band.color]?.[0] ?? normalizeColor(band.color);
  if (band.dataKey) return resolved.series[band.dataKey]?.[0] ?? resolved.tokens.foreground;
  return resolved.tokens.foreground;
}

const BAND_FILL_OPACITY = 0.12;
const BAND_EDGE_OPACITY = 0.35;
const PARTIAL_FILL_OPACITY = 0.035;
const GAP_HATCH_OPACITY = 0.11;
/** The open period's fill, as a share of the closed periods' fill. */
const PARTIAL_AREA_FILL_SCALE = 0.5;
const CLOSED_FILL_PREFIX = "__closedfill-";
const PARTIAL_FILL_PREFIX = "__partialfill-";

function buildHonestySeries(ctx: OptionBuildContext): CustomSeriesOption[] {
  const { honesty, resolved, curveType } = ctx;
  const { tokens } = resolved;
  const out: CustomSeriesOption[] = [];

  // In a stack, a band tied to a series moves up with that series.
  const tops = ctx.isStacked
    ? plottedValuesByKey(ctx.data, ctx.areas, ctx.quality, ctx.isStacked, ctx.isExpanded)
    : null;

  for (const band of honesty.bands) {
    const color = bandColor(ctx, band);
    const area = band.dataKey ? ctx.areas.find((a) => a.dataKey === band.dataKey) : undefined;
    const dim = band.dataKey ? getOpacity(ctx.selectedDataKey, band.dataKey).stroke : 1;
    const curve = curveConfig(area?.curveType ?? curveType);
    const seriesTops = band.dataKey ? tops?.[band.dataKey] : undefined;
    const bounds =
      tops && band.dataKey
        ? band.bounds.map((range, i) => {
            if (!range) return null;
            const lift = bandLift(band.dataKey, i, seriesTops, ctx.data, ctx.quality);
            return lift === null ? null : { lower: range.lower + lift, upper: range.upper + lift };
          })
        : band.bounds;
    const series = bandSeries({
      id: bandSeriesId(band.index, band.dataKey),
      bounds,
      runs: bounds === band.bounds ? band.runs : bandRuns(bounds),
      fill: withAlpha(color, BAND_FILL_OPACITY * dim),
      edge: withAlpha(color, BAND_EDGE_OPACITY * dim),
      step: curve.step !== false,
      smooth: curve.smooth !== false,
      // Above every fill (z up to 3) and under the strokes of the series in front.
      z: 2.5,
    });
    if (series) out.push(series);
  }

  if (honesty.partial) {
    out.push(
      partialPeriodSeries({
        start: honesty.partial.start,
        label: honesty.partial.label,
        fill: withAlpha(tokens.foreground, PARTIAL_FILL_OPACITY),
        labelColor: tokens.mutedForeground,
        z: 0,
      }),
    );
  }

  const gaps = gapRegionSeries({
    spans: honesty.gaps,
    rowCount: ctx.data.length,
    label: honesty.gapLabel,
    hatch: withAlpha(tokens.foreground, GAP_HATCH_OPACITY),
    labelColor: tokens.mutedForeground,
    z: 0,
  });
  if (gaps) out.push(gaps);

  if (honesty.axis.truncatedAt !== null && ctx.yAxisSlot.truncationNotice !== "off") {
    out.push(axisBreakSeries({ stroke: tokens.mutedForeground, background: tokens.background, z: 6 }));
  }

  return out;
}

function sliceToNull<T>(vals: readonly T[], idx: number): (T | null)[] {
  return vals.map((v, i) => (i > idx ? null : v));
}

function sliceFrom<T>(vals: readonly T[], idx: number): (T | null)[] {
  return vals.map((v, i) => (i < idx ? null : v));
}

/**
 * Each series' own values as drawn: absent values stay null, and an expanded
 * chart turns values into shares. In a stack, a value whose stack below has a
 * hole is null too, because its height on the plot is unknown.
 */
function seriesValuesByKey(
  data: Record<string, unknown>[],
  areas: AreaSeriesConfig[],
  quality: Record<string, PointQuality[]>,
  isStacked: boolean,
  isExpanded: boolean,
): Record<string, (number | null)[]> {
  const read = (key: string, i: number) => {
    const points = quality[key];
    return points ? points[i].value : readValue(data[i][key]);
  };
  const totals = isExpanded
    ? data.map((_, i) => {
        let total = 0;
        for (const area of areas) {
          const value = read(area.dataKey, i);
          if (value === null) return null;
          total += value;
        }
        return total;
      })
    : [];
  const broken = new Array<boolean>(data.length).fill(false);
  const out: Record<string, (number | null)[]> = {};
  for (const area of areas) {
    out[area.dataKey] = data.map((_, i) => {
      let value = read(area.dataKey, i);
      if (isExpanded) {
        const total = totals[i];
        value = value === null || total === null ? null : total ? value / total : 0;
      }
      if (!isStacked) return value;
      const hidden = value === null || broken[i];
      if (value === null) broken[i] = true;
      return hidden ? null : value;
    });
  }
  return out;
}

/** The height each series reaches on the plot: its stacked top, or its own value. */
function plottedValuesByKey(
  data: Record<string, unknown>[],
  areas: AreaSeriesConfig[],
  quality: Record<string, PointQuality[]>,
  isStacked: boolean,
  isExpanded: boolean,
): Record<string, (number | null)[]> {
  const own = seriesValuesByKey(data, areas, quality, isStacked, isExpanded);
  if (!isStacked) return own;
  const running = new Array<number>(data.length).fill(0);
  const out: Record<string, (number | null)[]> = {};
  for (const area of areas) {
    out[area.dataKey] = own[area.dataKey].map((value, i) => {
      if (value === null) return null;
      running[i] += value;
      return running[i];
    });
  }
  return out;
}

/** How far a band tied to a stacked series moves up: the stack below that series. */
function bandLift(
  dataKey: string | undefined,
  index: number,
  tops: (number | null)[] | undefined,
  data: Record<string, unknown>[],
  quality: Record<string, PointQuality[]>,
): number | null {
  if (!dataKey || !tops) return 0;
  const top = tops[index];
  if (top === null || top === undefined) return null;
  const points = quality[dataKey];
  const own = points ? points[index].value : readValue(data[index][dataKey]);
  return own === null ? null : top - own;
}

function computePlottedTops(ctx: OptionBuildContext): Record<string, number[]> {
  const tops = plottedValuesByKey(ctx.data, ctx.areas, ctx.quality, ctx.isStacked, ctx.isExpanded);
  const out: Record<string, number[]> = {};
  for (const [key, values] of Object.entries(tops)) out[key] = values.map((value) => value ?? NaN);
  return out;
}

function resolveAreaAtPixel(
  chart: EChartsInstance,
  tops: Record<string, number[]>,
  keys: string[],
  x: number,
  y: number,
): string | null {
  if (keys.length < 2) return null;
  if (!chart.containPixel({ gridIndex: 0 }, [x, y])) return null;
  const [rawIndex] = chart.convertFromPixel({ gridIndex: 0 }, [x, y]);
  const index = Math.round(rawIndex);

  let nearest: string | null = null;
  let nearestDist = Infinity;
  let above: string | null = null;
  let abovePixelY = -Infinity;
  for (const key of keys) {
    const value = tops[key]?.[index];
    if (value === undefined || Number.isNaN(value)) continue;
    const pixelY = chart.convertToPixel({ gridIndex: 0 }, [index, value])[1];
    const dist = Math.abs(pixelY - y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = key;
    }

    if (pixelY <= y && pixelY > abovePixelY) {
      abovePixelY = pixelY;
      above = key;
    }
  }
  return nearestDist <= 10 ? nearest : above;
}

type LiveState = {
  resolved: ResolvedColors | null; 
  hoveredKey: string | null; 
  hasRevealed: boolean; 
  revealEndsAt: number; 
  loadingRows: number[] | null; 
  categories: string[]; 
  dataLength: number; 
  plottedTops: Record<string, number[]>; 
  seriesKeyByIndex: (string | undefined)[]; 
  companionIdsByKey: Map<string, string[]>; 
  revealIndex: number | null; 
  revealValues: Record<string, unknown[]>; 
  brushRange: BrushRange; 
  brushGeom: BrushGeometry | null; 
  brushOverlay: BrushOverlayElements | null; 
  brushHover: { inside: boolean; left: boolean; right: boolean };

  handlers: {
    onBrushChange?: (range: { startIndex: number; endIndex: number }) => void;
    onSelectionChange?: (key: string | null) => void;
    clickableKeys: Set<string>;
    selectedDataKey: string | null;
    brushFormatLabel?: (value: string, index: number) => string;
    seriesKeys: string[];
    enableHoverHighlight: boolean;
    enableHoverReveal: boolean;
    onZoomChange?: (range: { startIndex: number; endIndex: number }) => void;
  };
  repush: () => void;
  /** Seconds of drift for animated grainient fills. */
  grainTime: number;
  /** Series ids drawn with a grainient fill in the last option build. */
  grainSink: Map<string, GrainSinkEntry>;
};

export function AreaChart<TData extends Record<string, unknown>>({
  data: inputData,
  config,
  xDataKey,
  className,
  curveType = "linear",
  stackType = "default",
  animation = true,
  animationType = "left-to-right",
  enableHoverHighlight = false,
  enableHoverReveal = false,
  defaultSelectedDataKey = null,
  selectedDataKey: selectedDataKeyProp,
  onSelectionChange,
  isLoading = false,
  loadingPoints = LOADING_DEFAULT_POINTS,
  ariaLabel,
  dataStatusText,
  honestyText,
  gaps,
  syncId,
  chartOptions,
  children,
}: AreaChartProps<TData>) {
  const rawId = useId();
  const chartId = `chart-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const echartsRef = useRef<EChartsInstance | null>(null);

  const liveRef = useRef<LiveState>({
    resolved: null,
    hoveredKey: null,
    hasRevealed: false,
    revealEndsAt: 0,
    loadingRows: null,
    categories: [],
    dataLength: 0,
    plottedTops: {},
    seriesKeyByIndex: [],
    companionIdsByKey: new Map<string, string[]>(),
    revealIndex: null,
    revealValues: {},
    brushRange: { start: 0, end: 100 },
    brushGeom: null,
    brushOverlay: null,
    brushHover: { inside: false, left: false, right: false },
    handlers: {
      onBrushChange: undefined, 
      onSelectionChange,
      clickableKeys: new Set<string>(),
      selectedDataKey: defaultSelectedDataKey,
      brushFormatLabel: undefined, 
      seriesKeys: [],
      enableHoverHighlight,
      enableHoverReveal,
    },
    repush: () => {},
    grainTime: 0,
    grainSink: new Map(),
  });

  const loadingData = useCallback(
    () => (liveRef.current.loadingRows ??= getLoadingData(loadingPoints)),
    [loadingPoints],
  );
  const shouldReduceMotion = useReducedMotion();

  const [internalSelectedKey, setSelectedDataKey] = useState<string | null>(defaultSelectedDataKey);
  const selectedDataKey =
    selectedDataKeyProp !== undefined ? selectedDataKeyProp : internalSelectedKey;

  const [hoveredDataKey, setHoveredDataKey] = useState<string | null>(null);

  const collected = useMemo(() => collectConfig(children), [children]);
  const {
    areas,
    xAxis: xAxisSlot,
    yAxis: yAxisSlot,
    showGrid,
    tooltip: tooltipSlot,
    legend: legendSlot,
    brush: brushSlot,
  } = collected;

  const showBrush = brushSlot.present;
  const brushHeight = brushSlot.height ?? 56;

  const seriesKeys = useMemo(() => areas.map((area) => area.dataKey), [areas]);

  const references = useMemo(() => collectReferences(children), [children]);
  const zoomSlot = useMemo(() => collectZoom(children), [children]);
  useZoomWheelGuard(containerRef, zoomSlot);
  const [zoomed, setZoomed] = useState(false);
  const honestySlots = useMemo(() => collectHonesty(children), [children]);
  const colorKeys = useMemo(
    () => [
      ...seriesKeys,
      ...referenceColorKeys(references, config),
      ...honestySlots.bands.flatMap((band) => (band.color && config[band.color] ? [band.color] : [])),
    ],
    [seriesKeys, references, config, honestySlots],
  );

  const xCategoryKey = useMemo(() => {
    if (xAxisSlot.dataKey) return xAxisSlot.dataKey;
    if (xDataKey) return xDataKey as string;
    const firstRow = inputData[0];
    if (firstRow) {
      const claimed = new Set([...seriesKeys, yAxisSlot.dataKey]);
      const found = Object.keys(firstRow).find((key) => !claimed.has(key));
      if (found) return found;
    }
    return "";
  }, [xAxisSlot.dataKey, yAxisSlot.dataKey, xDataKey, inputData, seriesKeys]);

  // With a gap interval, rows absent from the time series are put back as
  // empty rows, so the axis keeps time even and the hole shows.
  const gapInterval = typeof gaps === "object" ? gaps.interval : undefined;
  const data = useMemo(
    () =>
      gapInterval && xCategoryKey
        ? fillMissingRows(inputData, xCategoryKey, gapInterval).data
        : (inputData as Record<string, unknown>[]),
    [inputData, xCategoryKey, gapInterval],
  );

  const effectiveAnimation = areas[0]?.animationType ?? animationType;

  const css = useMemo(() => buildChartCss(chartId, config, "18rem"), [chartId, config]);

  const hasSelection = selectedDataKey !== null;
  const isExpanded = stackType === "expanded";
  const isStacked = stackType === "stacked" || isExpanded;

  // A partial period or gap shading reads every series' values as claims, so
  // an absent value is never drawn as zero or bridged.
  const trackAll = Boolean(honestySlots.partial || gaps);
  const qualitySeries = useMemo(
    () =>
      areas.map((area) => ({
        dataKey: area.dataKey,
        quality: area.quality ?? (trackAll ? {} : null),
      })),
    [areas, trackAll],
  );
  // Bounds on a value say nothing about bounds on its share of a total, so an
  // expanded chart keeps the status and drops the range.
  const claimed = useMemo(
    () => collectDataQuality(data, qualitySeries, { dropRanges: isExpanded }),
    [data, qualitySeries, isExpanded],
  );

  const [renderedAt] = useState(() => Date.now());
  const honestyTextResolved = useMemo(() => resolveHonestyText(honestyText), [honestyText]);
  const partial = useMemo(() => {
    if (!honestySlots.partial) return null;
    const found = resolvePartialPeriod(
      honestySlots.partial,
      data.map((row) => row[xCategoryKey]),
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
  }, [honestySlots, data, xCategoryKey, renderedAt, honestyTextResolved]);

  const quality = useMemo(() => {
    if (!partial) return claimed;
    const points: Record<string, PointQuality[]> = {};
    for (const [key, value] of Object.entries(claimed.points)) {
      points[key] = applyPartialPeriod(value, partial.start);
    }
    return { ...claimed, points };
  }, [claimed, partial]);

  const statusText = useMemo(() => resolveDataStatusText(dataStatusText), [dataStatusText]);

  // A band is a range on a value, not on its share of a total, so an
  // expanded chart draws none.
  const bands = useMemo(
    () =>
      isExpanded
        ? []
        : honestySlots.bands.map((band, index) => {
            const read = readBand(data, band);
            return {
              index,
              dataKey: band.dataKey,
              label: band.label ?? honestyTextResolved.intervalLabel,
              color: band.color,
              bounds: read.bounds,
              runs: read.runs,
              issues: read.issues,
            };
          }),
    [honestySlots, data, honestyTextResolved, isExpanded],
  );

  const gapList = useMemo(() => {
    if (!gaps) return [];
    const series = Object.values(quality.points).map((points) => points.map((point) => point.value));
    return series.length ? gapSpans(series, data.length) : [];
  }, [gaps, quality, data.length]);

  const sampleSizes = useMemo(() => {
    const sizes: Record<string, (number | null)[]> = {};
    for (const area of areas) {
      if (area.sampleSizeKey) sizes[area.dataKey] = readSampleSizes(data, area.sampleSizeKey);
    }
    return sizes;
  }, [areas, data]);

  // An expanded chart's axis is always 0–100%, so it is never truncated.
  const axis = useMemo(() => {
    const { min: minProp, max: maxProp } = yAxisSlot;
    let min: number | undefined = typeof minProp === "number" ? minProp : undefined;
    let max: number | undefined = maxProp;
    if (isExpanded) {
      min = undefined;
      max = undefined;
    } else if (minProp === "auto") {
      const values: number[] = [];
      const plotted = plottedValuesByKey(data, areas, quality.points, isStacked, false);
      for (const area of areas) {
        const points = quality.points[area.dataKey];
        const tops = plotted[area.dataKey];
        for (let i = 0; i < data.length; i++) {
          const value = tops[i];
          if (value !== null) values.push(value);
          const range = points?.[i].range;
          const own = points?.[i].value ?? 0;
          if (range && value !== null) values.push(range.lower + value - own, range.upper + value - own);
        }
      }
      for (const band of bands) {
        const tops = band.dataKey ? plotted[band.dataKey] : undefined;
        band.bounds.forEach((range, i) => {
          if (!range) return;
          const lift = bandLift(band.dataKey, i, tops, data, quality.points);
          if (lift !== null) values.push(range.lower + lift, range.upper + lift);
        });
      }
      if (yAxisSlot.dataKey) {
        for (const row of data) {
          const value = readValue(row[yAxisSlot.dataKey]);
          if (value !== null) values.push(value);
        }
      }
      const domain = fitDomain(values);
      if (domain) {
        min = domain.min;
        max = max ?? domain.max;
      }
    }
    const truncatedAt = axisTruncation(min ?? null, max ?? null);
    const formatted =
      truncatedAt === null
        ? ""
        : (yAxisSlot.tickFormatter?.(truncatedAt, 0) ?? truncatedAt.toLocaleString());
    const atTop = truncatedAt !== null && truncatedAt < 0;
    return {
      min,
      max,
      truncatedAt,
      label: atTop
        ? honestyTextResolved.axisEndsAt(formatted)
        : honestyTextResolved.axisStartsAt(formatted),
      description: honestyTextResolved.axisDescription(formatted),
    };
  }, [yAxisSlot, areas, quality, data, bands, honestyTextResolved, isExpanded, isStacked]);

  const honesty = useMemo<HonestyPlan>(
    () => ({
      text: honestyTextResolved,
      partial,
      bands,
      gaps: gapList,
      gapLabel: (typeof gaps === "object" ? gaps.label : undefined) ?? honestyTextResolved.noDataLabel,
      axis,
      sampleSizes,
    }),
    [honestyTextResolved, partial, bands, gapList, gaps, axis, sampleSizes],
  );

  const qualityIssues = [...quality.issues, ...bands.flatMap((band) => band.issues)].join("\n");
  useEffect(() => {
    if (qualityIssues) reportDataQualityIssues("AreaChart", qualityIssues.split("\n"));
  }, [qualityIssues]);

  // The key and summary name what the app claimed; the partial period has its own entry.
  const keySummary = useMemo(
    () => summarizeDataQuality(Object.values(claimed.points)),
    [claimed],
  );

  const honestyEntries = useMemo((): HonestyKeyEntry[] => {
    const text = honestyTextResolved;
    const entries: HonestyKeyEntry[] = [];
    if (partial) entries.push({ kind: "partial", label: partial.label, description: partial.note });
    for (const band of bands) {
      if (!band.runs.length) continue;
      entries.push({
        kind: "band",
        label: band.label,
        description: text.intervalDescription,
        color: band.color
          ? config[band.color]
            ? `var(${colorVar(band.color)})`
            : band.color
          : band.dataKey
            ? `var(${colorVar(band.dataKey)})`
            : undefined,
      });
    }
    if (gapList.length) {
      entries.push({ kind: "gap", label: honesty.gapLabel, description: text.noDataDescription });
    }
    if (axis.truncatedAt !== null && yAxisSlot.truncationNotice !== "off") {
      entries.push({ kind: "axis", label: axis.label, description: axis.description });
    }
    const labelled = areas.filter((area) => sampleSizes[area.dataKey]);
    if (labelled.some((area) => area.sampleSizeDisplay === "label")) {
      entries.push({
        kind: "sample",
        label: text.sampleSizeLabel,
        description: text.sampleSizeDescription,
      });
    }
    const lowMins = labelled.flatMap((area) =>
      sampleSizes[area.dataKey].some((n) => isLowSample(n, area.minSampleSize))
        ? [area.minSampleSize as number]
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
  }, [honestyTextResolved, partial, bands, config, gapList, honesty.gapLabel, axis, yAxisSlot, areas, sampleSizes]);

  const honestyAria = honestyEntries
    .filter((entry) => entry.kind !== "sample")
    .map((entry) =>
      entry.kind === "partial" && partial
        ? ` ${entry.label} from ${String(data[partial.start]?.[xCategoryKey] ?? "")}.`
        : entry.kind === "gap"
          ? ` ${entry.label}: ${gapList
              .map((gap) => {
                const first = String(data[gap.start]?.[xCategoryKey] ?? "");
                const last = String(data[gap.end]?.[xCategoryKey] ?? "");
                return gap.start === gap.end ? first : `${first} to ${last}`;
              })
              .join(", ")}.`
          : entry.kind === "axis"
            ? ` ${entry.description}`
            : ` ${entry.label}.`,
    )
    .join("");

  const defaultAriaLabel = `Area chart with ${seriesKeys.join(", ") || "no series"} over ${String(xDataKey ?? "categories")}.${dataQualityAriaSummary(keySummary, statusText)}${honestyAria}`;

  const clickableKeys = useMemo(
    () => new Set(areas.filter((area) => area.isClickable).map((area) => area.dataKey)),
    [areas],
  );

  useEffect(() => {
    liveRef.current.handlers = {
      onBrushChange: brushSlot.onChange,
      onSelectionChange,
      clickableKeys,
      selectedDataKey,
      brushFormatLabel: brushSlot.formatLabel,
      seriesKeys,
      enableHoverHighlight,
      enableHoverReveal,
      onZoomChange: zoomSlot.onChange,
    };
    liveRef.current.dataLength = data.length;
  });

  const toggleSelection = useCallback(
    (key: string) => {
      const next = liveRef.current.handlers.selectedDataKey === key ? null : key;

      if (next !== null && liveRef.current.hoveredKey !== null) {
        const previous = liveRef.current.hoveredKey;
        liveRef.current.hoveredKey = null;
        setHoveredDataKey(null);
        echartsRef.current?.dispatchAction({
          type: "downplay",
          seriesIndex: liveRef.current.handlers.seriesKeys.indexOf(previous),
        });
      }
      setSelectedDataKey(next);
      liveRef.current.handlers.onSelectionChange?.(next);
    },
    [],
  );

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

    const categories = data.map((row) => String(row[xCategoryKey]));
    liveRef.current.categories = categories;

    const revealSink: Record<string, unknown[]> = {};

    const ctx: OptionBuildContext = {
      data,
      config,
      areas,
      seriesKeys,
      curveType,
      isStacked,
      isExpanded,
      selectedDataKey,
      hasSelection,
      showGrid,
      xAxisSlot,
      yAxisSlot,
      tooltipSlot,
      legendSlot,
      isLoading,
      loadingData,
      showBrush,
      brushHeight,
      enableHoverHighlight,
      enableHoverReveal,
      revealIndex: liveRef.current.revealIndex,
      resolved,
      quality: quality.points,
      claimedQuality: claimed.points,
      statusText,
      honesty,
      rendererSize: {
        width: echartsRef.current?.getWidth() ?? mountRef.current?.clientWidth ?? 0,
        height: echartsRef.current?.getHeight() ?? mountRef.current?.clientHeight ?? 0,
      },
      grainTime: liveRef.current.grainTime,
      grainSink: (liveRef.current.grainSink = new Map()),
      categories,
      brushRange: liveRef.current.brushRange,
      getHoveredKey: () => liveRef.current.hoveredKey,
      revealSink,
    };

    liveRef.current.plottedTops = computePlottedTops(ctx);

    const { grid, brushBottom } = buildChartLayout(ctx);
    liveRef.current.brushGeom = showBrush ? { bottom: brushBottom, height: brushHeight } : null;

    const { xAxis, yAxis } = buildMainAxes(ctx);

    if (isLoading) return buildLoadingOption(ctx, { grid, xAxis, yAxis });

    const brush = showBrush ? buildBrushOption(ctx, brushBottom) : null;
    const reference = buildReferenceSeries({
      refs: references,
      resolved,
      valueAxes: { x: false, y: true },
    });

    const series = [
      ...buildAreaSeries(ctx),
      ...buildHonestySeries(ctx),
      ...(reference ? [reference] : []),
      ...(yAxisSlot.dataKey && !isExpanded ? [axisRangeSeries(data, yAxisSlot.dataKey)] : []),
      ...(brush?.miniSeries ?? []),
    ];

    // Zoom shares the brush's window: it replaces the brush's own inside
    // zoom, or stands alone without a brush.
    const insideZoom = zoomSlot.present
      ? buildInsideZoom({ zoom: zoomSlot, range: liveRef.current.brushRange })
      : null;
    const dataZoom = brush
      ? insideZoom
        ? [brush.dataZoom[0], insideZoom]
        : brush.dataZoom
      : insideZoom
        ? [insideZoom]
        : undefined;

    if (enableHoverReveal) liveRef.current.revealValues = revealSink;

    liveRef.current.seriesKeyByIndex = series.map((s) => {
      const id = String(s.id ?? "");
      return id && !id.startsWith("__") ? id : undefined;
    });

    const companionIdsByKey = new Map<string, string[]>();
    for (const area of areas) {
      const ids: string[] = [];
      if (area.enableBufferLine && data.length >= 2) {
        ids.push(`${BUFFER_PREFIX}${area.dataKey}`, `${BUFFERFILL_PREFIX}${area.dataKey}`);
      }
      if (enableHoverReveal) ids.push(`${REVEAL_PREFIX}${area.dataKey}`);
      if (honesty.partial && !enableHoverReveal) {
        ids.push(`${CLOSED_FILL_PREFIX}${area.dataKey}`, `${PARTIAL_FILL_PREFIX}${area.dataKey}`);
      }
      for (const entry of series) {
        const id = String(entry.id ?? "");
        if (qualitySeriesOwner(id) === area.dataKey) ids.push(id);
      }
      if (ids.length) companionIdsByKey.set(area.dataKey, ids);
    }
    liveRef.current.companionIdsByKey = companionIdsByKey;

    return {
      animation: false,
      grid: brush ? [grid, brush.miniGrid] : grid,
      xAxis: brush ? [xAxis, brush.miniXAxis] : xAxis,
      yAxis: brush ? [yAxis, brush.miniYAxis] : yAxis,
      tooltip: buildTooltipOption(ctx),
      dataZoom,
      series,
    };
  }, [
    references,
    zoomSlot,
    data,
    config,
    areas,
    seriesKeys,
    xCategoryKey,
    curveType,
    isStacked,
    isExpanded,
    selectedDataKey,
    hasSelection,
    showGrid,
    xAxisSlot,
    yAxisSlot,
    tooltipSlot,
    legendSlot,
    isLoading,
    loadingData,
    showBrush,
    brushHeight,
    enableHoverHighlight,
    enableHoverReveal,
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

    chart.on("click", (params) => {
      const { clickableKeys: clickable, seriesKeys: keys } = liveRef.current.handlers;
      const p = params as {
        seriesId?: string;
        seriesIndex?: number;
        event?: { offsetX?: number; offsetY?: number };
      };

      let id =
        p.seriesId ??
        (typeof p.seriesIndex === "number" ? liveRef.current.seriesKeyByIndex[p.seriesIndex] : undefined);

      if (typeof p.event?.offsetX === "number" && typeof p.event?.offsetY === "number") {
        const resolved = resolveAreaAtPixel(
          chart,
          liveRef.current.plottedTops,
          keys,
          p.event.offsetX,
          p.event.offsetY,
        );
        if (resolved) id = resolved;
      }
      if (typeof id === "string" && clickable.has(id)) toggleSelection(id);
    });

    const applyHoverKey = (key: string | null) => {
      if (liveRef.current.hoveredKey === key) return;
      const previous = liveRef.current.hoveredKey;
      liveRef.current.hoveredKey = key;
      setHoveredDataKey(key);

      if (previous) {
        chart.dispatchAction({ type: "downplay", seriesId: previous });
        for (const id of liveRef.current.companionIdsByKey.get(previous) ?? [])
          chart.dispatchAction({ type: "downplay", seriesId: id });
      }
      if (key) {
        chart.dispatchAction({ type: "highlight", seriesId: key });
        for (const id of liveRef.current.companionIdsByKey.get(key) ?? [])
          chart.dispatchAction({ type: "highlight", seriesId: id });
      }

      const patch = runFocusPatch(
        liveRef.current.companionIdsByKey,
        key,
        (dataKey) => getOpacity(liveRef.current.handlers.selectedDataKey, dataKey).stroke,
      );
      if (patch.length) chart.setOption({ series: patch }, { silent: true, lazyUpdate: true });
    };

    const pushReveal = (idx: number | null) => {
      const keys = liveRef.current.handlers.seriesKeys;
      const on = idx !== null;
      const runIds = Object.keys(liveRef.current.revealValues).filter(isQualityRunId);
      chart.setOption(
        {
          series: [
            ...runIds.map((id) => ({
              id,
              data: on
                ? sliceToNull(liveRef.current.revealValues[id], idx)
                : liveRef.current.revealValues[id],
            })),
            ...keys.flatMap((key) => [
            {
              id: key,
              data: on
                ? sliceToNull(liveRef.current.revealValues[key] ?? [], idx)
                : (liveRef.current.revealValues[key] ?? []),
            },
            {
              id: `${REVEAL_PREFIX}${key}`,

              data: on
                ? sliceFrom(liveRef.current.revealValues[key] ?? [], idx)
                : (liveRef.current.revealValues[key] ?? []),
              lineStyle: { opacity: on ? 0.3 : 0 },
            },
          ]),
          ],
        },

        { silent: true },
      );

      for (const key of keys) {
        chart.dispatchAction(
          on
            ? { type: "highlight", seriesId: key, dataIndex: idx as number }
            : { type: "downplay", seriesId: key },
        );
      }
    };
    const applyReveal = (event: { offsetX?: number; offsetY?: number }) => {
      const len = liveRef.current.dataLength;
      if (len < 1) return;
      const x = event.offsetX ?? -1;
      const y = event.offsetY ?? -1;
      if (!chart.containPixel({ gridIndex: 0 }, [x, y])) {
        clearReveal();
        return;
      }
      const raw = chart.convertFromPixel({ gridIndex: 0 }, [x, y])[0];
      const idx = Math.max(0, Math.min(len - 1, Math.round(raw)));
      if (idx === liveRef.current.revealIndex) return;
      liveRef.current.revealIndex = idx;
      pushReveal(idx);
    };
    const clearReveal = () => {
      if (liveRef.current.revealIndex === null) return;
      liveRef.current.revealIndex = null;
      pushReveal(null);
    };

    const zrHover = chart.getZr();
    const onZrHoverMove = (event: { offsetX?: number; offsetY?: number }) => {

      if (liveRef.current.handlers.enableHoverReveal) {
        applyReveal(event);
        return;
      }
      if (!liveRef.current.handlers.enableHoverHighlight) return;

      if (liveRef.current.handlers.selectedDataKey !== null) return;
      applyHoverKey(
        resolveAreaAtPixel(
          chart,
          liveRef.current.plottedTops,
          liveRef.current.handlers.seriesKeys,
          event.offsetX ?? -1,
          event.offsetY ?? -1,
        ),
      );
    };
    const onZrHoverOut = () => {
      if (liveRef.current.handlers.enableHoverReveal) clearReveal();
      else if (liveRef.current.handlers.enableHoverHighlight) applyHoverKey(null);
    };
    zrHover.on("mousemove", onZrHoverMove);
    zrHover.on("globalout", onZrHoverOut);

    chart.on("mouseover", (params) => {
      const { enableHoverHighlight: hoverOn, enableHoverReveal: revealOn } = liveRef.current.handlers;
      if (!hoverOn || revealOn) return;

      if (liveRef.current.handlers.selectedDataKey !== null) return;
      const p = params as { seriesIndex?: number; componentType?: string };
      if (p.componentType !== "series" || typeof p.seriesIndex !== "number") return;
      const key = liveRef.current.seriesKeyByIndex[p.seriesIndex];
      if (!key || key.startsWith("__")) return;
      if (key !== liveRef.current.hoveredKey) {
        chart.dispatchAction({ type: "downplay", seriesIndex: p.seriesIndex });
        if (liveRef.current.hoveredKey) {
          chart.dispatchAction({ type: "highlight", seriesId: liveRef.current.hoveredKey });
        }
      }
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
          categoryAxis: () => "x",
        })
      : null;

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
      zrHover.off("mousemove", onZrHoverMove);
      zrHover.off("globalout", onZrHoverOut);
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
      const option = buildOption();
      const merged = withChartFont(chartOptions ? { ...option, ...chartOptions } : option, container);
      Object.assign(merged, {
        animation: withEntrance,
        animationDuration: REVEAL_DURATION,
        animationDurationUpdate: 0,
      });

      chart.setOption(merged as EChartsOption, { notMerge: true });

      syncBrushOverlayNow();
    };

    if (isLoading) liveRef.current.hasRevealed = false;
    const shouldReveal = !liveRef.current.hasRevealed && !isLoading;
    if (shouldReveal) liveRef.current.hasRevealed = true;
    const revealEnabled =
      animation && shouldReveal && effectiveAnimation !== "none" && !shouldReduceMotion;
    if (revealEnabled) liveRef.current.revealEndsAt = performance.now() + REVEAL_DURATION;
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
    syncBrushOverlayNow,
  ]);

  // Grainient fills share one WebGL context, held while any area uses one.
  const usesGrainient = areas.some((area) => area.variant === "grainient");
  const grainDrifts =
    !shouldReduceMotion &&
    !isLoading &&
    areas.some((area) => area.variant === "grainient" && area.grainient?.animate);

  useEffect(() => {
    if (!usesGrainient) return;
    return retainGrainientRenderer();
  }, [usesGrainient]);

  useEffect(() => {
    if (!grainDrifts) return;
    const chart = echartsRef.current;
    const mount = mountRef.current;
    if (!chart || !mount) return;

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    observer.observe(mount);

    // About 20 repaints a second is plenty for a slow drift, and keeps the
    // chart's own hover and tooltip work responsive.
    const FRAME_MS = 50;
    const startedAt = performance.now() - liveRef.current.grainTime * 1000;
    let last = 0;
    let frame = requestAnimationFrame(function tick(now) {
      frame = requestAnimationFrame(tick);
      if (!visible || document.hidden || now - last < FRAME_MS) return;
      if (chart.isDisposed()) return;
      last = now;
      const time = (now - startedAt) / 1000;
      liveRef.current.grainTime = time;
      const size = { width: chart.getWidth(), height: chart.getHeight() };
      const patch: { id: string; areaStyle: { color: ImagePatternObject } }[] = [];
      for (const [id, entry] of liveRef.current.grainSink) {
        if (!entry.options.animate) continue;
        const color = grainientPattern(entry, size, time);
        if (color) patch.push({ id, areaStyle: { color } });
      }
      if (patch.length) chart.setOption({ series: patch }, { silent: true, lazyUpdate: true });
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [grainDrifts, areas]);

  useEffect(() => {
    const chart = echartsRef.current;
    if (!chart || isLoading || shouldReduceMotion) return;
    const animatedKeys = areas
      .filter(
        (area) =>
          area.strokeVariant === "animated-dashed" && !area.enableBufferLine && !area.quality,
      )
      .map((area) => area.dataKey);
    if (animatedKeys.length === 0 || hasSelection) return;

    let raf = 0;
    let delayTimer: ReturnType<typeof setTimeout> | undefined;
    const begin = () => {
      const loopStart = performance.now();
      const tick = (now: number) => {
        const offset = -(((now - loopStart) / 1000) % 1) * 6; 
        chart.setOption(
          { series: animatedKeys.map((id) => ({ id, lineStyle: { dashOffset: offset } })) },
          { silent: true, lazyUpdate: true },
        );
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const delay = Math.max(0, liveRef.current.revealEndsAt - performance.now());
    if (delay > 0) delayTimer = setTimeout(begin, delay + 50);
    else begin();

    return () => {
      if (delayTimer !== undefined) clearTimeout(delayTimer);
      cancelAnimationFrame(raf);
    };
  }, [areas, hasSelection, isLoading, shouldReduceMotion]);

  useEffect(() => {
    const chart = echartsRef.current;
    if (!chart || !isLoading || shouldReduceMotion) return;

    let raf = 0;
    let lastPhase = 0;
    let pass = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const phase = ((((now - start) / LOADING_ANIMATION_DURATION) % 1) + 1) % 1;

      if (phase < lastPhase) liveRef.current.loadingRows = getLoadingData(loadingPoints, ++pass);
      lastPhase = phase;

      const foreground = liveRef.current.resolved?.tokens.foreground ?? "rgba(120, 120, 120, 1)";

      const w = chart.getWidth();
      const h = chart.getHeight();
      if (!w || !h) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const maxT = (w + h) / (2 * w);
      const center = phase * (maxT + 2 * LOADING_SHIMMER_BAND) - LOADING_SHIMMER_BAND;
      const clip = (peak: number) =>
        new echarts.graphic.LinearGradient(
          0,
          0,
          w,
          w,
          shimmerWindowStops(center, foreground, peak),
          true,
        );
      chart.setOption(
        {
          series: [
            {
              id: "__loading",
              data: loadingData(),
              lineStyle: { color: clip(LOADING_STROKE_OPACITY), width: 1 },
              areaStyle: { color: clip(LOADING_SHIMMER_MAX_OPACITY) },
            },
          ],
        },
        { silent: true, lazyUpdate: true },
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLoading, loadingPoints, loadingData, shouldReduceMotion]);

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
      mark="line"
      text={statusText}
      extra={honestyEntries.length ? <HonestyKeyItems entries={honestyEntries} /> : undefined}
    />
  );

  return (
    <div
      ref={containerRef}
      data-hui-chart="area-chart" data-chart={chartId}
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
          hoveredKey={hoveredDataKey}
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

AreaChart.Area = Area;
AreaChart.Dot = Dot;
AreaChart.ActiveDot = ActiveDot;
AreaChart.XAxis = XAxis;
AreaChart.YAxis = YAxis;
AreaChart.Grid = Grid;
AreaChart.Tooltip = Tooltip;
AreaChart.Legend = Legend;
AreaChart.Brush = Brush;
AreaChart.Zoom = Zoom;
AreaChart.ReferenceLine = ReferenceLine;
AreaChart.ReferenceArea = ReferenceArea;
AreaChart.ReferenceDot = ReferenceDot;
AreaChart.PartialPeriod = PartialPeriod;
AreaChart.Band = Band;
