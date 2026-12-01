"use client";

import { BarList, type ChartConfig } from "@/registry/default/charts/bar-list";

// Scenario: Unpaid invoices, with the late ones in color
const invoices = [
  { customer: "Northwind", owed: 18400, late: true },
  { customer: "Larkspur Studio", owed: 12650, late: false },
  { customer: "Fabrikam", owed: 9800, late: false },
  { customer: "Tidewater Press", owed: 7250, late: true },
  { customer: "Alder & Co", owed: 4100, late: false },
];

// A config entry named after a row gives that row its own color.
const chartConfig = {
  owed: { label: "Owed", colors: { light: ["#a1a1aa"], dark: ["#71717a"] } },
  Northwind: { label: "Northwind", colors: { light: ["#E43861"], dark: ["#E43861"] } },
  "Tidewater Press": { label: "Tidewater Press", colors: { light: ["#E43861"], dark: ["#E43861"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const TOTAL = invoices.reduce((sum, row) => sum + row.owed, 0);
const LATE = invoices.reduce((sum, row) => sum + (row.late ? row.owed : 0), 0);

export function InvoicesBarList() {
  return (
    <div className="grid h-full w-full items-stretch gap-6 p-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-10">
      <div className="flex justify-between gap-6 sm:flex-col">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Unpaid</span>
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-4xl">{usd(TOTAL)}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground flex items-center gap-2 text-xs">
            <span aria-hidden className="size-2.5 rounded-full bg-[#E43861]" />
            Late
          </span>
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums">{usd(LATE)}</span>
        </div>
      </div>
      <BarList
        data={invoices}
        config={chartConfig}
        nameKey="customer"
        valueKey="owed"
        valueFormatter={usd}
        className="self-center"
      />
    </div>
  );
}
