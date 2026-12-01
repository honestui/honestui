"use client";

import { WaterfallChart, computeWaterfall, type ChartConfig } from "@/registry/default/charts/waterfall-chart";

// Scenario: A monthly subscription report with the same steps in a table
const data = [
  { step: "June", revenue: 84, isTotal: true },
  { step: "New", revenue: 14 },
  { step: "Add-ons", revenue: 6 },
  { step: "Canceled", revenue: -9 },
  { step: "July", isTotal: true },
];

const chartConfig = {
  increase: { label: "Added", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  decrease: { label: "Lost", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
  total: { label: "Recurring revenue", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

const steps = computeWaterfall(data, "step", "revenue", "isTotal"); // [!code highlight]

export function ExampleTableWaterfallChart() {
  return (
    <div className="grid w-full max-w-2xl items-center gap-6 p-4 text-xs sm:grid-cols-[1fr_13rem]">
      <WaterfallChart
        data={data}
        config={chartConfig}
        xDataKey="step"
        valueDataKey="revenue"
        totalDataKey="isTotal"
        className="h-64 w-full"
      >
        <WaterfallChart.XAxis />
        <WaterfallChart.Tooltip valueFormatter={(value) => `$${value}k`} />
        <WaterfallChart.Bars showValues />
      </WaterfallChart>
      <table className="w-full">
        <caption className="sr-only">Recurring revenue steps, in thousands of dollars</caption>
        <thead>
          <tr className="text-muted-foreground border-b text-left">
            <th className="pb-2 font-medium">Step</th>
            <th className="pb-2 text-right font-medium">Change</th>
            <th className="pb-2 text-right font-medium">Total</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => (
            <tr key={step.label} className="border-b last:border-0">
              <td className="py-2">{step.label}</td>
              <td className="py-2 text-right font-mono tabular-nums">
                {step.kind === "total" ? "" : `${step.value < 0 ? "−" : "+"}$${Math.abs(step.value)}k`}
              </td>
              <td className="py-2 text-right font-mono tabular-nums">${step.runningTotal}k</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
