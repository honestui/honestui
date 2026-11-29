"use client";

import { AreaChart } from "honestui/charts";
import { ChartSpline, Table2 } from "honestui/icons";
import { motion, MotionConfig } from "motion/react";
import { useMemo, useState } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Toggle, ToggleGroup } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { ACCENT } from "./colors";
import { formatDayRange, METRICS, type Comparison, type Filters, type Metric, type Report } from "./data";
import { METRIC_INFO, metricChange } from "./format";
import { createScrub, useScrub, type Scrub } from "./scrub";
import { Card, Change } from "./ui";

const COMPARISON_LABEL: Record<Comparison, string> = {
  year: "Last year",
  period: "Previous period",
  none: "",
};

/** The four headline numbers. They choose the chart and follow the pointer on it. */
function Metrics({
  report,
  metric,
  onMetricChange,
  scrub,
}: {
  report: Report;
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
  scrub: Scrub;
}) {
  const index = useScrub(scrub);
  const point = index === null ? null : (report.points[index] ?? null);
  const values = point ? point.current : report.totals;
  const previous = point ? point.previous : report.previousTotals;
  const unfinished = point !== null && report.partial?.key === point.key;

  return (
    <MotionConfig reducedMotion="user">
      <div aria-label="Chart metric" className="grid grid-cols-2 gap-1 lg:grid-cols-4" role="group">
        {METRICS.map((key) => {
          const { label, format } = METRIC_INFO[key];
          const value = values[key];
          const selected = metric === key;
          return (
            <button
              aria-pressed={selected}
              className="group relative flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-[var(--hui-radius-4)] px-4 py-3.5 text-left outline-none focus-visible:[outline:var(--hui-focus-ring)] sm:px-5 sm:py-4"
              key={key}
              onClick={() => onMetricChange(key)}
              type="button"
            >
              {selected && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[inherit] bg-[var(--tint)]"
                  initial={false}
                  layoutId="selected-metric"
                  transition={{ type: "spring", bounce: 0.12, duration: 0.45 }}
                />
              )}
              <span className="relative text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                {label}
              </span>
              <span
                className={cn(
                  "relative text-[22px] leading-7 font-medium tracking-[-0.03em] tabular-nums motion-safe:transition-colors sm:text-[28px] sm:leading-9",
                  selected
                    ? "text-[var(--hui-color-foreground-base-primary)]"
                    : "text-[var(--hui-color-foreground-base-secondary)] group-hover:text-[var(--hui-color-foreground-base-primary)]",
                )}
              >
                {value === null ? "No data" : format(value)}
              </span>
              <span className="relative h-5 text-[13px] leading-5">
                {unfinished ? (
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">Still counting</span>
                ) : (
                  previous && <Change value={metricChange(key, value, previous[key])} />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </MotionConfig>
  );
}

function Caption({
  report,
  filters,
  scrub,
}: {
  report: Report;
  filters: Filters;
  scrub: Scrub;
}) {
  const index = useScrub(scrub);
  const point = index === null ? null : (report.points[index] ?? null);
  const current = point?.label ?? formatDayRange(filters.from, filters.to);
  const previous =
    point?.previousLabel ??
    (report.previousRange &&
      formatDayRange(report.previousRange.from, report.previousRange.to));

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
      <span className="flex items-center gap-2">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-[#3e63dd] dark:bg-[#7590f2]" />
        {current}
      </span>
      {previous && (
        <span className="flex items-center gap-2">
          <svg aria-hidden="true" className="h-0.5 w-3.5 text-[#3e63dd] opacity-60 dark:text-[#7590f2]" viewBox="0 0 14 2">
            <path d="M0 1h14" stroke="currentColor" strokeDasharray="2 2" strokeWidth="2" />
          </svg>
          {previous}
        </span>
      )}
    </div>
  );
}

export function OverviewCard({
  report,
  filters,
  metric,
  onMetricChange,
}: {
  report: Report;
  filters: Filters;
  metric: Metric;
  onMetricChange: (metric: Metric) => void;
}) {
  const [scrub] = useState(createScrub);
  const [view, setView] = useState<"chart" | "table">("chart");
  const info = METRIC_INFO[metric];
  const { partial, points, granularity } = report;
  const missing = metric === "conversion" && points.some((point) => point.current[metric] === null);

  const data = useMemo(
    () =>
      points.map((point) => ({
        key: point.key,
        value: point.current[metric],
        previous: point.previous?.[metric] ?? null,
      })),
    [points, metric],
  );

  const config = useMemo(
    () => ({
      value: { label: info.label, colors: ACCENT },
      previous: { label: COMPARISON_LABEL[filters.comparison] },
    }),
    [info.label, filters.comparison],
  );

  // The headline numbers are the tooltip, so the floating one stays empty.
  const chartOptions = useMemo(
    () => ({
      tooltip: {
        trigger: "axis",
        backgroundColor: "transparent",
        borderWidth: 0,
        padding: 0,
        extraCssText: "box-shadow:none;",
        axisPointer: {
          type: "line",
          lineStyle: { color: "rgba(128, 128, 128, 0.35)", width: 1, type: "solid" },
        },
        formatter: (params: unknown) => {
          const first = (Array.isArray(params) ? params[0] : params) as { dataIndex: number };
          scrub.set(first.dataIndex);
          return "";
        },
      },
    }),
    [scrub],
  );

  const formatTick = (key: string) => {
    if (granularity === "hour") {
      const hour = Number(key.slice(11, 13));
      return `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? "AM" : "PM"}`;
    }
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <Card aria-label={`${info.label} over time`}>
      <div className="p-2 sm:p-3">
        <Metrics metric={metric} onMetricChange={onMetricChange} report={report} scrub={scrub} />
      </div>

      <div className="flex min-h-8 items-center justify-between gap-4 px-6 pt-3 sm:px-8">
        <Caption filters={filters} report={report} scrub={scrub} />
        <ToggleGroup
          aria-label="View"
          className="shrink-0"
          onValueChange={(next: string[]) => {
            if (next[0]) setView(next[0] as "chart" | "table");
          }}
          size="sm"
          value={[view]}
        >
          <Toggle aria-label="Chart view" value="chart">
            <ChartSpline aria-hidden="true" />
          </Toggle>
          <Toggle aria-label="Table view" value="table">
            <Table2 aria-hidden="true" />
          </Toggle>
        </ToggleGroup>
      </div>

      {view === "chart" ? (
        <div
          className="px-3 pt-2 pb-5 sm:px-5"
          onPointerLeave={() => scrub.set(null)}
        >
          <AreaChart
            ariaLabel={`${info.label} from ${points[0].label} to ${points[points.length - 1].label}. Use the table view for exact values.`}
            chartOptions={chartOptions}
            className="h-[240px] w-full sm:h-[320px]"
            config={config}
            curveType="linear"
            data={data}
            gaps={missing ? { label: "Tracking down" } : false}
            xDataKey="key"
          >
            <AreaChart.XAxis hideDots tickFormatter={formatTick} />
            <AreaChart.YAxis hideDots tickFormatter={(value) => (value === 0 ? "" : info.formatAxis(value))} />
            <AreaChart.Tooltip />
            {/* Launches move money, so they are only named on the money charts. */}
            {(metric === "revenue" || metric === "orders" ? report.events : []).map((event) => {
              const point = points.find(({ key }) => key === event.key);
              const value = point?.current[metric];
              return value ? (
                <AreaChart.ReferenceDot
                  color="value"
                  key={event.key}
                  label={event.label}
                  labelPosition="top"
                  size={7}
                  x={event.key}
                  y={value}
                />
              ) : null;
            })}
            {partial && (
              <AreaChart.PartialPeriod label={partial.label} progress={partial.progress} x={partial.key} />
            )}
            <AreaChart.Area
              compareDataKey={report.previousTotals ? "previous" : undefined}
              dataKey="value"
              strokeVariant="solid"
              strokeWidth={2}
              variant="gradient"
            >
              <AreaChart.ActiveDot variant="default" />
            </AreaChart.Area>
          </AreaChart>
        </div>
      ) : (
        <SeriesTable
          comparison={filters.comparison}
          metric={metric}
          report={report}
        />
      )}
    </Card>
  );
}

function SeriesTable({
  report,
  metric,
  comparison,
}: {
  report: Report;
  metric: Metric;
  comparison: Comparison;
}) {
  const info = METRIC_INFO[metric];
  const compared = report.previousTotals !== null;
  return (
    <div
      aria-label={`${info.label} table`}
      className="mx-6 mt-3 mb-5 max-h-[312px] overflow-y-auto outline-none focus-visible:[outline:var(--hui-focus-ring)] sm:mx-8"
      role="region"
      tabIndex={0}
    >
      <Table className="[&_th]:bg-[var(--surface)] [&_tr]:bg-transparent!">
        <TableHeader>
          <TableRow>
            <TableHead className="pl-0 font-normal">
              {report.granularity === "hour" ? "Hour" : "Date"}
            </TableHead>
            <TableHead className="text-right font-normal">{info.label}</TableHead>
            {compared && (
              <TableHead className="text-right font-normal">{COMPARISON_LABEL[comparison]}</TableHead>
            )}
            {compared && <TableHead className="pr-0 text-right font-normal">Change</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...report.points].reverse().map((point) => {
            const current = point.current[metric];
            const previous = point.previous?.[metric] ?? null;
            const unfinished = report.partial?.key === point.key;
            return (
              <TableRow key={point.key}>
                <TableCell className="py-2 pl-0 text-[13px]">
                  {point.label}
                  {unfinished && (
                    <span className="text-[var(--hui-color-foreground-base-secondary)]">
                      {" "}
                      ({report.partial!.label.toLowerCase()})
                    </span>
                  )}
                </TableCell>
                <TableCell className="py-2 text-right text-[13px] text-[var(--hui-color-foreground-base-primary)] tabular-nums">
                  {current === null ? "No data" : info.format(current)}
                </TableCell>
                {compared && (
                  <TableCell className="py-2 text-right text-[13px] tabular-nums">
                    {previous === null ? "No data" : info.format(previous)}
                  </TableCell>
                )}
                {compared && (
                  <TableCell className="py-2 pr-0 text-right text-[13px]">
                    <Change value={unfinished ? null : metricChange(metric, current, previous)} />
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
