"use client";

import { use as registerFeatures } from "echarts/core";
import { CustomChart, type CustomSeriesOption } from "echarts/charts";
import { withAlpha } from "../ui/charts/chart";
import { allocateCells } from "../ui/charts/statistics";
import { type Mark } from "../ui/charts/marks";
import {
  PlotFrame,
  clamp,
  formatNumber,
  labelOf,
  part,
  readPart,
  type PlotLegendProps,
  type PlotProps,
  type PlotTooltipProps,
} from "../ui/charts/plot";

export type { ChartConfig } from "../ui/charts/chart";

registerFeatures([CustomChart]);

export type WaffleItem = { name: string; value: number };

export interface WaffleChartProps extends PlotProps {
  data: WaffleItem[];
  rows?: number;
  columns?: number;
  onPointClick?: (item: WaffleItem) => void;
}

export interface WaffleCellsProps {
  shape?: "square" | "circle";
  gap?: number;
  radius?: number;
  fillFrom?: "bottom" | "top";
}

const Cells = part<WaffleCellsProps>("WaffleChart.Cells");
const Tooltip = part<PlotTooltipProps>("WaffleChart.Tooltip");
const Legend = part<PlotLegendProps>("WaffleChart.Legend");

const dimension = (n: number) => (Number.isFinite(n) ? clamp(Math.floor(n), 1, 100) : 10);

export function WaffleChart({
  data,
  rows = 10,
  columns = 10,
  onPointClick,
  children,
  ...props
}: WaffleChartProps) {
  const cells = readPart(children, Cells);
  const tooltip = readPart(children, Tooltip);
  const items = props.isLoading
    ? [45, 35, 20].map((value, i) => ({ name: String(i), value }))
    : data.filter((item) => Number.isFinite(item.value) && item.value > 0);
  const height = dimension(rows);
  const width = dimension(columns);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const counts = allocateCells(
    items.map((item) => item.value),
    width * height,
  );
  const groups: { item: WaffleItem; start: number; count: number }[] = [];
  let start = 0;
  for (const [i, item] of items.entries()) {
    const count = counts[i];
    if (count) groups.push({ item, start, count });
    start += count;
  }
  const format = tooltip?.valueFormatter ?? formatNumber;
  const percent = (value: number) =>
    (value / total).toLocaleString(undefined, { style: "percent", maximumFractionDigits: 1 });
  const summary = items
    .map((item) => `${labelOf(props.config, item.name)} ${format(item.value)} (${percent(item.value)})`)
    .join(", ");

  return (
    <PlotFrame
      {...props}
      name="waffle-chart"
      count={groups.length}
      keys={items.map((item) => item.name)}
      tooltip={tooltip}
      summary={`Waffle chart of ${format(total)}. ${summary}`}
      legend={readPart(children, Legend)}
      onItemClick={onPointClick && ((i) => onPointClick(groups[i].item))}
      render={(view) => {
        const step = Math.min((view.width - 4) / width, (view.height - 4) / height);
        const size = step - clamp(cells?.gap ?? 3, 0, step * 0.6);
        const left = (view.width - step * width) / 2;
        const top = (view.height - step * height) / 2;
        const series: CustomSeriesOption = {
          type: "custom",
          coordinateSystem: "none",
          silent: view.loading,
          cursor: onPointClick ? "pointer" : "default",
          data: groups.map(({ item }) => item.value),
          renderItem: ({ dataIndex: i }) => {
            const {
              item: { name },
              start,
              count,
            } = groups[i];
            const fill = view.loading ? withAlpha(view.tokens.foreground, 0.06 + i * 0.04) : view.color(name);
            const children: Mark[] = [];
            for (let j = start; j < start + count; j++) {
              const col = j % width;
              const row = Math.floor(j / width);
              const x = left + (col + 0.5) * step;
              const y = top + (cells?.fillFrom === "top" ? row + 0.5 : height - row - 0.5) * step;
              const mark: Mark =
                cells?.shape === "circle"
                  ? {
                      type: "circle",
                      shape: { cx: x, cy: y, r: size / 2 },
                      style: { fill },
                    }
                  : {
                      type: "rect",
                      shape: {
                        x: x - size / 2,
                        y: y - size / 2,
                        width: size,
                        height: size,
                        r: clamp(cells?.radius ?? 3, 0, size / 2),
                      },
                      style: { fill },
                    };
              children.push({
                ...mark,
                enterFrom: { shape: {}, style: { opacity: 0 } },
                enterAnimation: { duration: 200, delay: (j * 300) / (width * height) },
              });
            }
            return { type: "group", children };
          },
        };
        return {
          series: [series],
          tooltip: {
            formatter: ({ dataIndex: i }: { dataIndex: number }) => {
              const { item, count } = groups[i];
              return view.tip(labelOf(props.config, item.name), [
                { key: item.name, label: "Value", value: format(item.value) },
                { label: "Share", value: percent(item.value) },
                { label: "Cells", value: `${count} of ${width * height}` },
              ]);
            },
          },
        };
      }}
    />
  );
}

WaffleChart.Cells = Cells;
WaffleChart.Legend = Legend;
WaffleChart.Tooltip = Tooltip;
