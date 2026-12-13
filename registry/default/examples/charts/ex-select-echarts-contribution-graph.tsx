"use client";

import { useState } from "react";

import { ContributionGraph, type ChartConfig } from "@/registry/default/charts/contribution-graph";
import { Button } from "@/registry/default/ui/button";

// Scenario: A team's shipped orders, with the chosen day written above the graph
const start = Date.UTC(2025, 6, 1);
const data = Array.from({ length: 184 }, (_, index) => {
  const date = new Date(start + index * 86_400_000);
  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6;
  return {
    date: date.toISOString().slice(0, 10),
    orders: weekend ? (index * 5) % 9 : 12 + ((index * 17) % 31) + Math.round(index / 12),
  };
});

const chartConfig = {
  orders: { label: "Orders", colors: { light: ["#0369a1"], dark: ["#38bdf8"] } },
} satisfies ChartConfig;

const longDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export function ExampleSelectContributionGraph() {
  const [index, setIndex] = useState(141);
  const day = data[index];

  return (
    <div className="flex h-full w-full flex-col p-4 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-1" aria-live="polite">
          <span className="text-muted-foreground">{longDate(day.date)}</span>
          <span className="text-foreground text-base font-medium tabular-nums">{day.orders} orders shipped</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
            Previous day
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={index === data.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            Next day
          </Button>
        </div>
      </div>
      <ContributionGraph
        data={data}
        config={chartConfig}
        dateKey="date"
        valueKey="orders"
        range={["2025-07-01", "2025-12-31"]}
        className="min-h-0 flex-1"
        onDayClick={(clicked) => setIndex(data.findIndex((row) => row.date === clicked.date))} // [!code highlight]
      >
        <ContributionGraph.Months />
        <ContributionGraph.Weekdays />
        <ContributionGraph.Legend />
        <ContributionGraph.Tooltip />
        <ContributionGraph.Cells isClickable maxSize={18} /> {/* [!code highlight] */}
      </ContributionGraph>
    </div>
  );
}
