"use client";

import { Grid, Intervals, Legend, Tooltip, YAxis } from "../ui/charts/intervals";
import { clamp, labelOf, part, quantity, readPart, type PlotProps } from "../ui/charts/plot";
import { withAlpha } from "../ui/charts/chart";
import { line, type Mark } from "../ui/charts/marks";

export type { ChartConfig } from "../ui/charts/chart";

export type GanttTask = {
  name: string;
  /** ISO calendar day. End is exclusive. An omitted or identical end is a milestone. */
  start: string;
  end?: string;
  category?: string;
  progress?: number;
  dependsOn?: string[];
};

export interface GanttChartProps extends PlotProps {
  data: GanttTask[];
  onPointClick?: (task: GanttTask) => void;
}

export interface GanttTasksProps {
  radius?: number;
  thickness?: number;
  showProgress?: boolean;
}

export interface GanttAxisProps {
  tickFormatter?: (day: string) => string;
  tickCount?: number;
  hideDots?: boolean;
}

const XAxis = part<GanttAxisProps>("GanttChart.XAxis");
const Tasks = part<GanttTasksProps>("GanttChart.Tasks");
const Dependencies = part("GanttChart.Dependencies");

const DAY = 86_400_000;
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const fullDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function day(value: string) {
  const n = Date.parse(`${value}T00:00:00Z`) / DAY;
  return Number.isFinite(n) && iso(n) === value ? n : NaN;
}

export function GanttChart({ data, onPointClick, children, ...props }: GanttChartProps) {
  const tasks = readPart(children, Tasks);
  const axis = readPart(children, XAxis);
  const dependencies = !!readPart(children, Dependencies);
  const rows = data.flatMap((task) => {
    const start = day(task.start);
    const end = day(task.end ?? task.start);
    return end >= start ? [{ name: task.name, start, end, task }] : [];
  });
  const keys = [...new Set(rows.map(({ task }) => task.category ?? "task"))];
  const byName = new Map(rows.map((row, i) => [row.name, i]));
  const min = rows.reduce((a, b) => Math.min(a, b.start), Infinity);
  const max = rows.reduce((a, b) => Math.max(a, b.end), -Infinity);
  const date = rows.length && iso(min).slice(0, 4) !== iso(max).slice(0, 4) ? fullDate : shortDate;
  const format = (n: number) => axis?.tickFormatter?.(iso(n)) ?? date.format(n * DAY);
  const summary = rows.length
    ? `Schedule of ${quantity(rows.length, "task")} from ${iso(min)} to ${iso(max)}.`
    : "Empty schedule.";
  const progress = (task: GanttTask) =>
    task?.progress != null && Number.isFinite(task.progress) && tasks?.showProgress !== false
      ? clamp(task.progress, 0, 100)
      : null;

  return (
    <Intervals
      {...props}
      name="gantt-chart"
      keys={keys}
      rows={rows}
      summary={summary}
      min={min}
      max={Math.max(min + 1, max)}
      timeAxis={axis && { ...axis, format, days: max - min }}
      onSelect={onPointClick && ((i) => onPointClick(rows[i].task))}
      draw={({ index, start, end, cy, band, view, point }) => {
        const task = rows[index]?.task;
        const color = view.color(task?.category ?? "task");
        const height = Math.min(32, band * clamp(tasks?.thickness ?? 0.46, 0.08, 0.8));
        const half = height / 2;
        const marks: Mark[] = [];
        if (dependencies && !view.loading) {
          for (const name of task.dependsOn ?? []) {
            const from = byName.get(name);
            if (from == null || from === index) continue;
            const [x, y] = point(rows[from].end, from);
            const edge = cy + Math.sign(y - cy) * (half + 2);
            const bend = y + (Math.sign(cy - y) * band) / 2;
            const join = Math.min(end, start + 8);
            const stroke = withAlpha(view.tokens.mutedForeground, 0.68);
            marks.push({
              type: "polyline",
              silent: true,
              shape: {
                points: [
                  [x, y],
                  [x + 4, y],
                  [x + 4, bend],
                  [join, bend],
                  [join, edge],
                ],
              },
              style: { fill: "none", stroke, lineWidth: 1.25, lineJoin: "round" },
            });
            for (const sign of [-1, 1]) {
              marks.push(line(join + sign * 2.5, edge + Math.sign(y - cy) * 3, join, edge, stroke, 1.25));
            }
          }
        }
        if (start === end) {
          const r = Math.min(9, half);
          marks.push({
            type: "polygon",
            shape: {
              points: [
                [start, cy - r],
                [start + r, cy],
                [start, cy + r],
                [start - r, cy],
              ],
            },
            style: { fill: color },
          });
        } else {
          const width = end - start;
          const r = clamp(tasks?.radius ?? 3, 0, Math.min(width / 2, half));
          const done = view.loading ? null : progress(task);
          const shape = { x: start, y: cy - half, width, height, r };
          marks.push({
            type: "rect",
            shape,
            style: { fill: done == null ? color : withAlpha(color, 0.22) },
            enterFrom: { shape: { width: 0 } },
          });
          if (done)
            marks.push({
              type: "rect",
              shape: { ...shape, width: (width * done) / 100 },
              style: { fill: color },
              enterFrom: { shape: { width: 0 } },
            });
        }
        return marks;
      }}
      details={(i, formatter) => {
        const { start, end, task } = rows[i];
        const key = task.category ?? "task";
        const done = progress(task);
        const days = end - start;
        return [
          {
            key,
            label: labelOf(props.config, key),
            value: days ? `${format(start)} – ${format(end)}` : format(start),
          },
          ...(days ? [{ label: "Duration", value: formatter?.(days) ?? quantity(days, "day") }] : []),
          ...(done != null && days ? [{ label: "Complete", value: `${done}%` }] : []),
          ...(dependencies && task.dependsOn?.length
            ? [{ label: "After", value: task.dependsOn.join(", ") }]
            : []),
        ];
      }}
    >
      {children}
    </Intervals>
  );
}

GanttChart.Grid = Grid;
GanttChart.XAxis = XAxis;
GanttChart.YAxis = YAxis;
GanttChart.Tasks = Tasks;
GanttChart.Dependencies = Dependencies;
GanttChart.Legend = Legend;
GanttChart.Tooltip = Tooltip;
