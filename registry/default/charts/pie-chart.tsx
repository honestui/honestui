"use client";

import {
  ChartCanvas,
  ChartIcons,
  resolveTooltipPosition,
  roundnessClass,
  tooltipIndicatorHtml,
  tooltipRow,
  tooltipVariantClass,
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
  buildChartCss,
  observeChartTheme,
  getColorsCount,
  resolveColors,
  withAlpha,
  type ChartConfig,
  type ResolvedColors,
  withChartFont,
} from "@/registry/default/ui/charts/chart";
import { TooltipComponent, type TooltipComponentOption } from "echarts/components";
import {
  dataQualityAriaSummary,
  dataQualityKeys,
  DataStatusKey,
  readSeriesQuality,
  reportDataQualityIssues,
  resolveDataStatusText,
  statusDetailText,
  statusFillStyles,
  statusNotesHtml,
  summarizeDataQuality,
  type DataStatus,
  type DataStatusText,
  type PointQuality,
  type ResolvedDataStatusText,
  type StatusItemStyle,
} from "@/registry/default/ui/charts/data-quality";
import { LegendOverlay, type LegendVariant } from "@/registry/default/ui/charts/legend";
import { PieChart as PieChartModule, type PieSeriesOption } from "echarts/charts";
import { motion, useReducedMotion } from "motion/react";
import { CanvasRenderer } from "echarts/renderers";
import type { ComposeOption } from "echarts/core";
import * as echarts from "echarts/core";

export type { ChartConfig, LegendVariant, TooltipPosition, TooltipRoundness, TooltipVariant };

echarts.use([PieChartModule, TooltipComponent, CanvasRenderer]);

type EChartsInstance = ReturnType<typeof echarts.init>;

type EChartsOption = ComposeOption<PieSeriesOption | TooltipComponentOption>;

type PieItemStyle = {
  color: StatusItemStyle["color"];
  opacity: number;
  borderRadius: number;
  borderColor?: string;
  borderWidth?: number;
  borderType?: [number, number];
};

const REVEAL_DURATION = 1000; 

const LOADING_ANIMATION_DURATION = 2000; 
const LOADING_SECTORS = 5; 

const DEFAULT_INNER_RADIUS: number | string = 0;
const DEFAULT_OUTER_RADIUS: number | string = "80%";
const DEFAULT_CORNER_RADIUS = 0;
const DEFAULT_PADDING_ANGLE = 0;
const DEFAULT_START_ANGLE = 0;
const DEFAULT_END_ANGLE = 360;

const FALLBACK_COLOR = "rgba(120, 120, 120, 1)";

const OVERLAP_BORDER_WIDTH = 5;

const SELECTED_OFFSET = 12;

const DIMMED_OPACITY = 0.15;

function gapBorderWidth(paddingAngle: number): number {
  return Math.max(paddingAngle, 0);
}

function sectorBorder(
  paddingAngle: number,
  background: string,
): { borderColor: string; borderWidth: number } | null {
  if (paddingAngle < 0) return { borderColor: background, borderWidth: OVERLAP_BORDER_WIDTH };
  const width = gapBorderWidth(paddingAngle);
  if (width > 0) return { borderColor: background, borderWidth: width };
  return null;
}

const LOADING_BASE_OPACITY = 0.15; 
const LOADING_PEAK_OPACITY = 0.5; 
const LOADING_SHIMMER_BAND = 0.28; 
const LOADING_SHIMMER_FEATHER = 0.22; 

export type PieVariant = "gradient";

export type LabelPosition = "inside" | "outside";

export type BackgroundVariant =
  | "dots"
  | "grid"
  | "cross-hatch"
  | "diagonal-lines"
  | "plus"
  | "falling-triangles"
  | "4-pointed-star"
  | "tiny-checkers"
  | "overlapping-circles"
  | "wiggle-lines"
  | "bubbles";

export interface PieChartProps<TData extends Record<string, unknown>> {
  data: TData[]; 
  config: ChartConfig; 
  dataKey: keyof TData & string; 
  nameKey: keyof TData & string; 
  className?: string; 

  animation?: boolean;
  defaultSelectedSector?: string | null; 
  selectedSector?: string | null; 
  onSelectionChange?: (selection: { dataKey: string; value: number } | null) => void; 
  isLoading?: boolean; 
  ariaLabel?: string;
  statusKey?: keyof TData & string; 
  lowerKey?: keyof TData & string; 
  upperKey?: keyof TData & string; 
  dataStatusText?: DataStatusText; 
  chartOptions?: Record<string, unknown>; 
  children?: ReactNode; 
}

export interface PieProps {
  variant?: PieVariant; 
  innerRadius?: number | string; 
  outerRadius?: number | string; 
  cornerRadius?: number; 
  paddingAngle?: number; 
  startAngle?: number; 
  endAngle?: number; 
  isClickable?: boolean; 
  children?: ReactNode; 
}

const Pie: FC<PieProps> = () => null;

export interface LabelProps {
  dataKey?: string; 
  position?: LabelPosition; 
}

const Label: FC<LabelProps> = () => null;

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

export interface BackgroundProps {
  variant?: BackgroundVariant; 
}

const Background: FC<BackgroundProps> = () => null;

export interface CenterProps {
  label?: ReactNode; 
  value?: ReactNode; 
  valueFormatter?: (value: number) => string; 
  followHover?: boolean; 
  className?: string; 
}

const Center: FC<CenterProps> = () => null;

type PieSlot = {
  variant: PieVariant;
  innerRadius: number | string;
  outerRadius: number | string;
  cornerRadius: number;
  paddingAngle: number;
  startAngle: number;
  endAngle: number;
  isClickable: boolean;
  labelDataKey: string | null; 
  labelPosition: LabelPosition; 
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
type BackgroundSlot = { present: boolean; variant: BackgroundVariant };
type CenterSlot = { present: boolean } & CenterProps;

type CollectedConfig = {
  pie: PieSlot | null;
  tooltip: TooltipSlot;
  legend: LegendSlot;
  background: BackgroundSlot;
  center: CenterSlot;
};

function collectConfig(children: ReactNode): CollectedConfig {
  let pie: PieSlot | null = null;
  let tooltip: TooltipSlot = {
    present: false,
    variant: "default",
    roundness: "lg",
    position: "variable",
  };

  let legend: LegendSlot = {
    present: false,
    variant: "rounded-square",
    align: "center",
    verticalAlign: "bottom",
    isClickable: false,
  };
  let background: BackgroundSlot = { present: false, variant: "dots" };
  let center: CenterSlot = { present: false };

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const type = child.type;

    if (type === Pie) {
      const props = child.props as PieProps;

      let labelDataKey: string | null = null;
      let labelPosition: LabelPosition = "inside";
      Children.forEach(props.children, (labelChild) => {
        if (!isValidElement(labelChild) || labelChild.type !== Label) return;
        const labelProps = labelChild.props as LabelProps;
        labelDataKey = labelProps.dataKey ?? "";
        labelPosition = labelProps.position ?? "inside";
      });
      pie = {
        variant: props.variant ?? "gradient",
        innerRadius: props.innerRadius ?? DEFAULT_INNER_RADIUS,
        outerRadius: props.outerRadius ?? DEFAULT_OUTER_RADIUS,
        cornerRadius: props.cornerRadius ?? DEFAULT_CORNER_RADIUS,
        paddingAngle: props.paddingAngle ?? DEFAULT_PADDING_ANGLE,
        startAngle: props.startAngle ?? DEFAULT_START_ANGLE,
        endAngle: props.endAngle ?? DEFAULT_END_ANGLE,
        isClickable: props.isClickable ?? false,
        labelDataKey,
        labelPosition,
      };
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
        align: props.align ?? "center",
        verticalAlign: props.verticalAlign ?? "bottom",
        isClickable: props.isClickable ?? false,
      };
    } else if (type === Background) {
      const props = child.props as BackgroundProps;
      background = { present: true, variant: props.variant ?? "dots" };
    } else if (type === Center) {
      center = { present: true, ...(child.props as CenterProps) };
    }
  });

  return { pie, tooltip, legend, background, center };
}

function sectorLabel(config: ChartConfig, name: string): string {
  const label = config[name]?.label;
  return typeof label === "string" ? label : name;
}

function sectorPaint(slots: string[]): string | echarts.graphic.LinearGradient {
  if (slots.length <= 1) return slots[0] ?? FALLBACK_COLOR;
  const stops = slots.map((color, i) => ({ offset: i / (slots.length - 1), color }));
  return new echarts.graphic.LinearGradient(0, 0, 1, 1, stops);
}

function loadingSectorAlpha(pos: number, center: number): number {
  const raw = Math.abs(pos - center);
  const dist = Math.min(raw, 1 - raw); 
  const half = LOADING_SHIMMER_BAND;
  const feather = LOADING_SHIMMER_FEATHER;

  if (dist >= half) return LOADING_BASE_OPACITY;
  if (dist <= half - feather) return LOADING_PEAK_OPACITY;

  const t = 1 - (dist - (half - feather)) / feather;
  const eased = Math.sin((t * Math.PI) / 2);
  return LOADING_BASE_OPACITY + (LOADING_PEAK_OPACITY - LOADING_BASE_OPACITY) * eased;
}

type PatternProps = { id: string };

const BACKGROUND_PATTERNS: Record<BackgroundVariant, FC<PatternProps>> = {
  dots: ({ id }) => (
    <pattern id={id} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle className="text-border" cx="2" cy="2" r="1" fill="currentColor" />
    </pattern>
  ),
  grid: ({ id }) => (
    <pattern id={id} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <path
        className="text-border"
        d="M 20 0 L 0 0 0 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </pattern>
  ),
  "cross-hatch": ({ id }) => (
    <pattern id={id} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <path
        className="text-border/60 dark:text-border/50"
        d="M 0 0 L 20 20 M 20 0 L 0 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </pattern>
  ),
  "diagonal-lines": ({ id }) => (
    <pattern
      id={id}
      x="0"
      y="0"
      width="6"
      height="6"
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <line
        className="text-border"
        x1="0"
        y1="0"
        x2="0"
        y2="6"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </pattern>
  ),
  plus: ({ id }) => (
    <pattern id={id} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
      <path
        className="text-border"
        d="M 8 4 L 8 12 M 4 8 L 12 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
      />
    </pattern>
  ),
  "falling-triangles": ({ id }) => (
    <pattern id={id} x="0" y="0" width="18" height="36" patternUnits="userSpaceOnUse">
      <path
        className="text-border"
        d="M2 6h12L8 18 2 6zm18 36h12l-6 12-6-12z"
        transform="scale(0.5)"
        fill="currentColor"
        fillOpacity="0.4"
      />
    </pattern>
  ),
  "4-pointed-star": ({ id }) => (
    <pattern id={id} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
      <polygon
        className="text-border"
        fillRule="evenodd"
        points="5 3 8 4 5 5 4 8 3 5 0 4 3 3 4 0 5 3"
        fill="currentColor"
        fillOpacity="0.4"
      />
    </pattern>
  ),
  "tiny-checkers": ({ id }) => (
    <pattern id={id} x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
      <path
        className="text-border"
        fillRule="evenodd"
        d="M0 0h4v4H0V0zm4 4h4v4H4V4z"
        fill="currentColor"
        fillOpacity="0.2"
      />
    </pattern>
  ),
  "overlapping-circles": ({ id }) => (
    <pattern id={id} x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
      <path
        className="text-border"
        fillRule="evenodd"
        d="M25 25c0-2.762 2.238-5 5-5s5 2.238 5 5-2.238 5-5 5c0 2.762-2.238 5-5 5s-5-2.238-5-5 2.238-5 5-5zM5 5c0-2.762 2.238-5 5-5s5 2.238 5 5-2.238 5-5 5c0 2.762-2.238 5-5 5S0 12.762 0 10s2.238-5 5-5zm5 4c2.209 0 4-1.791 4-4s-1.791-4-4-4-4 1.791-4 4 1.791 4 4 4zm20 20c2.209 0 4-1.791 4-4s-1.791-4-4-4-4 1.791-4 4 1.791 4 4 4z"
        fill="currentColor"
        fillOpacity="0.4"
      />
    </pattern>
  ),
  "wiggle-lines": ({ id }) => (
    <pattern
      id={id}
      x="0"
      y="0"
      width="52"
      height="26"
      patternUnits="userSpaceOnUse"
      patternTransform="scale(0.6)"
    >
      <path
        className="text-border"
        d="M10 10c0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6h2c0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4 3.314 0 6 2.686 6 6 0 2.21 1.79 4 4 4v2c-3.314 0-6-2.686-6-6 0-2.21-1.79-4-4-4-3.314 0-6-2.686-6-6zm25.464-1.95l8.486 8.486-1.414 1.414-8.486-8.486 1.414-1.414z"
        fill="currentColor"
        fillOpacity="0.4"
      />
    </pattern>
  ),
  bubbles: ({ id }) => (
    <pattern
      id={id}
      x="0"
      y="0"
      width="100"
      height="100"
      patternUnits="userSpaceOnUse"
      patternTransform="scale(0.6667)"
    >
      <path
        className="text-border"
        d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z"
        fill="currentColor"
        fillOpacity="0.4"
        fillRule="evenodd"
      />
    </pattern>
  ),
};

function BackgroundLayer({ variant }: { variant: BackgroundVariant }) {
  const baseId = useId().replace(/:/g, "");
  const patternId = `${baseId}-bg-${variant}`;
  const maskId = `${baseId}-bg-edge-fade`;
  const filterId = `${baseId}-bg-blur`;
  const PatternComponent = BACKGROUND_PATTERNS[variant];

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
      preserveAspectRatio="none"
    >
      <defs>
        <PatternComponent id={patternId} />

        <filter id={filterId}>
          <feGaussianBlur stdDeviation="25" />
        </filter>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <rect x="8%" y="20%" width="85%" height="60%" fill="white" filter={`url(#${filterId})`} />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} mask={`url(#${maskId})`} />
    </svg>
  );
}

type OptionBuildContext = {
  data: Record<string, unknown>[];
  config: ChartConfig;
  nameKey: string;
  dataKey: string;
  pie: PieSlot | null;
  selectedSector: string | null;
  tooltipSlot: TooltipSlot;
  legendSlot: LegendSlot;
  isLoading: boolean;
  resolved: ResolvedColors;
  points: PointQuality[] | null; 
  statusText: ResolvedDataStatusText;
};

function pieCenterY(legendSlot: LegendSlot): string {
  if (!legendSlot.present) return "50%";
  if (legendSlot.verticalAlign === "bottom") return "45%";
  if (legendSlot.verticalAlign === "top") return "55%";
  return "50%";
}

function createTooltipFormatter(ctx: OptionBuildContext) {
  const { config, selectedSector, tooltipSlot, points, statusText } = ctx;

  return (params: unknown): string => {
    const p = (Array.isArray(params) ? params[0] : params) as {
      name?: string;
      value?: number | string;
      seriesId?: string;
      dataIndex?: number;
    } | null;

    if (!p || String(p.seriesId ?? "").startsWith("__")) return "";

    const name = String(p.name ?? "");
    const item = config[name];
    const colorsCount = item ? getColorsCount(item) : 1;
    const labelText = typeof item?.label === "string" ? item.label : name;
    const value = typeof p.value === "number" ? p.value.toLocaleString() : String(p.value ?? "");
    const dimmed = selectedSector != null && selectedSector !== name ? " opacity-30" : "";

    const point = typeof p.dataIndex === "number" ? points?.[p.dataIndex] : undefined;
    const row = tooltipRow({
      indicatorHtml: tooltipIndicatorHtml(name, colorsCount, item?.icon),
      labelText,
      valueText: value,
      dimmed,
      detailText: point
        ? statusDetailText(point, statusText, (bound) => bound.toLocaleString())
        : undefined,
    });
    const notes = statusNotesHtml(
      new Set<DataStatus>(point?.status ? [point.status] : []),
      statusText,
    );

    return `<div data-slot="chart-tooltip" class="grid min-w-[min(8rem,100%)] max-w-[min(20rem,90vw)] grid-cols-1 items-start gap-1.5 whitespace-normal border border-border px-3.5 py-3 text-xs shadow-[var(--hui-shadow-overlay,0_4px_16px_#0002)] [overflow-wrap:anywhere] ${roundnessClass[tooltipSlot.roundness]} ${tooltipVariantClass[tooltipSlot.variant]}">
      <div class="grid gap-1.5">${row}${notes}</div>
    </div>`;
  };
}

function buildTooltipOption(ctx: OptionBuildContext): TooltipComponentOption {
  const { tooltipSlot, isLoading } = ctx;

  return {
    show: tooltipSlot.present && !isLoading,
    trigger: "item",
    confine: true,
    backgroundColor: "transparent",
    borderWidth: 0,
    padding: 0,
    extraCssText: "box-shadow:none;",
    position: resolveTooltipPosition(tooltipSlot.position),
    formatter: createTooltipFormatter(ctx),
  };
}

function buildPieSeries(ctx: OptionBuildContext): PieSeriesOption[] {
  const { data, config, nameKey, dataKey, pie, selectedSector, legendSlot, resolved } = ctx;
  if (!pie) return [];
  const { tokens } = resolved;
  const hasSelection = selectedSector !== null;

  const border = sectorBorder(pie.paddingAngle, tokens.background);

  const showLabel = pie.labelDataKey !== null;
  const isOutside = pie.labelPosition === "outside";

  const sectors = data.map((row, index) => {
    const name = String(row[nameKey]);
    const slots = resolved.series[name] ?? [FALLBACK_COLOR];

    const isSelected = pie.isClickable && selectedSector === name;
    const isDimmed = pie.isClickable && hasSelection && selectedSector !== name;

    const itemStyle: PieItemStyle = {
      color: sectorPaint(slots),
      opacity: isDimmed ? DIMMED_OPACITY : 1,
      borderRadius: pie.cornerRadius,
    };

    if (border) {
      itemStyle.borderColor = border.borderColor;
      itemStyle.borderWidth = border.borderWidth;
    }

    const point = ctx.points?.[index];
    if (!point) {
      return { name, value: Number(row[dataKey]) || 0, itemStyle, selected: isSelected };
    }

    // Fill carries data status on a sector, the same way it does on a bar.
    const statusStyle = point.status ? statusFillStyles(slots[0])[point.status] : undefined;
    return {
      name,
      value: point.value ?? undefined,
      itemStyle: { ...itemStyle, ...statusStyle },
      selected: isSelected,
      // An inside label is set in the background colour, which a patterned or empty
      // sector lacks, so it gets a plate to stay readable over the pattern.
      ...(statusStyle && !isOutside
        ? {
            label: {
              color: tokens.foreground,
              backgroundColor: tokens.background,
              padding: [2, 4],
              borderRadius: 2,
            },
          }
        : {}),
    };
  });

  const explicitKey = pie.labelDataKey ? pie.labelDataKey : null;
  const labelFormatter = (labelParams: { dataIndex: number; name?: string; value?: unknown }) => {
    if (explicitKey) return String(data[labelParams.dataIndex]?.[explicitKey] ?? "");
    if (isOutside) {
      const item = config[String(labelParams.name ?? "")];
      return typeof item?.label === "string" ? item.label : String(labelParams.name ?? "");
    }
    return String(data[labelParams.dataIndex]?.[dataKey] ?? labelParams.value ?? "");
  };

  const label = {
    show: showLabel,

    position: (isOutside ? "outside" : "inner") as "outside" | "inner",
    color: isOutside ? tokens.mutedForeground : tokens.background,
    fontSize: 12,
    fontWeight: 500,
    formatter: labelFormatter,
  };

  return [
    {
      id: "pie",
      type: "pie",
      center: ["50%", pieCenterY(legendSlot)],
      radius: [pie.innerRadius, pie.outerRadius],
      startAngle: pie.startAngle,
      endAngle: pie.endAngle,

      clockwise: false,

      padAngle: Math.min(pie.paddingAngle, 0),
      cursor: pie.isClickable ? "pointer" : "default",

      emphasis: { scale: false },

      selectedMode: pie.isClickable ? "single" : false,
      selectedOffset: SELECTED_OFFSET,

      select: { itemStyle: {} },
      label,
      labelLine: isOutside
        ? {
            show: true,
            length: 14,
            length2: 14,
            smooth: false,

            lineStyle: { color: withAlpha(tokens.mutedForeground, 0.45), width: 1 },
          }
        : { show: false },
      data: sectors,
    },
  ];
}

function buildLoadingOption(ctx: OptionBuildContext): EChartsOption {
  const { pie, legendSlot, resolved } = ctx;
  const { tokens } = resolved;

  const innerRadius = pie?.innerRadius ?? DEFAULT_INNER_RADIUS;
  const outerRadius = pie?.outerRadius ?? DEFAULT_OUTER_RADIUS;
  const cornerRadius = pie?.cornerRadius ?? DEFAULT_CORNER_RADIUS;
  const paddingAngle = pie?.paddingAngle ?? DEFAULT_PADDING_ANGLE;
  const startAngle = pie?.startAngle ?? DEFAULT_START_ANGLE;
  const endAngle = pie?.endAngle ?? DEFAULT_END_ANGLE;

  const border = sectorBorder(paddingAngle, tokens.background);
  const sectors = Array.from({ length: LOADING_SECTORS }, (_, i) => {
    const itemStyle: PieItemStyle = {
      color: withAlpha(tokens.foreground, LOADING_BASE_OPACITY),
      opacity: 1,
      borderRadius: cornerRadius,
    };

    if (border) {
      itemStyle.borderColor = border.borderColor;
      itemStyle.borderWidth = border.borderWidth;
    }
    return { name: `__loading-${i}`, value: 1, itemStyle };
  });

  return {
    animation: false,
    tooltip: { show: false },
    series: [
      {
        id: "__loading",
        type: "pie",
        center: ["50%", pieCenterY(legendSlot)],
        radius: [innerRadius, outerRadius],
        startAngle,
        endAngle,
        clockwise: false,
        padAngle: Math.min(paddingAngle, 0),
        silent: true,
        emphasis: { scale: false },
        label: { show: false },
        labelLine: { show: false },
        data: sectors,
      },
    ],
  };
}

type LiveState = {
  resolved: ResolvedColors | null; 
  hasRevealed: boolean; 

  handlers: {
    isClickable: boolean;
    selectedSector: string | null;
    selectSector: (name: string | null) => void;
  };

  repush: () => void;
};

export function PieChart<TData extends Record<string, unknown>>({
  data,
  config,
  dataKey,
  nameKey,
  className,
  animation = true,
  defaultSelectedSector = null,
  selectedSector: selectedSectorProp,
  onSelectionChange,
  isLoading = false,
  ariaLabel,
  statusKey,
  lowerKey,
  upperKey,
  dataStatusText,
  chartOptions,
  children,
}: PieChartProps<TData>) {
  const rawId = useId();
  const chartId = `chart-${rawId.replace(/:/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const echartsRef = useRef<EChartsInstance | null>(null);

  const liveRef = useRef<LiveState>({
    resolved: null,
    hasRevealed: false,
    handlers: {
      isClickable: false,
      selectedSector: defaultSelectedSector,
      selectSector: () => {},
    },
    repush: () => {},
  });

  const shouldReduceMotion = useReducedMotion();

  const [internalSelectedSector, setSelectedSector] = useState<string | null>(defaultSelectedSector);
  const selectedSector =
    selectedSectorProp !== undefined ? selectedSectorProp : internalSelectedSector;

  const collected = useMemo(() => collectConfig(children), [children]);
  const {
    pie,
    tooltip: tooltipSlot,
    legend: legendSlot,
    background: backgroundSlot,
    center: centerSlot,
  } = collected;
  const [hoveredSector, setHoveredSector] = useState<string | null>(null);

  const sectorKeys = useMemo(
    () => data.map((row) => String(row[nameKey as string])),
    [data, nameKey],
  );

  const quality = useMemo(() => {
    const keys = dataQualityKeys({ statusKey, lowerKey, upperKey });
    if (!keys) return null;
    const { points, issues } = readSeriesQuality(data, dataKey, keys);
    // A sector has no place to draw bounds, so a range is reported in the tooltip only.
    const summary = { ...summarizeDataQuality([points]), hasRanges: false };
    // A missing sector cannot be drawn, so the key names it instead.
    const missingNames = points.flatMap((point, index) =>
      point.status === "missing" ? [sectorLabel(config, sectorKeys[index])] : [],
    );
    return { points, issues, summary, missingNames };
  }, [data, dataKey, statusKey, lowerKey, upperKey, config, sectorKeys]);
  const statusText = useMemo(() => resolveDataStatusText(dataStatusText), [dataStatusText]);
  const qualityIssues = quality?.issues.join("\n") ?? "";
  useEffect(() => {
    if (qualityIssues) reportDataQualityIssues("PieChart", qualityIssues.split("\n"));
  }, [qualityIssues]);

  const defaultAriaLabel = `Pie chart showing ${String(dataKey)} by ${String(nameKey)}.${
    quality ? dataQualityAriaSummary(quality.summary, statusText) : ""
  }`;

  const css = useMemo(() => buildChartCss(chartId, config, "18rem"), [chartId, config]);

  const selectSector = useCallback(
    (name: string | null) => {
      setSelectedSector(name);
      if (name === null) {
        onSelectionChange?.(null);
        return;
      }
      const item = data.find((row) => String(row[nameKey as string]) === name);
      onSelectionChange?.(
        item ? { dataKey: name, value: Number(item[dataKey as string]) || 0 } : null,
      );
    },
    [data, dataKey, nameKey, onSelectionChange],
  );

  useEffect(() => {
    liveRef.current.handlers = {
      isClickable: pie?.isClickable ?? false,
      selectedSector,
      selectSector,
    };
  });

  const buildOption = useCallback((): EChartsOption => {
    const resolved = liveRef.current.resolved;
    if (!resolved) return {};

    const ctx: OptionBuildContext = {
      data,
      config,
      nameKey: nameKey as string,
      dataKey: dataKey as string,
      pie,
      selectedSector,
      tooltipSlot,
      legendSlot,
      isLoading,
      resolved,
      points: quality?.points ?? null,
      statusText,
    };

    if (isLoading) return buildLoadingOption(ctx);

    return {
      animation: false,
      tooltip: buildTooltipOption(ctx),
      series: buildPieSeries(ctx),
    };
  }, [
    data,
    config,
    nameKey,
    dataKey,
    pie,
    selectedSector,
    tooltipSlot,
    legendSlot,
    isLoading,
    quality,
    statusText,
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
    });
    resizeObserver.observe(mount);

    const themeObserver = observeChartTheme(mount, () => liveRef.current.repush());

    chart.on("click", (params) => {
      const { isClickable, selectedSector: selected, selectSector: select } = liveRef.current.handlers;
      if (!isClickable) return;
      const p = params as { name?: string; seriesId?: string };

      if (String(p.seriesId ?? "").startsWith("__")) return;
      const name = p.name;
      if (typeof name !== "string") return;

      select(selected === name ? null : name);
    });

    // The center label follows the hovered sector, so it tracks mouseover on real sectors only.
    chart.on("mouseover", (params) => {
      const p = params as { name?: string; seriesId?: string };
      if (String(p.seriesId ?? "").startsWith("__") || typeof p.name !== "string") return;
      setHoveredSector(p.name);
    });
    chart.on("mouseout", () => setHoveredSector(null));
    chart.getZr().on("globalout", () => setHoveredSector(null));

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      chart.dispose();
      echartsRef.current = null;

      live.hasRevealed = false;
    };

  }, []);

  useEffect(() => {
    const chart = echartsRef.current;
    const container = containerRef.current;
    if (!chart || !container) return;

    liveRef.current.resolved = resolveColors(container, config, sectorKeys);

    const push = (withEntrance: boolean) => {
      const option = buildOption();
      const merged = withChartFont(chartOptions ? { ...option, ...chartOptions } : option, container);
      Object.assign(merged, {
        animation: withEntrance,
        animationDuration: REVEAL_DURATION,
        animationDurationUpdate: 0,
      });

      chart.setOption(merged as EChartsOption, { notMerge: true });
    };

    if (isLoading) liveRef.current.hasRevealed = false;
    const shouldReveal = !liveRef.current.hasRevealed && !isLoading;
    if (shouldReveal) liveRef.current.hasRevealed = true;
    const revealEnabled = animation && shouldReveal && !shouldReduceMotion;
    push(revealEnabled);

    liveRef.current.repush = () => {
      liveRef.current.resolved = resolveColors(container, config, sectorKeys);
      push(false);
    };
  }, [
    buildOption,
    chartOptions,
    isLoading,
    animation,
    shouldReduceMotion,
    config,
    sectorKeys,
  ]);

  useEffect(() => {
    const chart = echartsRef.current;
    if (!chart || isLoading || !tooltipSlot.present || tooltipSlot.defaultIndex == null) return;

    const raf = requestAnimationFrame(() => {
      chart.dispatchAction({
        type: "showTip",
        seriesIndex: 0,
        dataIndex: tooltipSlot.defaultIndex,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [isLoading, tooltipSlot.present, tooltipSlot.defaultIndex]);

  useEffect(() => {
    const chart = echartsRef.current;
    if (!chart || !isLoading || shouldReduceMotion) return;

    const cornerRadius = pie?.cornerRadius ?? DEFAULT_CORNER_RADIUS;
    const paddingAngle = pie?.paddingAngle ?? DEFAULT_PADDING_ANGLE;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const phase = ((((now - start) / LOADING_ANIMATION_DURATION) % 1) + 1) % 1;

      const foreground = liveRef.current.resolved?.tokens.foreground ?? FALLBACK_COLOR;
      const background = liveRef.current.resolved?.tokens.background ?? FALLBACK_COLOR;

      const border = sectorBorder(paddingAngle, background);
      const sectors = Array.from({ length: LOADING_SECTORS }, (_, i) => {
        const pos = (i + 0.5) / LOADING_SECTORS;
        const itemStyle: PieItemStyle = {
          color: withAlpha(foreground, loadingSectorAlpha(pos, phase)),
          opacity: 1,
          borderRadius: cornerRadius,
        };
        if (border) {
          itemStyle.borderColor = border.borderColor;
          itemStyle.borderWidth = border.borderWidth;
        }
        return { value: 1, itemStyle };
      });

      chart.setOption(
        { series: [{ id: "__loading", data: sectors }] },
        { silent: true, lazyUpdate: true },
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isLoading, pie, shouldReduceMotion]);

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

  // The center shows the total at rest, then the hovered (or selected) sector.
  const centerFocus =
    centerSlot.followHover === false ? null : (hoveredSector ?? selectedSector);
  const centerNode = (() => {
    if (!centerSlot.present || isLoading) return null;
    const format = (value: number) =>
      centerSlot.valueFormatter?.(value) ?? value.toLocaleString();
    const focusIndex = centerFocus == null ? -1 : sectorKeys.indexOf(centerFocus);
    let valueText: ReactNode;
    let labelText: ReactNode;
    if (focusIndex >= 0) {
      const point = quality?.points[focusIndex];
      const raw = point ? point.value : Number(data[focusIndex]?.[dataKey as string]);
      valueText = raw == null || !Number.isFinite(raw) ? "—" : format(raw);
      labelText = config[sectorKeys[focusIndex]]?.label ?? sectorKeys[focusIndex];
    } else {
      const total = data.reduce((sum, row) => {
        const value = Number(row[dataKey as string]);
        return Number.isFinite(value) ? sum + value : sum;
      }, 0);
      valueText = centerSlot.value ?? format(total);
      labelText = centerSlot.label ?? "Total";
    }
    return (
      <div
        aria-hidden
        className={`pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 text-center ${centerSlot.className ?? ""}`}
        style={{ left: "50%", top: pieCenterY(legendSlot) }}
      >
        <span className="text-foreground text-2xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
          {valueText}
        </span>
        <span className="text-muted-foreground max-w-28 truncate text-xs">{labelText}</span>
      </div>
    );
  })();

  // The status key takes the edge the sector legend is not on, so the two never overlap.
  const statusKeyOnTop = legendSlot.present && legendSlot.verticalAlign === "bottom";
  const statusKeyNode = quality && !isLoading && (
    <DataStatusKey
      summary={quality.summary}
      mark="fill"
      text={statusText}
      missingNote={quality.missingNames.join(", ")}
    />
  );

  return (
    <div
      ref={containerRef}
      data-hui-chart="pie-chart" data-chart={chartId}
      className={`relative flex flex-col text-xs ${className ?? ""}`}
      aria-busy={isLoading}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <ChartIcons config={config} />

      {statusKeyOnTop && statusKeyNode}

      <div className="relative min-h-0 w-full flex-1">
        {backgroundSlot.present && !isLoading && (
          <BackgroundLayer variant={backgroundSlot.variant} />
        )}
        <ChartCanvas
          mountRef={mountRef}
          chartRef={echartsRef}
          label={ariaLabel ?? defaultAriaLabel}
          count={tooltipSlot.present && !isLoading ? data.length : 0}
        />
        {centerNode}
      </div>

      {!statusKeyOnTop && statusKeyNode}

      {legendSlot.present && !isLoading && (
        <LegendOverlay
          seriesKeys={sectorKeys}
          config={config}
          variant={legendSlot.variant}
          align={legendSlot.align}
          verticalAlign={legendSlot.verticalAlign}
          selectedKey={selectedSector}
          hoveredKey={null}
          isClickable={legendSlot.isClickable}
          onToggle={(key) => selectSector(selectedSector === key ? null : key)}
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

PieChart.Pie = Pie;
PieChart.Label = Label;
PieChart.Tooltip = Tooltip;
PieChart.Legend = Legend;
PieChart.Background = Background;
PieChart.Center = Center;
