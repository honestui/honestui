"use client";

import { AreaChart } from "@/registry/default/charts/area-chart";
import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";
import { ComboChart } from "@/registry/default/charts/combo-chart";
import { LineChart } from "@/registry/default/charts/line-chart";
import { PieChart } from "@/registry/default/charts/pie-chart";
import { ScatterChart } from "@/registry/default/charts/scatter-chart";

// Scenario: One online store, six ways to look at it (sample data)
const days = [
  { day: "Mon", online: 182, store: 124, rate: 2.1 },
  { day: "Tue", online: 214, store: 131, rate: 2.4 },
  { day: "Wed", online: 198, store: 152, rate: 1.9 },
  { day: "Thu", online: 246, store: 148, rate: 2.2 },
  { day: "Fri", online: 291, store: 187, rate: 2.8 },
  { day: "Sat", online: 268, store: 224, rate: 3.1 },
];

const mix = [
  { channel: "online", orders: 1399 },
  { channel: "store", orders: 966 },
];

const baskets = [
  { items: 1, spend: 18 },
  { items: 2, spend: 34 },
  { items: 2, spend: 41 },
  { items: 3, spend: 48 },
  { items: 4, spend: 77 },
  { items: 5, spend: 82 },
  { items: 6, spend: 118 },
];

const chartConfig = {
  online: { label: "Online orders", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  store: { label: "Store orders", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
  rate: { label: "Returns %", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  spend: { label: "Basket value", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const size = "h-40 w-full";

export function ExampleChartGallery() {
  const charts = [
    {
      title: "Orders over time",
      chart: (
        <LineChart data={days} config={chartConfig} className={size}>
          <LineChart.XAxis dataKey="day" />
          <LineChart.Tooltip />
          <LineChart.Line dataKey="online" strokeWidth={1.5} />
          <LineChart.Line dataKey="store" strokeWidth={1.5} />
        </LineChart>
      ),
    },
    {
      title: "Total volume",
      chart: (
        <AreaChart data={days} config={chartConfig} stackType="stacked" className={size}>
          <AreaChart.XAxis dataKey="day" />
          <AreaChart.Tooltip />
          <AreaChart.Area dataKey="online" strokeVariant="solid" />
          <AreaChart.Area dataKey="store" strokeVariant="solid" />
        </AreaChart>
      ),
    },
    {
      title: "Day against day",
      chart: (
        <BarChart data={days} config={chartConfig} className={size}>
          <BarChart.XAxis dataKey="day" />
          <BarChart.Tooltip />
          <BarChart.Bar dataKey="online" />
          <BarChart.Bar dataKey="store" />
        </BarChart>
      ),
    },
    {
      title: "Share of orders",
      chart: (
        <PieChart data={mix} dataKey="orders" nameKey="channel" config={chartConfig} className={size}>
          <PieChart.Tooltip />
          <PieChart.Pie innerRadius="55%" paddingAngle={3} cornerRadius={4} />
        </PieChart>
      ),
    },
    {
      title: "Items and basket value",
      chart: (
        <ScatterChart data={baskets} config={chartConfig} xDataKey="items" yDataKey="spend" className={size}>
          <ScatterChart.Grid />
          <ScatterChart.Tooltip />
          <ScatterChart.Scatter dataKey="spend" />
        </ScatterChart>
      ),
    },
    {
      title: "Orders with return rate",
      chart: (
        <ComboChart data={days} config={chartConfig} className={size}>
          <ComboChart.XAxis dataKey="day" />
          <ComboChart.Tooltip />
          <ComboChart.Bar dataKey="online" />
          <ComboChart.Line dataKey="rate" yAxisId="right" />
        </ComboChart>
      ),
    },
  ];

  return (
    <div className="grid w-full grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
      {charts.map(({ title, chart }) => (
        <figure key={title} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-foreground text-xs font-medium">{title}</figcaption>
          {chart}
        </figure>
      ))}
    </div>
  );
}
