"use client";

import { format as chartFormat, use as registerFeatures } from "echarts/core";
import { CustomChart, type CustomSeriesOption } from "echarts/charts";
import { PlotFrame, clamp, part, readPart, type PlotTooltipProps } from "../ui/charts/plot";
import { pairedValues, type PairedChartProps } from "../ui/charts/paired";
import { withAlpha } from "../ui/charts/chart";
import { dot, line, type Mark } from "../ui/charts/marks";

export type { ChartConfig } from "../ui/charts/chart";
export type { PairedValue } from "../ui/charts/paired";
export type SlopeChartProps = PairedChartProps;

registerFeatures([CustomChart]);

export interface SlopeLinesProps {
  strokeWidth?: number;
  radius?: number;
  colorBy?: "name" | "direction";
}

export interface SlopeLabelsProps {
  showValues?: boolean;
  showNames?: "both" | "start" | "end" | "none";
  valueFormatter?: (value: number) => string;
}

const Lines = part<SlopeLinesProps>("SlopeChart.Lines");
const Labels = part<SlopeLabelsProps>("SlopeChart.Labels");
const Tooltip = part<PlotTooltipProps>("SlopeChart.Tooltip");

// Push labels apart without displacing their points. The return pass keeps the last one in bounds.
function spread(points: number[], top: number, bottom: number) {
  const gap = Math.min(18, (bottom - top) / Math.max(1, points.length - 1));
  const order = points.map((_, i) => i).sort((a, b) => points[a] - points[b]);
  const result = [...points];
  let previous = top - gap;
  for (const i of order) previous = result[i] = Math.max(result[i], previous + gap);
  previous = bottom + gap;
  for (const i of order.reverse()) previous = result[i] = Math.min(result[i], previous - gap);
  return result;
}

const placeholder = [
  [3, 5],
  [4, 1],
  [6, 4],
  [2, 3],
  [1, 2],
].map(([start, end]) => ({ name: "", start, end }));

export function SlopeChart({ children, onPointClick, ...props }: SlopeChartProps) {
  const lines = readPart(children, Lines);
  const labels = readPart(children, Labels);
  const tooltip = readPart(children, Tooltip);
  const values = pairedValues(props, tooltip);
  const rows = props.isLoading ? placeholder : values.rows;
  const format = labels?.valueFormatter ?? values.format;
  return (
    <PlotFrame
      {...props}
      name="slope-chart"
      summary={values.summary}
      count={rows.length}
      tooltip={tooltip}
      onItemClick={onPointClick && ((i) => onPointClick(rows[i]))}
      render={(view) => {
        if (!rows.length) return { series: [] };
        const min = props.isLoading ? 1 : (props.min ?? Math.min(...rows.flatMap((row) => [row.start, row.end])));
        const max = props.isLoading ? 6 : (props.max ?? Math.max(...rows.flatMap((row) => [row.start, row.end])));
        const top = labels && !view.loading ? 40 : 12;
        const bottom = Math.max(top, view.height - 14);
        const py = (n: number) =>
          max === min ? (top + bottom) / 2 : bottom - ((n - min) / (max - min)) * (bottom - top);
        const names = labels?.showNames ?? "both";
        const radius = clamp(lines?.radius ?? 4, 0, 9);
        const inset = radius + (view.width < 320 ? 6 : 9);
        const nameFont = `${view.width < 240 ? 10 : 11}px ${view.font}`;
        const valueFont = `600 ${nameFont}`;
        // Reserve the measured label width on each side. Shorter labels on just
        // one side leave space for longer names on the other.
        function sideLabels(side: "start" | "end") {
          const showName = names === "both" || names === side;
          const entries = rows.map((row) => {
            const value = labels && labels.showValues !== false ? format(row[side]) : "";
            const width = value ? Math.ceil(chartFormat.getTextRect(value, valueFont).width) + 5 : 0;
            const nameWidth = showName ? Math.ceil(chartFormat.getTextRect(row.name, nameFont).width) + 2 : 0;
            return { value, width, total: width + nameWidth + inset + 2 };
          });
          const desired = entries.reduce((space, entry) => Math.max(space, entry.total), 0);
          const limit = view.width * (showName && names !== "both" ? 0.5 : 0.41);
          const reserve = Math.min(view.width * (showName ? 0.32 : 0.23), 142);
          const margin = labels ? Math.min(limit, Math.max(reserve, desired)) : 10;
          return { entries, margin, showName };
        }
        const captions = { start: sideLabels("start"), end: sideLabels("end") };
        const left = captions.start.margin;
        const right = view.width - captions.end.margin;
        const labelPositions = {
          start: spread(
            rows.map((row) => py(row.start)),
            top,
            bottom,
          ),
          end: spread(
            rows.map((row) => py(row.end)),
            top,
            bottom,
          ),
        };
        const series: CustomSeriesOption = {
          type: "custom",
          coordinateSystem: "none",
          silent: view.loading,
          cursor: onPointClick ? "pointer" : "default",
          data: rows.map((row) => [row.start, row.end]),
          renderItem: ({ dataIndex: i }) => {
            const row = rows[i];
            const key =
              lines?.colorBy === "direction"
                ? row.start < row.end
                  ? "increase"
                  : row.start > row.end
                    ? "decrease"
                    : "steady"
                : row.name;
            const color = view.color(props.config[key] ? key : "line");
            const stroke = clamp(lines?.strokeWidth ?? 2, 0.5, 12);
            const children: Mark[] = [
              line(left, py(row.start), right, py(row.end), "transparent", Math.max(stroke, 10)),
              line(left, py(row.start), right, py(row.end), color, stroke),
            ];
            for (const side of ["start", "end"] as const) {
              const first = side === "start";
              const x = first ? left : right;
              const y = py(row[side]);
              const offset = first ? -1 : 1;
              children.push(dot(x, y, radius, color, view.tokens.background, 1));
              if (!labels || view.loading) continue;
              const labelY = labelPositions[side][i];
              const { entries, margin, showName } = captions[side];
              const labelX = x + offset * inset;
              const align = first ? "right" : "left";
              const { value, width } = entries[i];
              const available = Math.max(0, margin - inset - 2);
              const valueWidth = Math.min(available, width);
              const nameWidth = available - valueWidth;
              if (Math.abs(labelY - y) > 2) {
                children.push(
                  line(x + offset * radius, y, labelX - offset * 2, labelY, withAlpha(color, 0.55), 1),
                );
              }
              if (i === 0)
                children.push({
                  type: "text",
                  silent: true,
                  style: {
                    x: labelX,
                    y: 10,
                    align,
                    verticalAlign: "middle",
                    fill: view.tokens.mutedForeground,
                    text: values[side],
                    font: `500 11px ${view.font}`,
                    width: available,
                    overflow: "truncate",
                  },
                });
              if (value)
                children.push({
                  type: "text",
                  style: {
                    x: labelX,
                    y: labelY,
                    align,
                    verticalAlign: "middle",
                    fill: view.tokens.foreground,
                    text: value,
                    font: valueFont,
                    width: valueWidth,
                    overflow: "truncate",
                  },
                });
              if (showName && nameWidth >= 12)
                children.push({
                  type: "text",
                  style: {
                    x: labelX + offset * valueWidth,
                    y: labelY,
                    align,
                    verticalAlign: "middle",
                    fill: view.tokens.mutedForeground,
                    text: row.name,
                    font: nameFont,
                    width: nameWidth,
                    overflow: "truncate",
                  },
                });
            }
            return { type: "group", children, emphasis: { focus: "self" } };
          },
        };
        return {
          series: [series],
          tooltip: {
            formatter: ({ dataIndex: i }: { dataIndex: number }) => view.tip(rows[i].name, values.details(i)),
          },
        };
      }}
    />
  );
}

SlopeChart.Lines = Lines;
SlopeChart.Labels = Labels;
SlopeChart.Tooltip = Tooltip;
