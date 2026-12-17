"use client";

import { use as registerFeatures } from "echarts/core";
import { GraphChart, type GraphSeriesOption } from "echarts/charts";
import { LabelLayout } from "echarts/features";
import { withAlpha } from "../ui/charts/chart";
import {
  PlotFrame,
  clamp,
  formatNumber,
  labelOf,
  part,
  quantity,
  readPart,
  type PlotLegendProps,
  type PlotProps,
  type PlotTooltipProps,
} from "../ui/charts/plot";

export type { ChartConfig } from "../ui/charts/chart";

registerFeatures([GraphChart, LabelLayout]);

export type NetworkNode = {
  id: string;
  name?: string;
  group?: string;
  value?: number;
  x?: number;
  y?: number;
};
export type NetworkLink = { source: string; target: string; value?: number };

export interface NetworkGraphProps extends PlotProps {
  nodes: NetworkNode[];
  links: NetworkLink[];
  layout?: "fixed" | "circular" | "force";
  onPointClick?: (node: NetworkNode) => void;
}

export interface NetworkNodesProps {
  size?: number;
  maxSize?: number;
  shape?: "circle" | "roundRect" | "diamond";
  draggable?: boolean;
}
export interface NetworkLinksProps {
  directed?: boolean;
  color?: "source" | "target" | "neutral";
  strokeWidth?: number;
  curvature?: number;
  scaleWidth?: boolean;
}
export interface NetworkLabelsProps {
  position?: "top" | "bottom" | "inside" | "left" | "right";
}

const Nodes = part<NetworkNodesProps>("NetworkGraph.Nodes");
const Links = part<NetworkLinksProps>("NetworkGraph.Links");
const Labels = part<NetworkLabelsProps>("NetworkGraph.Labels");
const Legend = part<PlotLegendProps>("NetworkGraph.Legend");
const Tooltip = part<PlotTooltipProps>("NetworkGraph.Tooltip");

const skeleton: NetworkNode[] = [
  [0, 1],
  [1, 0],
  [1, 2],
  [2, 0.5],
  [2, 1.5],
  [3, 1],
].map(([x, y], i) => ({ id: String(i), x, y }));
const skeletonLinks = ["01", "02", "13", "24", "35", "45", "34"].map(([source, target]) => ({
  source,
  target,
}));

export function NetworkGraph({ nodes, links, layout, onPointClick, children, ...props }: NetworkGraphProps) {
  const marks = readPart(children, Nodes);
  const edges = readPart(children, Links);
  const labels = readPart(children, Labels);
  const tooltip = readPart(children, Tooltip);
  const format = tooltip?.valueFormatter ?? formatNumber;
  const byId = new Map((props.isLoading ? skeleton : nodes).map((node) => [node.id, node]));
  const points: NetworkNode[] = Array.from(byId.values());
  const connections: NetworkLink[] = (props.isLoading ? skeletonLinks : links).filter(
    (link) => byId.has(link.source) && byId.has(link.target),
  );
  const keys = [...new Set(points.map((n) => n.group ?? "node"))];
  const fixed = points.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y));
  const mode =
    props.isLoading || (fixed && (!layout || layout === "fixed"))
      ? "none"
      : layout === "force"
        ? "force"
        : "circular";
  const largest = points.reduce(
    (max, node) => (Number.isFinite(node.value) ? Math.max(max, node.value ?? 0) : max),
    0,
  );
  const weight = connections.reduce(
    (max, edge) => (Number.isFinite(edge.value) ? Math.max(max, edge.value ?? 0) : max),
    0,
  );
  const degree = new Map<string, number>();
  for (const { source, target } of connections) {
    degree.set(source, (degree.get(source) ?? 0) + 1);
    if (source !== target) degree.set(target, (degree.get(target) ?? 0) + 1);
  }
  const nodeName = (node: NetworkNode) => node.name ?? node.id;
  const summary = [...points]
    .sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))
    .slice(0, 4)
    .map((node) => `${nodeName(node)} ${degree.get(node.id) ?? 0}`)
    .join(", ");

  return (
    <PlotFrame
      {...props}
      name="network-graph"
      count={points.length}
      keys={keys}
      tooltip={tooltip}
      summary={`Network of ${quantity(points.length, "node")} and ${quantity(connections.length, "link")}.${summary ? ` Connections per node, largest first. ${summary}` : ""}`}
      legend={readPart(children, Legend)}
      onItemClick={
        onPointClick &&
        ((i, _, type) => {
          if (type !== "edge") onPointClick(points[i]);
        })
      }
      render={(view) => {
        if (!points.length) return { series: [] };
        const position = labels?.position ?? "bottom";
        const size = clamp(marks?.size ?? 22, 3, 100);
        const maxSize = clamp(marks?.maxSize ?? 46, size, 120);
        const padding = (largest ? maxSize : size) / 2 + 5;
        const maxLabel = Math.min(
          Math.max(34, view.width / 4),
          Math.max(...points.map((node) => nodeName(node).length * 6.5 + 6)),
        );
        const labelSpace = labels && !view.loading ? Math.max(padding, maxLabel / 2) : padding;
        const side = (p: string) => position === p && labels && !view.loading;
        const strokeWidth = clamp(edges?.strokeWidth ?? 1.5, 0.5, 12);
        const top = padding + (side("top") ? 22 : 0);
        const bottom = padding + (side("bottom") ? 22 : 0);
        const left = side("left") ? maxLabel + padding : labelSpace;
        const right = side("right") ? maxLabel + padding : labelSpace;
        // Fit coordinates, not glyphs. A nonuniform scale on the graph would stretch circles into ellipses.
        const positionFor = (axis: "x" | "y", space: number) => {
          const values = points.map((node) => node[axis] ?? 0);
          const min = Math.min(...values);
          const span = Math.max(...values) - min || 1;
          return (node: NetworkNode) =>
            mode === "none" ? (((node[axis] ?? 0) - min) / span) * Math.max(1, space) : undefined;
        };
        const px = positionFor("x", view.width - left - right);
        const py = positionFor("y", view.height - top - bottom);
        const series: GraphSeriesOption = {
          type: "graph",
          layout: mode,
          preserveAspect: true,
          roam: false,
          top,
          bottom,
          left,
          right,
          silent: view.loading,
          draggable: marks?.draggable ?? false,
          symbol: marks?.shape ?? "circle",
          force: {
            layoutAnimation: false,
            initLayout: "circular",
            repulsion: 180,
            edgeLength: [50, 110],
            gravity: 0.15,
          },
          data: points.map((node) => {
            const ratio =
              largest && node.value != null && Number.isFinite(node.value)
                ? clamp(node.value / largest, 0, 1)
                : 0;
            return {
              id: node.id,
              name: nodeName(node),
              value: node.value,
              x: px(node),
              y: py(node),
              symbolSize: Math.sqrt(size ** 2 + ratio * (maxSize ** 2 - size ** 2)),
              cursor: onPointClick ? "pointer" : marks?.draggable ? "grab" : "default",
              itemStyle: {
                color: view.color(node.group ?? "node"),
                borderColor: view.tokens.background,
                borderWidth: 1.5,
              },
            };
          }),
          links: connections.map((link) => ({
            ...link,
            lineStyle: {
              width:
                edges?.scaleWidth && weight && link.value != null
                  ? strokeWidth * (0.5 + 3 * clamp(link.value / weight, 0, 1))
                  : strokeWidth,
            },
          })),
          edgeSymbol: ["none", edges?.directed ? "arrow" : "none"],
          edgeSymbolSize: [0, 7],
          lineStyle: {
            color: !edges?.color || edges.color === "neutral" ? view.tokens.mutedForeground : edges.color,
            opacity: view.loading ? 0.12 : 0.45,
            curveness: edges?.curvature ?? (mode === "circular" ? 0.15 : 0),
          },
          label: {
            show: !!labels && !view.loading,
            position,
            distance: 6,
            fontSize: 11,
            fontWeight: 500,
            width: maxLabel,
            overflow: "truncate",
            color: position === "inside" ? undefined : view.tokens.foreground,
            backgroundColor: position === "inside" ? undefined : withAlpha(view.tokens.background, 0.9),
            borderRadius: 2,
            padding: [1, 2],
          },
          labelLayout: { hideOverlap: true },
          emphasis: { focus: "adjacency", scale: 1.1, lineStyle: { opacity: 0.92 } },
        };
        return {
          series: [series],
          tooltip: {
            formatter: ({ dataType, dataIndex: i }: { dataType: string; dataIndex: number }) => {
              if (dataType === "edge") {
                const link = connections[i];
                const source = byId.get(link.source);
                const target = byId.get(link.target);
                if (!source || !target) return "";
                return view.tip(edges?.directed ? "Directed link" : "Connection", [
                  {
                    key: source.group ?? "node",
                    label: edges?.directed ? "From" : "Node",
                    value: nodeName(source),
                  },
                  {
                    key: target.group ?? "node",
                    label: edges?.directed ? "To" : "Node",
                    value: nodeName(target),
                  },
                  ...(link.value != null ? [{ label: "Weight", value: format(link.value) }] : []),
                ]);
              }
              const node = points[i];
              const key = node.group ?? "node";
              return view.tip(nodeName(node), [
                {
                  key,
                  label: node.value != null ? labelOf(props.config, key) : "Group",
                  value: node.value != null ? format(node.value) : labelOf(props.config, key),
                },
                { label: "Connections", value: String(degree.get(node.id) ?? 0) },
              ]);
            },
          },
        };
      }}
    />
  );
}

NetworkGraph.Nodes = Nodes;
NetworkGraph.Links = Links;
NetworkGraph.Labels = Labels;
NetworkGraph.Legend = Legend;
NetworkGraph.Tooltip = Tooltip;
