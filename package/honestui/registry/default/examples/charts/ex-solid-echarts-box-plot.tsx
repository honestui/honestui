"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Time to resolve a ticket
const data = [
  { name: "Billing", values: [4, 6, 8, 9, 11, 13, 14, 17, 23, 26] },
  { name: "Access", values: [2, 3, 4, 4, 5, 6, 6, 7, 8, 9, 12] },
  { name: "Returns", values: [11, 16, 18, 23, 25, 28, 33, 34, 36, 47] },
  { name: "Setup", values: [5, 7, 10, 11, 11, 14, 16, 18, 20, 22, 32] },
];

const chartConfig = {
  Billing: { label: "Billing", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  Access: { label: "Access", colors: { light: ["#059669"], dark: ["#10b981"] } },
  Returns: { label: "Returns", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  Setup: { label: "Setup", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function SolidBoxPlot() {
  return (
    <BoxPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis tickFormatter={(value) => `${value} min`} />
      <BoxPlot.Tooltip valueFormatter={(value) => `${value} min`} />
      <BoxPlot.Boxes variant="solid" radius={5} />
    </BoxPlot>
  );
}
