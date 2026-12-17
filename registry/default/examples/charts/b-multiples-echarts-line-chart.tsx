"use client";

import { LineChart, type ChartConfig } from "@/registry/default/charts/line-chart";

// Scenario: Small multiples
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const series = [
  { name: "Prints", orders: [32, 42, 39, 67, 72, 84] },
  { name: "Books", orders: [82, 73, 60, 65, 51, 40] },
  { name: "Posters", orders: [26, 41, 35, 48, 31, 62] },
  { name: "Cards", orders: [16, 25, 29, 20, 30, 38] },
];
const chartConfig = {
  orders: { label: "Orders", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;
export function MultiplesLineChart() {
  return (
    <div className="grid h-full min-h-72 w-full grid-cols-2 grid-rows-2 gap-x-4 gap-y-3 p-4 sm:gap-x-8">
      {series.map(({ name, orders }) => (
        <section key={name} className="flex min-h-0 min-w-0 flex-col gap-1">
          <div className="flex items-center justify-between gap-1 text-xs">
            <span className="text-muted-foreground">{name}</span>
            <span className="text-primary font-semibold tabular-nums">{orders[orders.length - 1]}</span>
          </div>
          <LineChart
            data={months.map((month, i) => ({ month, orders: orders[i] }))}
            config={chartConfig}
            syncId="shop-products"
            xDataKey="month"
            className="min-h-16 w-full flex-1"
            ariaLabel={name + " orders from January to June"}
          >
            <LineChart.Grid />
            <LineChart.YAxis
              min={0}
              max={100}
              hideDots
              tickFormatter={(value) => (Number(value) === 0 || Number(value) === 100 ? String(value) : "")}
            />
            <LineChart.Tooltip />
            <LineChart.Line dataKey="orders" strokeWidth={2}>
              <LineChart.Dot variant="border" />
            </LineChart.Line>
          </LineChart>
          <div aria-hidden className="text-muted-foreground flex justify-between ps-8 pe-1 text-[11px]">
            <span>{months[0]}</span>
            <span>{months[months.length - 1]}</span>
          </div>
        </section>
      ))}
    </div>
  );
}
