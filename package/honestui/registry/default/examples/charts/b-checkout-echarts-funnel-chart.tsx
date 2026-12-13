"use client";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";

// Scenario: Checkout steps as one narrowing shape, with the counts above it
const data = [
  { stage: "Cart", people: 9870 },
  { stage: "Address", people: 6420 },
  { stage: "Delivery", people: 5610 },
  { stage: "Payment", people: 3780 },
  { stage: "Ordered", people: 3290 },
];

const chartConfig = {
  people: { label: "Shoppers", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  Cart: { label: "Cart", colors: { light: ["#4f46e5"], dark: ["#6366f1"] } },
  Address: { label: "Address", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Delivery: { label: "Delivery", colors: { light: ["#c026d3"], dark: ["#d946ef"] } },
  Payment: { label: "Payment", colors: { light: ["#e11d48"], dark: ["#f43f5e"] } },
  Ordered: { label: "Ordered", colors: { light: ["#f97316"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const DOTS = ["#4f46e5", "#7c3aed", "#c026d3", "#e11d48", "#f97316"];

export function CheckoutFunnelChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <dl className="grid grid-cols-5">
        {data.map(({ stage, people }, index) => (
          <div key={stage} className="border-border flex flex-col gap-1.5 border-l px-2 first:border-l-0 first:pl-0 sm:px-4">
            <dt className="text-primary flex items-center gap-1.5 text-[10px] font-medium sm:text-xs">
              <span aria-hidden className="hidden size-2 rounded-[2px] sm:block" style={{ backgroundColor: DOTS[index] }} />
              {stage}
            </dt>
            <dd className="text-primary text-sm font-semibold tracking-tight tabular-nums sm:text-xl">
              {Math.round((people / data[0].people) * 100)}
              <span className="text-muted-foreground ml-0.5 text-xs font-light sm:text-sm">%</span>
            </dd>
          </div>
        ))}
      </dl>
      <FunnelChart data={data} config={chartConfig} nameKey="stage" dataKey="people" className="mt-4 min-h-44 w-full flex-1">
        <FunnelChart.Tooltip variant="frosted-glass" valueFormatter={(value) => value.toLocaleString("en-US")} />
        <FunnelChart.Funnel variant="tapered" />
      </FunnelChart>
    </div>
  );
}
