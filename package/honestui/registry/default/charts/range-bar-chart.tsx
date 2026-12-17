"use client";

import { Grid, Intervals, Legend, Tooltip, XAxis, YAxis } from "../ui/charts/intervals";
import { clamp, formatNumber, labelOf, part, quantity, readPart, type PlotProps } from "../ui/charts/plot";
import { withAlpha } from "../ui/charts/chart";
import { line, type Mark } from "../ui/charts/marks";

export type { ChartConfig } from "../ui/charts/chart";

export type RangeBarRow = { name: string; low: number; high: number; marker?: number; category?: string };

export interface RangeBarChartProps extends PlotProps {
  data: RangeBarRow[];
  min?: number;
  max?: number;
  onPointClick?: (row: RangeBarRow) => void;
}

export interface RangeBarsProps {
  thickness?: number;
  radius?: number;
  variant?: "solid" | "soft" | "outline";
  showMarker?: boolean;
  markerLabel?: string;
}

const Bars = part<RangeBarsProps>("RangeBarChart.Bars");

export function RangeBarChart({ data, children, onPointClick, ...props }: RangeBarChartProps) {
  const bars = readPart(children, Bars);
  const rows = data.filter(
    (row) => Number.isFinite(row.low) && Number.isFinite(row.high) && row.low <= row.high,
  );
  const keys = [...new Set(rows.map((row) => row.category ?? "range"))];
  const format = readPart(children, Tooltip)?.valueFormatter ?? formatNumber;
  const markerFor = ({ marker, low, high }: RangeBarRow) =>
    bars?.showMarker !== false && marker != null && marker >= low && marker <= high ? marker : undefined;
  const summary = rows
    .slice(0, 6)
    .map((row) => `${row.name} ${format(row.low)} to ${format(row.high)}`)
    .join(", ");
  return (
    <Intervals
      {...props}
      name="range-bar-chart"
      keys={keys}
      summary={`Ranges for ${quantity(rows.length, "category", "categories")}. ${summary}`}
      rows={rows.map((row) => ({ name: row.name, start: row.low, end: row.high }))}
      onSelect={onPointClick && ((i) => onPointClick(rows[i]))}
      draw={({ index, start, end, cy, band, view, point }) => {
        const row = rows[index];
        const color = view.color(row?.category ?? "range");
        const height = Math.min(40, band * clamp(bars?.thickness ?? 0.52, 0.05, 1));
        const width = Math.max(1, end - start);
        const r = clamp(bars?.radius ?? 3, 0, Math.min(width, height) / 2);
        const soft = bars?.variant === "soft" && !view.loading;
        const outline = bars?.variant === "outline" && !view.loading;
        const marks: Mark[] = [
          {
            type: "rect",
            shape: { x: start, y: cy - height / 2, width, height, r },
            style: {
              fill: outline ? "transparent" : soft ? withAlpha(color, 0.2) : color,
              stroke: soft || outline ? color : undefined,
              lineWidth: 1.5,
            },
            enterFrom: { shape: { width: 0 } },
          },
        ];
        const marker = view.loading ? undefined : markerFor(row);
        if (marker != null) {
          const [x] = point(marker, index);
          marks.push(
            line(x, cy - height / 2 - 3, x, cy + height / 2 + 3, view.tokens.background, 4),
            line(x, cy - height / 2 - 3, x, cy + height / 2 + 3, view.tokens.foreground, 2),
          );
        }
        return marks;
      }}
      details={(i) => {
        const row = rows[i];
        const key = row.category ?? "range";
        const marker = markerFor(row);
        return [
          { key, label: labelOf(props.config, key), value: `${format(row.low)} – ${format(row.high)}` },
          ...(marker != null ? [{ label: bars?.markerLabel ?? "Marker", value: format(marker) }] : []),
          { label: "Span", value: format(row.high - row.low) },
        ];
      }}
    >
      {children}
    </Intervals>
  );
}

RangeBarChart.Grid = Grid;
RangeBarChart.XAxis = XAxis;
RangeBarChart.YAxis = YAxis;
RangeBarChart.Bars = Bars;
RangeBarChart.Legend = Legend;
RangeBarChart.Tooltip = Tooltip;
