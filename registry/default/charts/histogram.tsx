"use client";

import { useMemo } from "react";
import { use as registerFeatures } from "echarts/core";
import { CustomChart, type CustomSeriesOption } from "echarts/charts";
import {
  PlotFrame,
  axis,
  clamp,
  formatNumber,
  labelOf,
  part,
  quantity,
  readPart,
  type PlotLegendProps,
  type PlotProps,
  type PlotTooltipProps,
  type ValueAxisProps,
} from "../ui/charts/plot";
import { binHistogram, type HistogramBin } from "../ui/charts/statistics";
import { withAlpha } from "../ui/charts/chart";

export { binHistogram, type HistogramBin };
export type { ChartConfig } from "../ui/charts/chart";

registerFeatures([CustomChart]);

export interface HistogramProps extends PlotProps {
  data: number[];
  binCount?: number;
  binWidth?: number;
  mode?: "count" | "percent";
  onPointClick?: (bin: HistogramBin) => void;
}

export interface HistogramBarsProps {
  dataKey?: string;
  radius?: number;
  gap?: number;
  showValues?: boolean;
  variant?: "solid" | "soft";
}

const Grid = part("Histogram.Grid");
const XAxis = part<ValueAxisProps>("Histogram.XAxis");
const YAxis = part<ValueAxisProps>("Histogram.YAxis");
const Bars = part<HistogramBarsProps>("Histogram.Bars");
const Legend = part<PlotLegendProps>("Histogram.Legend");
const Tooltip = part<PlotTooltipProps>("Histogram.Tooltip");

export function Histogram({
  data,
  binCount,
  binWidth,
  mode = "count",
  onPointClick,
  children,
  ...props
}: HistogramProps) {
  const bins = useMemo(
    () =>
      props.isLoading
        ? [2, 5, 9, 14, 11, 8, 6, 4, 2, 1].map((count, i) => ({ count, start: i, end: i + 1 }))
        : binHistogram(data, { binCount, binWidth }),
    [data, binCount, binWidth, props.isLoading],
  );
  const bars = readPart(children, Bars);
  const key = bars?.dataKey ?? "count";
  const grid = !!readPart(children, Grid);
  const x = readPart(children, XAxis);
  const y = readPart(children, YAxis);
  const tooltip = readPart(children, Tooltip);
  const total = bins.reduce((sum, bin) => sum + bin.count, 0);
  const percent = mode === "percent";
  const measure = (bin: HistogramBin) => (percent ? (bin.count / total) * 100 : bin.count);
  const format =
    tooltip?.valueFormatter ?? (percent ? (v: number) => `${Number(v.toFixed(1))}%` : formatNumber);
  const edge = x?.tickFormatter ?? formatNumber;
  const peak = bins.reduce((best, bin) => (!best || bin.count > best.count ? bin : best), bins[0]);
  const summary = peak
    ? `Histogram of ${quantity(total, "observation")} in ${quantity(bins.length, "bin")}. The busiest interval is ${edge(peak.start)} to ${edge(peak.end)} with ${quantity(peak.count, "observation")}.`
    : "Histogram with no observations.";

  return (
    <PlotFrame
      {...props}
      name="histogram"
      summary={summary}
      keys={[key]}
      count={bins.length}
      legend={readPart(children, Legend)}
      tooltip={tooltip}
      onItemClick={onPointClick && ((i) => onPointClick(bins[i]))}
      render={(view) => {
        if (!bins.length) return { series: [] };
        const color = view.color(key);
        const soft = bars?.variant === "soft" && !view.loading;
        const labels = bars?.showValues && !view.loading;
        const series: CustomSeriesOption = {
          type: "custom",
          silent: view.loading,
          cursor: onPointClick ? "pointer" : "default",
          data: bins.map((bin) => [(bin.start + bin.end) / 2, measure(bin)]),
          encode: { x: 0, y: 1 },
          renderItem: ({ dataIndex: i }, api) => {
            const bin = bins[i];
            const [left, baseline] = api.coord([bin.start, 0]);
            const [right, top] = api.coord([bin.end, measure(bin)]);
            const gap = clamp(bars?.gap ?? 1, 0, (right - left) * 0.5);
            const width = right - left - gap;
            const height = baseline - top;
            const radius = clamp(bars?.radius ?? 2, 0, Math.min(width / 2, height / 2));
            const text = labels && bin.count ? format(measure(bin)) : "";
            return {
              type: "group",
              children: [
                {
                  type: "rect",
                  shape: { x: left, y: 0, width: right - left, height: baseline },
                  style: { fill: "transparent" },
                },
                {
                  type: "rect",
                  shape: { x: left + gap / 2, y: top, width, height, r: [radius, radius, 0, 0] },
                  style: {
                    fill: soft ? withAlpha(color, 0.24) : color,
                    stroke: soft && height ? color : undefined,
                    lineWidth: 1,
                  },
                  enterFrom: { shape: { y: baseline, height: 0 } },
                },
                {
                  type: "text",
                  silent: true,
                  style: {
                    x: (left + right) / 2,
                    y: top - 6,
                    text: text.length * 6.5 < width ? text : "",
                    align: "center",
                    verticalAlign: "bottom",
                    fill: view.tokens.foreground,
                    font: `500 11px ${view.font}`,
                  },
                },
              ],
            };
          },
        };
        const horizontal = axis(view, x);
        const vertical = axis(view, y, grid);
        const tickCount = Math.max(1, x?.tickCount ?? Math.floor(view.width / 68));
        const stride = Math.max(1, Math.ceil(bins.length / tickCount));
        return {
          grid: { left: 8, right: 12, top: labels ? 24 : 14, bottom: 8 },
          xAxis: {
            ...horizontal,
            type: "value",
            min: bins[0].start,
            max: bins[bins.length - 1].end,
            interval: (bins[0].end - bins[0].start) * stride,
            axisLabel: { ...horizontal.axisLabel, formatter: edge },
          },
          yAxis: {
            ...vertical,
            type: "value",
            min: 0,
            minInterval: percent ? undefined : 1,
            splitNumber: y?.tickCount ?? 5,
            axisLabel: {
              ...vertical.axisLabel,
              formatter: y?.tickFormatter ?? (percent ? "{value}%" : undefined),
            },
          },
          tooltip: {
            formatter: ({ dataIndex: i }: { dataIndex: number }) => {
              const bin = bins[i];
              const title = `${edge(bin.start)} – ${edge(bin.end)}`;
              return view.tip(title, [
                {
                  key,
                  label: labelOf(props.config, key),
                  value: format(measure(bin)),
                  detail: percent ? `${bin.count.toLocaleString()} of ${total.toLocaleString()}` : undefined,
                },
              ]);
            },
          },
          series: [series],
        };
      }}
    />
  );
}

Histogram.Grid = Grid;
Histogram.XAxis = XAxis;
Histogram.YAxis = YAxis;
Histogram.Bars = Bars;
Histogram.Legend = Legend;
Histogram.Tooltip = Tooltip;
