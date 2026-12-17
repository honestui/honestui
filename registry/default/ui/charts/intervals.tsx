"use client";

import { use as registerFeatures } from "echarts/core";
import { CustomChart, type CustomSeriesOption } from "echarts/charts";
import { hitArea, type Mark } from "./marks";
import {
  PlotFrame,
  axis,
  part,
  readPart,
  type CategoryAxisProps,
  type PlotLegendProps,
  type PlotProps,
  type PlotTooltipProps,
  type PlotView,
  type TipRow,
  type ValueAxisProps,
} from "./plot";

registerFeatures([CustomChart]);

export const Grid = part("Interval.Grid");
export const XAxis = part<ValueAxisProps>("Interval.XAxis");
export const YAxis = part<CategoryAxisProps>("Interval.YAxis");
export const Legend = part<PlotLegendProps>("Interval.Legend");
export const Tooltip = part<PlotTooltipProps>("Interval.Tooltip");

export type Interval = { name: string; start: number; end: number };
export type IntervalMark = {
  index: number;
  start: number;
  end: number;
  cy: number;
  band: number;
  view: PlotView;
  point: (value: number, row: number) => number[];
};

const placeholder = [
  [0, 5],
  [1, 7],
  [4, 8],
  [2, 6],
  [5, 10],
  [4, 9],
].map(([start, end], i) => ({ name: String(i), start, end }));

/** Horizontal intervals share a single continuous scale. Include both ends in its extent,
 * even when a comparison runs backwards or straddles zero. */
export function Intervals({
  name,
  rows,
  keys,
  children,
  min,
  max,
  summary,
  draw,
  details,
  onSelect,
  timeAxis,
  ...props
}: PlotProps & {
  name: string;
  rows: Interval[];
  keys: string[];
  min?: number;
  max?: number;
  summary: string;
  draw: (mark: IntervalMark) => Mark[];
  details: (index: number, format?: (n: number) => string) => TipRow[];
  onSelect?: (index: number) => void;
  timeAxis?: { format: (value: number) => string; days: number; tickCount?: number; hideDots?: boolean };
}) {
  const grid = !!readPart(children, Grid);
  const x = timeAxis ? { ...timeAxis, tickFormatter: timeAxis.format } : readPart(children, XAxis);
  const y = readPart(children, YAxis);
  const tooltip = readPart(children, Tooltip);
  const data = props.isLoading ? placeholder : rows;
  return (
    <PlotFrame
      {...props}
      name={name}
      summary={summary}
      count={data.length}
      keys={keys}
      tooltip={tooltip}
      legend={readPart(children, Legend)}
      onItemClick={onSelect}
      render={(view) => {
        if (!data.length) return { series: [] };
        const vertical = axis(view, y);
        const horizontal = axis(view, x, grid);
        const tickCount = Math.max(1, x?.tickCount ?? Math.floor((view.width - 60) / (timeAxis ? 80 : 70)));
        const series: CustomSeriesOption = {
          type: "custom",
          cursor: onSelect ? "pointer" : "default",
          silent: view.loading,
          data: data.map((row, i) => [i, row.start, row.end]),
          encode: { x: [1, 2], y: 0 },
          renderItem: ({ dataIndex: i }, api) => {
            const row = data[i];
            const [start, cy] = api.coord([row.start, i]);
            const [end] = api.coord([row.end, i]);
            const band = Math.abs((api.size?.([0, 1]) as number[])[1]);
            const marks = draw({ index: i, start, end, cy, band, view, point: (v, j) => api.coord([v, j]) });
            return {
              type: "group",
              children: [hitArea(0, cy - band / 2, view.width, band), ...marks],
              enterFrom: { x: -4 },
            };
          },
        };
        return {
          grid: { left: 10, right: 16, top: 8, bottom: 9, outerBounds: { left: 7, right: 4, top: 4, bottom: 4 } },
          xAxis: {
            ...horizontal,
            type: "value",
            min: view.loading ? undefined : min,
            max: view.loading ? undefined : max,
            scale: true,
            splitNumber: tickCount,
            boundaryGap: ["5%", "5%"],
            interval: timeAxis && !view.loading ? Math.max(1, Math.ceil(timeAxis.days / tickCount)) : undefined,
          },
          yAxis: {
            ...vertical,
            type: "category",
            inverse: true,
            data: data.map((row) => row.name),
            axisLabel: {
              ...vertical.axisLabel,
              margin: 14,
              interval: 0,
              overflow: "truncate",
              width: Math.floor(view.width * 0.32),
            },
          },
          tooltip: {
            formatter: ({ dataIndex }: { dataIndex: number }) =>
              view.tip(data[dataIndex].name, details(dataIndex, tooltip?.valueFormatter)),
          },
          series: [series],
        };
      }}
    />
  );
}
