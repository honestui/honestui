"use client";

import { Grid, Intervals, Legend, Tooltip, XAxis, YAxis } from "../ui/charts/intervals";
import { clamp, part, readPart } from "../ui/charts/plot";
import { pairedValues, type PairedChartProps } from "../ui/charts/paired";
import { withAlpha } from "../ui/charts/chart";
import { line, dot } from "../ui/charts/marks";

export type { ChartConfig } from "../ui/charts/chart";
export type { PairedValue } from "../ui/charts/paired";
export type DumbbellChartProps = PairedChartProps;

export interface DumbbellDotsProps {
  radius?: number;
  hollowStart?: boolean;
  strokeWidth?: number;
  connector?: "neutral" | "end";
}

const Dots = part<DumbbellDotsProps>("DumbbellChart.Dots");

export function DumbbellChart({ children, onPointClick, ...props }: DumbbellChartProps) {
  const dots = readPart(children, Dots);
  const { rows, details, summary } = pairedValues(props, readPart(children, Tooltip));
  return (
    <Intervals
      {...props}
      name="dumbbell-chart"
      keys={["start", "end"]}
      rows={rows}
      summary={summary}
      onSelect={onPointClick && ((i) => onPointClick(rows[i]))}
      details={details}
      draw={({ start, end, cy, band, view }) => {
        const first = view.color("start");
        const last = view.color("end");
        const r = clamp(dots?.radius ?? 5, 1, band / 3);
        const hollow = dots?.hollowStart || start === end;
        const connector = dots?.connector === "end" ? last : view.tokens.mutedForeground;
        return [
          line(start, cy, end, cy, withAlpha(connector, view.loading ? 0.12 : 0.5), dots?.strokeWidth ?? 2),
          dot(
            start,
            cy,
            r,
            hollow ? view.tokens.background : first,
            hollow ? first : view.tokens.background,
            hollow ? 2 : 1,
          ),
          dot(end, cy, start === end ? r * 0.55 : r, last, view.tokens.background, 1),
        ];
      }}
    >
      {children}
    </Intervals>
  );
}

DumbbellChart.Grid = Grid;
DumbbellChart.XAxis = XAxis;
DumbbellChart.YAxis = YAxis;
DumbbellChart.Dots = Dots;
DumbbellChart.Legend = Legend;
DumbbellChart.Tooltip = Tooltip;
