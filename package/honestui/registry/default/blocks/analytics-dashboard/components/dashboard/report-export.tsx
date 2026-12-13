"use client";

import { Download } from "honestui/icons";
import { Button } from "@/components/ui/button";
import {
  acquisitionByRange,
  customers,
  getRevenueSeries,
  retentionCohorts,
  revenueMetricOptions,
} from "@/lib/dashboard/data";
import type { DateRangeKey } from "@/lib/dashboard/types";
import { useDateRange } from "./date-range-context";

export const reports = {
  revenue: { title: "Revenue", detail: "Current and previous values for all four revenue metrics.", dated: true },
  acquisition: { title: "Acquisition", detail: "Sessions, conversion rates and customers by channel.", dated: true },
  customers: { title: "Customer directory", detail: "All accounts with plans, seats, revenue and health.", dated: false },
  retention: { title: "Cohort retention", detail: "Weekly retention for every observed signup cohort.", dated: false },
};

export type ReportName = keyof typeof reports;

function rowsFor(report: ReportName, range: DateRangeKey) {
  switch (report) {
    case "acquisition":
      return [
        ["channel", "sessions", "conversion_percent", "customers"],
        ...acquisitionByRange[range].map((c) => [c.channel, c.sessions, c.conversionRate, c.customers]),
      ];
    case "customers":
      return [
        ["id", "account", "plan", "mrr", "seats", "health", "last_active"],
        ...customers.map((c) => [c.id, c.name, c.plan, c.mrr, c.seats, c.health, c.lastActive]),
      ];
    case "retention":
      return [
        ["cohort", "week", "retention_percent"],
        ...retentionCohorts.map((c) => [c.cohort, c.week, c.retention]),
      ];
    case "revenue": {
      const series = revenueMetricOptions.map(({ key }) => getRevenueSeries(range, key));
      return [
        ["date", ...revenueMetricOptions.flatMap(({ key }) => [`${key}_current`, `${key}_previous`])],
        ...series[0].map((point, index) => [
          point.date,
          ...series.flatMap((s) => [s[index].current, s[index].previous]),
        ]),
      ];
    }
  }
}

function csvCell(value: string | number) {
  if (typeof value === "number") return String(value);
  const text = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function ExportButton({ report }: { report: ReportName }) {
  const { rangeKey } = useDateRange();
  function download() {
    const csv = rowsFor(report, rangeKey).map(row => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const suffix = reports[report].dated ? `-${rangeKey}` : "";
    link.download = `northstar-${report}${suffix}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <Button variant="outline" size="sm" onClick={download} aria-label={`Export ${reports[report].title} CSV`}>
      <Download aria-hidden className="size-4" />
      Export
    </Button>
  );
}

export function ReportList() {
  const { range, rangeKey } = useDateRange();
  return (
    <ul className="divide-y border-y">
      {(Object.keys(reports) as ReportName[]).map((name) => {
        const report = reports[name];
        return (
          <li key={name} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
            <div className="basis-full sm:flex-1">
              <h2 className="font-semibold">{report.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{report.detail}</p>
            </div>
            <div className="text-sm sm:text-end">
              {report.dated ? range.label : "All records"}
              <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                CSV · {rowsFor(name, rangeKey).length - 1} rows
              </p>
            </div>
            <ExportButton report={name} />
          </li>
        );
      })}
    </ul>
  );
}
