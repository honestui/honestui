"use client";

import { acquisitionByRange, customers, getRevenueSeries, healthStatuses, revenueMetricOptions } from "@/lib/dashboard/data";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/dashboard/format";
import { useDateRange } from "./date-range-context";

function Figures({ items }: { items: { title: string; value: string; caption: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 border-y py-6 lg:grid-cols-4 lg:divide-x">
      {items.map(({ title, value, caption }) => (
        <div key={title} className="min-w-0 lg:px-5 lg:first:ps-0 lg:last:pe-0">
          <dt className="text-sm text-muted-foreground">{title}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
            {value}
            <span className="mt-1 block text-xs font-normal tracking-normal text-muted-foreground">{caption}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CustomerFigures() {
  return <Figures items={["All accounts", ...healthStatuses].map((title) => {
    const accounts = customers.filter((c) => title === "All accounts" || c.health === title);
    return {
      title,
      value: formatNumber(accounts.length),
      caption: formatCurrency(accounts.reduce((total, c) => total + c.mrr, 0)) + " MRR",
    };
  })} />;
}

export function RevenueFigures() {
  const { rangeKey } = useDateRange();
  return <Figures items={revenueMetricOptions.map(({ key, label }) => {
    const points = getRevenueSeries(rangeKey, key);
    const value = key === "revenue" ? points.at(-1)?.current ?? 0 : points.reduce((sum, p) => sum + p.current, 0);
    return { title: label, value: formatCurrency(value), caption: key === "revenue" ? "Closing MRR" : "Period total" };
  })} />;
}

export function AcquisitionFigures() {
  const { rangeKey } = useDateRange();
  const channels = acquisitionByRange[rangeKey];
  const sessions = channels.reduce((total, c) => total + c.sessions, 0);
  const converted = channels.reduce((total, c) => total + c.customers, 0);
  const best = [...channels].sort((a, b) => b.conversionRate - a.conversionRate)[0];
  return <Figures items={[
    { title: "Sessions", value: formatNumber(sessions), caption: "All channels" },
    { title: "Customers", value: formatNumber(converted), caption: "Converted" },
    { title: "Conversion", value: sessions ? formatPercent(100 * converted / sessions) : "—", caption: "Across all sessions" },
    { title: "Best rate", value: best ? formatPercent(best.conversionRate) : "—", caption: best?.channel ?? "No sessions" },
  ]} />;
}
