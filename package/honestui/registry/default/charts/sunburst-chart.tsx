"use client";

import { use as registerFeatures } from "echarts/core";
import { SunburstChart as SunburstModule, type SunburstSeriesOption } from "echarts/charts";
import { GraphicComponent } from "echarts/components";
import { flattenColor, withAlpha } from "../ui/charts/chart";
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

registerFeatures([SunburstModule, GraphicComponent]);

export type SunburstNode = { name: string; value?: number; children?: SunburstNode[] };
export type SunburstSegment = { node: SunburstNode; path: string[]; value: number; parentValue: number };

export interface SunburstChartProps extends PlotProps {
  data: SunburstNode[];
  onPointClick?: (segment: SunburstSegment) => void;
}

export interface SunburstRingsProps {
  innerRadius?: number;
  gap?: number;
  radius?: number;
  startAngle?: number;
  sort?: "ascending" | "descending" | "none";
}

export interface SunburstCenterProps {
  label?: string;
  valueFormatter?: (value: number) => string;
}

export interface SunburstLabelsProps {
  minAngle?: number;
  rotate?: "radial" | "tangential" | number;
}

const Rings = part<SunburstRingsProps>("SunburstChart.Rings");
const Labels = part<SunburstLabelsProps>("SunburstChart.Labels");
const Center = part<SunburstCenterProps>("SunburstChart.Center");
const Legend = part<PlotLegendProps>("SunburstChart.Legend");
const Tooltip = part<PlotTooltipProps>("SunburstChart.Tooltip");

type Branch = { node: SunburstNode; value: number; children: Branch[] };

function branches(nodes: SunburstNode[]): Branch[] {
  return nodes.flatMap((node) => {
    const children = branches(node.children ?? []);
    const value = node.children?.length ? children.reduce((sum, child) => sum + child.value, 0) : node.value;
    return value && Number.isFinite(value) && value > 0 ? [{ node, value, children }] : [];
  });
}

const placeholder = [
  [24, 10, 7],
  [20, 12],
  [12, 5],
  [6, 4],
].map((sizes, i) => ({
  name: String(i),
  children: sizes.map((value, j) => ({ name: String(j), value })),
}));

export function SunburstChart({ data, children, onPointClick, ...props }: SunburstChartProps) {
  const rings = readPart(children, Rings);
  const labels = readPart(children, Labels);
  const center = readPart(children, Center);
  const tooltip = readPart(children, Tooltip);
  const format = tooltip?.valueFormatter ?? formatNumber;
  const tree = branches(props.isLoading ? placeholder : data);
  const total = tree.reduce((sum, branch) => sum + branch.value, 0);
  const keys = tree.map((branch) => branch.node.name);
  // ECharts reserves index zero for the virtual root, then numbers nodes in pre-order.
  const segments: SunburstSegment[] = [];
  let levels = 1;
  function index(nodes: Branch[], path: string[], parentValue: number) {
    for (const { node, children, value } of nodes) {
      const names = [...path, node.name];
      levels = Math.max(levels, names.length);
      segments.push({ node, value, path: names, parentValue });
      index(children, names, value);
    }
  }
  index(tree, [], total);
  const summary = tree
    .slice(0, 6)
    .map(({ node, value }) => `${labelOf(props.config, node.name)} ${format(value)}`)
    .join(", ");
  return (
    <PlotFrame
      {...props}
      name="sunburst-chart"
      keys={keys}
      summary={`Sunburst totaling ${format(total)}. ${summary}`}
      count={segments.length}
      tooltip={tooltip}
      legend={readPart(children, Legend)}
      onItemClick={
        onPointClick &&
        ((i) => {
          if (segments[i - 1]) onPointClick(segments[i - 1]);
        })
      }
      showPoint={(chart, i) => chart.dispatchAction({ type: "showTip", seriesIndex: 0, dataIndex: i + 1 })}
      render={(view) => {
        if (!tree.length) return { series: [] };
        const hole = clamp(rings?.innerRadius ?? (center ? 35 : 14), 0, 85);
        const radius = Math.min(view.width, view.height) / 2;
        const ringWidth = (radius * (0.98 - hole / 100)) / levels;
        const build = (nodes: Branch[], base?: string): NonNullable<SunburstSeriesOption["data"]> =>
          nodes.map(({ node, value, children }, i) => {
            const primary = base ?? view.color(node.name);
            const opacity = view.loading
              ? 0.055 + (i % 3) * 0.04
              : base
                ? 0.88 - (i / Math.max(1, nodes.length - 1)) * 0.32
                : 1;
            const color = flattenColor(
              withAlpha(view.loading ? view.tokens.foreground : primary, opacity),
              view.tokens.background,
            );
            return {
              name: base ? node.name : labelOf(props.config, node.name),
              value,
              children: children.length ? build(children, primary) : undefined,
              itemStyle: { color },
              cursor: onPointClick ? "pointer" : "default",
            };
          });
        const series: SunburstSeriesOption = {
          type: "sunburst",
          data: build(tree),
          nodeClick: false,
          silent: view.loading,
          stillShowZeroSum: false,
          radius: [`${hole}%`, "98%"],
          startAngle: rings?.startAngle ?? 90,
          sort: rings?.sort === "none" ? () => 0 : rings?.sort === "ascending" ? "asc" : "desc",
          label: {
            show: !!labels && !view.loading && ringWidth > 20,
            fontSize: 11,
            fontWeight: 500,
            distance: 0,
            minAngle: labels?.minAngle ?? 18,
            rotate: labels?.rotate ?? "radial",
            width: Math.max(1, ringWidth - 8),
            overflow: "truncate",
          },
          emphasis: { focus: "relative" },
          itemStyle: {
            borderWidth: rings?.gap ?? 2,
            borderColor: view.tokens.background,
            borderRadius: rings?.radius ?? 3,
          },
        };
        const centerWidth = Math.floor(radius * hole * 0.018);
        const value = (center?.valueFormatter ?? format)(total);
        return {
          series: [series],
          graphic:
            center && !view.loading && centerWidth > 36
              ? [
                  {
                    type: "text",
                    left: "center",
                    top: "middle",
                    silent: true,
                    style: {
                      text: `{value|${value}}\n{label|${center.label ?? "Total"}}`,
                      align: "center",
                      overflow: "truncate",
                      width: centerWidth,
                      rich: {
                        value: {
                          fontSize: clamp(Math.floor(centerWidth / (value.length * 0.65)), 11, 22),
                          fontWeight: 600,
                          fontFamily: view.font,
                          fill: view.tokens.foreground,
                          lineHeight: 25,
                        },
                        label: {
                          fontSize: 11,
                          fontFamily: view.font,
                          fill: view.tokens.mutedForeground,
                          lineHeight: 16,
                        },
                      },
                    },
                  },
                ]
              : [],
          tooltip: {
            formatter: ({ dataIndex }: { dataIndex: number }) => {
              const item = segments[dataIndex - 1];
              if (!item) return "";
              const { value, path, parentValue } = item;
              const name = labelOf(props.config, path[0]);
              const trail = [name, ...path.slice(1)];
              return view.tip(trail.join(" / "), [
                { key: path[0], label: "Value", value: format(value) },
                {
                  label: path.length > 1 ? `Of ${trail[trail.length - 2]}` : "Of total",
                  value: (value / parentValue).toLocaleString(undefined, {
                    style: "percent",
                    maximumFractionDigits: 1,
                  }),
                },
              ]);
            },
          },
        };
      }}
    />
  );
}

SunburstChart.Rings = Rings;
SunburstChart.Labels = Labels;
SunburstChart.Center = Center;
SunburstChart.Legend = Legend;
SunburstChart.Tooltip = Tooltip;
