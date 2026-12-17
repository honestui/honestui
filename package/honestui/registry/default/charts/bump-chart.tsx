"use client";

import { Children, isValidElement } from "react";
import { use as registerFeatures } from "echarts/core";
import { LineChart, type LineSeriesOption } from "echarts/charts";
import {
  PlotFrame,
  axis,
  clamp,
  labelOf,
  part,
  quantity,
  readPart,
  type CategoryAxisProps,
  type PlotLegendProps,
  type PlotProps,
  type PlotTooltipProps,
  type ValueAxisProps,
} from "../ui/charts/plot";

export type { ChartConfig } from "../ui/charts/chart";

registerFeatures([LineChart]);

export type BumpRow = Record<string, string | number | null>;

export interface BumpChartProps extends PlotProps {
  data: BumpRow[];
  xDataKey: string;
  maxRank?: number;
  onPointClick?: (point: { row: BumpRow; dataKey: string }) => void;
}

export interface BumpLineProps {
  dataKey: string;
  curveType?: "linear" | "smooth";
  strokeWidth?: number;
  strokeVariant?: "solid" | "dashed" | "dotted";
  dotSize?: number;
  hollow?: boolean;
}

const Grid = part("BumpChart.Grid");
const XAxis = part<CategoryAxisProps>("BumpChart.XAxis");
const YAxis = part<ValueAxisProps>("BumpChart.YAxis");
const Line = part<BumpLineProps>("BumpChart.Line");
const Legend = part<PlotLegendProps>("BumpChart.Legend");
const Tooltip = part<PlotTooltipProps>("BumpChart.Tooltip");

const placeholder = [
  [1, 3, 2, 4, 3, 2],
  [2, 1, 4, 3, 1, 1],
  [3, 2, 1, 2, 2, 3],
  [4, 4, 3, 1, 4, 4],
];

export function BumpChart({ data, xDataKey, maxRank, children, onPointClick, ...props }: BumpChartProps) {
  const x = readPart(children, XAxis);
  const y = readPart(children, YAxis);
  const tooltip = readPart(children, Tooltip);
  const grid = !!readPart(children, Grid);
  const slots: BumpLineProps[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement<BumpLineProps>(child) && child.type === Line) slots.push(child.props);
  });
  const lines: BumpLineProps[] = props.isLoading
    ? placeholder.map((_, i) => ({ dataKey: String(i) }))
    : slots.length
      ? slots
      : Object.keys(props.config).map((dataKey) => ({ dataKey }));
  const keys = lines.map((line) => line.dataKey);
  const labels = props.isLoading
    ? placeholder[0].map((_, i) => String(i))
    : data.map((row) => String(row[xDataKey] ?? ""));
  const ranks = props.isLoading
    ? placeholder
    : keys.map((key) =>
        data.map((row) => {
          const value = row[key];
          return typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : null;
        }),
      );
  const maximum = ranks.reduce(
    (max, series) => series.reduce<number>((m, value) => Math.max(m, value ?? 0), max),
    maxRank != null && Number.isFinite(maxRank) ? Math.max(2, Math.floor(maxRank)) : 2,
  );
  const inspectable = labels.flatMap((_, i) => {
    const seriesIndex = ranks.findIndex((series) => series[i] != null);
    return seriesIndex === -1 ? [] : [{ seriesIndex, dataIndex: i }];
  });
  const format = tooltip?.valueFormatter ?? ((rank: number) => `#${rank}`);
  const standings = (i: number) =>
    keys
      .flatMap((key, j) => {
        const rank = ranks[j][i];
        return rank == null ? [] : [{ key, rank, label: labelOf(props.config, key), value: format(rank) }];
      })
      .sort((a, b) => a.rank - b.rank);
  const last = labels.length - 1;
  const summary = `Rankings over ${quantity(labels.length, "period")}. ${labels[last] ?? ""} ${standings(last)
    .map((s) => s.label + " " + s.value)
    .join(", ")}`;

  return (
    <PlotFrame
      {...props}
      name="bump-chart"
      summary={summary}
      keys={keys}
      count={inspectable.length}
      tooltip={tooltip}
      legend={readPart(children, Legend)}
      onItemClick={onPointClick && ((i, j) => onPointClick({ row: data[i], dataKey: keys[j] }))}
      showPoint={(chart, index) => chart.dispatchAction({ type: "showTip", ...inspectable[index] })}
      render={(view) => {
        if (!labels.length || !lines.length) return { series: [] };
        const vertical = axis(view, y, grid);
        const series: LineSeriesOption[] = lines.map((slot, i) => {
          const color = view.color(slot.dataKey);
          return {
            type: "line",
            name: slot.dataKey,
            data: ranks[i],
            connectNulls: false,
            showAllSymbol: true,
            smooth: slot.curveType === "smooth" ? 0.45 : false,
            smoothMonotone: "x",
            symbol: "circle",
            symbolSize: clamp(slot.dotSize ?? 9, 0, 24),
            showSymbol: slot.dotSize !== 0,
            silent: view.loading,
            cursor: onPointClick ? "pointer" : "default",
            lineStyle: { width: slot.strokeWidth ?? 2.25, color, type: slot.strokeVariant ?? "solid" },
            itemStyle: {
              color: slot.hollow ? view.tokens.background : color,
              borderColor: slot.hollow ? color : view.tokens.background,
              borderWidth: slot.hollow ? 2 : 1,
            },
            emphasis: { focus: "series", scale: 1.25 },
          };
        });
        return {
          grid: { left: 12, right: 15, top: 14, bottom: 10 },
          xAxis: { ...axis(view, x), type: "category", data: labels, boundaryGap: labels.length === 1 },
          yAxis: {
            ...vertical,
            type: "value",
            inverse: true,
            min: 1,
            max: maximum,
            minInterval: 1,
            interval: Math.max(
              1,
              Math.ceil((maximum - 1) / (y?.tickCount ?? Math.max(2, Math.floor(view.height / 26)))),
            ),
            axisLabel: { ...vertical.axisLabel, formatter: y?.tickFormatter ?? "#{value}" },
          },
          tooltip: {
            trigger: "axis",
            axisPointer: { type: "line", lineStyle: { color: view.tokens.border, type: "dashed" } },
            formatter: (params: { dataIndex: number }[]) => {
              const index = params[0]?.dataIndex;
              return index == null ? "" : view.tip(labels[index], standings(index));
            },
          },
          series,
        };
      }}
    />
  );
}

BumpChart.Grid = Grid;
BumpChart.XAxis = XAxis;
BumpChart.YAxis = YAxis;
BumpChart.Line = Line;
BumpChart.Legend = Legend;
BumpChart.Tooltip = Tooltip;
