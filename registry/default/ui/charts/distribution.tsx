"use client";

import { useMemo } from "react";
import { use as registerFeatures } from "echarts/core";
import { CustomChart, type CustomSeriesOption } from "echarts/charts";
import { withAlpha } from "./chart";
import { dot, hitArea, line, type Mark } from "./marks";
import {
  PlotFrame,
  axis,
  clamp,
  formatNumber,
  labelOf,
  part,
  quantity,
  readPart,
  type CategoryAxisProps,
  type PlotProps,
  type PlotTooltipProps,
  type ValueAxisProps,
} from "./plot";
import { summarizeDistribution, violinDensity } from "./statistics";

registerFeatures([CustomChart]);

export type DistributionGroup = { name: string; values: number[] };

export interface DistributionProps extends PlotProps {
  data: DistributionGroup[];
  min?: number;
  max?: number;
  onPointClick?: (group: DistributionGroup) => void;
}

export interface BoxesProps {
  width?: number;
  variant?: "soft" | "solid" | "outline";
  showOutliers?: boolean;
  radius?: number;
}

export interface ViolinsProps {
  width?: number;
  bandwidth?: number;
  showBox?: boolean;
  showPoints?: boolean;
}

export const Grid = part("Distribution.Grid");
export const XAxis = part<CategoryAxisProps>("Distribution.XAxis");
export const YAxis = part<ValueAxisProps>("Distribution.YAxis");
export const Boxes = part<BoxesProps>("BoxPlot.Boxes");
export const Violins = part<ViolinsProps>("ViolinPlot.Violins");
export const Tooltip = part<PlotTooltipProps>("Distribution.Tooltip");

const placeholder = [2, 5, 1, 3, 4].map((offset, i) => ({
  name: String(i),
  values: [0, 2, 4, 5, 5, 6, 8, 9, 11].map((v) => v + offset),
}));

export function Distribution({
  kind,
  data,
  min,
  max,
  onPointClick,
  children,
  ...props
}: DistributionProps & {
  kind: "box-plot" | "violin-plot";
}) {
  const violin = kind === "violin-plot";
  const grid = !!readPart(children, Grid);
  const x = readPart(children, XAxis);
  const y = readPart(children, YAxis);
  const boxes = readPart(children, Boxes);
  const violins = readPart(children, Violins);
  const tooltip = readPart(children, Tooltip);
  const format = tooltip?.valueFormatter ?? formatNumber;
  const bandwidth = violins?.bandwidth;
  const groups = useMemo(
    () =>
      (props.isLoading ? placeholder : data).flatMap((group) => {
        const stats = summarizeDistribution(group.values);
        if (!stats) return [];
        const curve = violin ? violinDensity(group.values, stats, bandwidth) : [];
        return [{ group, stats, curve }];
      }),
    [data, props.isLoading, bandwidth, violin],
  );
  const labels = groups.map(({ group }) => labelOf(props.config, group.name));
  const summary = groups
    .slice(0, 6)
    .map(
      ({ stats }, i) => `${labels[i]} median ${format(stats.median)} from ${quantity(stats.count, "sample")}`,
    )
    .join(", ");

  return (
    <PlotFrame
      {...props}
      name={kind}
      count={groups.length}
      tooltip={tooltip}
      summary={`${violin ? "Violin" : "Box"} plot of ${quantity(groups.length, "group")}. ${summary}`}
      onItemClick={onPointClick && ((i) => onPointClick(groups[i].group))}
      render={(view) => {
        if (!groups.length) return { series: [] };
        const horizontal = axis(view, x);
        const vertical = axis(view, y, grid);
        const series: CustomSeriesOption = {
          type: "custom",
          silent: view.loading,
          cursor: onPointClick ? "pointer" : "default",
          data: groups.map(({ stats }, i) => [i, stats.median, stats.min, stats.max]),
          encode: { x: 0, y: [1, 2, 3] },
          renderItem: ({ dataIndex: i }, api) => {
            const { group, stats, curve } = groups[i];
            const color = view.color(group.name);
            const background = view.tokens.background;
            const [cx, median] = api.coord([i, stats.median]);
            const py = (v: number) => api.coord([i, v])[1];
            const upper = py(stats.upperWhisker);
            const lower = py(stats.lowerWhisker);
            const q1 = py(stats.q1);
            const q3 = py(stats.q3);
            const band = (api.size?.([1, 0]) as number[])[0];
            const size = violin ? (violins?.width ?? 0.76) : (boxes?.width ?? 0.52);
            const half = Math.min((band * clamp(size, 0.05, 1)) / 2, violin ? 70 : 48);
            const children: Mark[] = [hitArea(cx - band / 2, 0, band, view.height)];
            if (stats.min === stats.max) {
              children.push(line(cx - half, median, cx + half, median, color, 2.5));
            } else if (violin) {
              const right = curve.map((p) => [cx + p.width * half, py(p.y)]);
              const left = curve.map((p) => [cx - p.width * half, py(p.y)]).reverse();
              children.push({
                type: "polygon",
                shape: { points: [...right, ...left] },
                style: {
                  fill: withAlpha(color, view.loading ? 1 : 0.26),
                  stroke: color,
                  lineWidth: 1.5,
                  lineJoin: "round",
                },
              });
              if (violins?.showPoints && !view.loading) {
                // A stable offset keeps repeated values visible without moving between renders.
                group.values.forEach((value, j) => {
                  if (!Number.isFinite(value)) return;
                  const index = Math.round(
                    ((value - stats.min) / (stats.max - stats.min)) * (curve.length - 1),
                  );
                  const offset = (((j * 0.618034) % 1) - 0.5) * 1.6;
                  children.push(
                    dot(cx + offset * half * curve[index].width, py(value), 1.7, withAlpha(color, 0.72)),
                  );
                });
              }
              if (violins?.showBox !== false) {
                children.push(
                  line(cx, upper, cx, lower, color),
                  line(cx, q3, cx, q1, color, 5),
                  dot(cx, median, 3.5, background, color, 2),
                );
              }
            } else {
              const solid = boxes?.variant === "solid";
              const fill =
                solid || view.loading
                  ? color
                  : boxes?.variant === "outline"
                    ? background
                    : withAlpha(color, 0.2);
              const cap = half * 0.5;
              children.push(
                line(cx, upper, cx, q3, color),
                line(cx, lower, cx, q1, color),
                line(cx - cap, upper, cx + cap, upper, color),
                line(cx - cap, lower, cx + cap, lower, color),
                {
                  type: "rect",
                  shape: {
                    x: cx - half,
                    y: q3,
                    width: half * 2,
                    height: q1 - q3,
                    r: clamp(boxes?.radius ?? 3, 0, Math.min(half, (q1 - q3) / 2)),
                  },
                  style: { stroke: color, fill, lineWidth: 1.5 },
                },
                line(cx - half, median, cx + half, median, solid && q1 > q3 ? background : color, 2.25),
              );
              if (boxes?.showOutliers !== false) {
                for (const value of stats.outliers) children.push(dot(cx, py(value), 3, background, color));
              }
            }
            return { type: "group", children, enterFrom: { y: 5 } };
          },
        };
        return {
          grid: {
            left: 8,
            right: 8,
            top: 14,
            bottom: 10,
            outerBounds: { left: 3, right: 3, top: 4, bottom: 4 },
          },
          xAxis: {
            ...horizontal,
            type: "category",
            data: labels,
            axisLabel: {
              ...horizontal.axisLabel,
              interval: 0,
              fontSize: view.width < 240 ? 10 : 11,
              // Constrain each label to its own band before ECharts removes neighbors.
              hideOverlap: groups.length * 26 > view.width,
              width: Math.max(20, Math.floor((view.width - (y ? 38 : 16)) / groups.length) - 1),
              overflow: "truncate",
            },
          },
          yAxis: {
            ...vertical,
            type: "value",
            scale: true,
            min: view.loading ? undefined : min,
            max: view.loading ? undefined : max,
            splitNumber: y?.tickCount ?? 5,
            boundaryGap: ["0%", "0%"],
          },
          series: [series],
          tooltip: {
            formatter: ({ dataIndex: i }: { dataIndex: number }) => {
              const { group, stats } = groups[i];
              return view.tip(labels[i], [
                { key: group.name, label: "Median", value: format(stats.median) },
                { label: "Middle 50%", value: `${format(stats.q1)} – ${format(stats.q3)}` },
                { label: "Range", value: `${format(stats.min)} – ${format(stats.max)}` },
                ...(!violin && stats.outliers.length
                  ? [{ label: "Outliers", value: String(stats.outliers.length) }]
                  : []),
                { label: "Samples", value: stats.count.toLocaleString() },
              ]);
            },
          },
        };
      }}
    />
  );
}
