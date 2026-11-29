"use client";

import { Download, Moon, Sun, X } from "honestui/icons";
import { useTheme } from "next-themes";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  DateRangePicker,
  type DateRange,
  type DateRangePreset,
} from "@/registry/default/product/date-range-picker/date-range-picker";

import {
  ChannelsCard,
  CheckoutCard,
  CustomersCard,
  OrderTimesCard,
  ProductsCard,
  TodayCard,
} from "./cards";
import {
  buildReport,
  buildToday,
  dayIndex,
  FIRST_DAY,
  formatDayRange,
  fromDate,
  MARKETS,
  METRICS,
  toDate,
  TODAY,
  type Channel,
  type Comparison,
  type Filters,
  type Metric,
  type Report,
} from "./data";
import { METRIC_INFO } from "./format";
import { OverviewCard } from "./overview";

const range = (from: number, to: number): DateRange => ({ from: toDate(from), to: toDate(to) });

const PRESETS: DateRangePreset[] = [
  { label: "Today", getValue: () => range(TODAY, TODAY) },
  { label: "Last 7 days", getValue: () => range(TODAY - 7, TODAY - 1) },
  { label: "Last 30 days", getValue: () => range(TODAY - 30, TODAY - 1) },
  { label: "Last 90 days", getValue: () => range(TODAY - 90, TODAY - 1) },
  { label: "This month", getValue: () => range(dayIndex(2026, 10, 1), TODAY) },
  {
    label: "Last month",
    getValue: () => range(dayIndex(2026, 9, 1), dayIndex(2026, 9, 30)),
  },
  { label: "Year to date", getValue: () => range(dayIndex(2026, 1, 1), TODAY) },
];

const MARKET_ITEMS = [
  { label: "All markets", value: "all" },
  ...MARKETS.map((market) => ({ label: market, value: market })),
];

const COMPARISON_ITEMS = [
  { label: "vs. last year", value: "year" },
  { label: "vs. previous period", value: "period" },
  { label: "No comparison", value: "none" },
];

/** Controls that read as text until you reach for them. */
const QUIET_CONTROL =
  "w-auto bg-transparent text-[var(--hui-color-foreground-base-secondary)] hover:bg-[color-mix(in_oklab,var(--hui-color-foreground-base-primary)_5%,transparent)]! hover:text-[var(--hui-color-foreground-base-primary)] data-popup-open:text-[var(--hui-color-foreground-base-primary)]";

function downloadCsv(report: Report, filters: Filters) {
  const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const header = ["Period", ...METRICS.map((metric) => METRIC_INFO[metric].label)];
  const rows = report.points.map((point) => [
    point.label,
    ...METRICS.map((metric) => {
      const value = point.current[metric];
      return value === null ? "" : String(Number(value.toFixed(4)));
    }),
  ]);
  const csv = [header, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `oakline-${report.points[0].key}-to-${toDate(filters.to).toLocaleDateString("en-CA")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function Mark() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 20 20">
      <path
        d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm0 4a4.5 4.5 0 0 0-4.5 4.5h9A4.5 4.5 0 0 0 10 5.5Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function AnalyticsDashboard() {
  const { setTheme } = useTheme();
  const [metric, setMetric] = useState<Metric>("revenue");
  const [filters, setFilters] = useState<Filters>({
    from: TODAY - 30,
    to: TODAY - 1,
    market: "all",
    channel: null,
    comparison: "year",
  });

  const report = useMemo(() => buildReport(filters), [filters]);
  const today = useMemo(
    () => buildToday(filters.market, filters.channel),
    [filters.market, filters.channel],
  );
  const update = (next: Partial<Filters>) => setFilters((current) => ({ ...current, ...next }));
  const setChannel = (channel: Channel | null) => update({ channel });

  return (
    <div
      className="min-h-dvh bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased [--canvas:#f6f6f7] [--surface:#ffffff] [--tint:#f5f5f6] [font-family:var(--hui-font-body)] dark:[--canvas:#0d0d0e] dark:[--surface:#161617] dark:[--tint:#202022]"
      data-example="analytics-dashboard"
    >
      <header className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Mark />
          <span className="text-[15px] font-medium tracking-[-0.012em]">Oakline</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            aria-label="Download CSV"
            onClick={() => downloadCsv(report, filters)}
            size="icon"
            title="Download CSV"
            variant="ghost"
          >
            <Download aria-hidden="true" />
          </Button>
          <Button
            aria-label="Toggle color theme"
            onClick={() =>
              setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
            }
            size="icon"
            variant="ghost"
          >
            <Sun aria-hidden="true" className="dark:hidden" />
            <Moon aria-hidden="true" className="hidden dark:block" />
          </Button>
          <Avatar className="ml-1.5" color="indigo" shape="full" size="3" variant="soft">
            <AvatarFallback>CL</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 pb-16 sm:px-6">
        <div className="flex flex-col gap-4 pt-6 pb-3 lg:flex-row lg:items-center lg:justify-between lg:pt-8 lg:pb-4">
          <h1
            className="text-[32px] leading-10 font-medium tracking-[-0.032em]"
            data-slot="page-heading"
          >
            Overview
          </h1>

          <div className="-mx-2 flex flex-wrap items-center gap-1 lg:mx-0 lg:-mr-2">
            {filters.channel && (
              <Button
                aria-label={`Remove ${filters.channel} filter`}
                className="mr-1 max-lg:ml-2"
                onClick={() => setChannel(null)}
                variant="secondary"
              >
                {filters.channel}
                <X aria-hidden="true" className="size-3.5" />
              </Button>
            )}
            <Select
              items={MARKET_ITEMS}
              onValueChange={(value) => update({ market: (value ?? "all") as Filters["market"] })}
              value={filters.market}
            >
              <SelectTrigger aria-label="Market" className={QUIET_CONTROL} variant="text">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {MARKET_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <Select
              items={COMPARISON_ITEMS}
              onValueChange={(value) => update({ comparison: (value ?? "none") as Comparison })}
              value={filters.comparison}
            >
              <SelectTrigger aria-label="Comparison" className={QUIET_CONTROL} variant="text">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {COMPARISON_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <div>
              <DateRangePicker
                aria-label="Date range"
                className={cn(QUIET_CONTROL, "border-0 shadow-none")}
                clearable={false}
                formatRange={({ from, to }) =>
                  from && to ? formatDayRange(fromDate(from), fromDate(to)) : ""
                }
                maxDate={toDate(TODAY)}
                minDate={toDate(FIRST_DAY)}
                onValueChange={(next) => {
                  if (next?.from && next.to) update({ from: fromDate(next.from), to: fromDate(next.to) });
                }}
                presets={PRESETS}
                value={range(filters.from, filters.to)}
              />
            </div>
          </div>
        </div>

        <OverviewCard filters={filters} metric={metric} onMetricChange={setMetric} report={report} />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <TodayCard today={today} />
          <ChannelsCard channel={filters.channel} onChannelChange={setChannel} report={report} />
          <CustomersCard report={report} />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <ProductsCard report={report} />
          <CheckoutCard report={report} />
        </div>

        <OrderTimesCard report={report} />

        <p className="px-1 pt-4 text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
          Oakline is a fictional store and every number here is sample data.
        </p>
      </main>
    </div>
  );
}
