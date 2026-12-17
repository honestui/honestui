"use client";

import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";

// Scenario: Population pyramid
const data = [
  { age: "80+", men: 86, women: 149 },
  { age: "70–79", men: 186, women: 218 },
  { age: "60–69", men: 278, women: 299 },
  { age: "50–59", men: 319, women: 338 },
  { age: "40–49", men: 365, women: 371 },
  { age: "30–39", men: 424, women: 402 },
  { age: "20–29", men: 393, women: 387 },
  { age: "10–19", men: 346, women: 334 },
  { age: "0–9", men: 278, women: 260 },
];
const chartConfig = {
  men: { label: "Men", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  women: { label: "Women", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;
const max = Math.max(...data.flatMap((row) => [row.men, row.women]));
const sides = ["men", "women"] as const;
export function PopulationBarChart() {
  return (
    <div className="grid h-full w-full grid-cols-[1fr_auto_1fr] grid-rows-[auto_1fr] gap-x-3 gap-y-4 p-4 text-xs">
      {sides.map((key, i) => (
        <div key={key} className={i === 0 ? "col-start-1 row-start-1 text-end" : "col-start-3 row-start-1"}>
          <span className="text-muted-foreground">{chartConfig[key].label}</span>
          <div className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {data.reduce((total, row) => total + row[key], 0).toLocaleString()}
          </div>
        </div>
      ))}
      <span className="text-muted-foreground col-start-2 row-start-1 self-end text-center">Age</span>
      <div
        className="text-muted-foreground col-start-2 row-start-2 grid text-center text-[11px] tabular-nums"
        style={{ gridTemplateRows: "repeat(" + data.length + ",1fr)" }}
      >
        {data.map((row) => (
          <span className="self-center" key={row.age}>
            {row.age}
          </span>
        ))}
      </div>
      {sides.map((key, i) => (
        <BarChart
          key={key}
          data={data}
          config={chartConfig}
          layout="horizontal"
          xDataKey="age"
          barRadius={2}
          syncId="population-age"
          ariaLabel={chartConfig[key].label + " by age, oldest first"}
          className={
            i === 0
              ? "col-start-1 row-start-2 h-full min-h-52 w-full"
              : "col-start-3 row-start-2 h-full min-h-52 w-full"
          }
          chartOptions={{
            grid: { left: 0, top: 0, right: 0, bottom: 0 },
            xAxis: { type: "value", inverse: i === 0, min: 0, max, show: false },
          }}
        >
          <BarChart.Tooltip />
          <BarChart.Bar dataKey={key} />
        </BarChart>
      ))}
    </div>
  );
}
