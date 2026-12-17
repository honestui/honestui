"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Loading

const chartConfig = {
  start: { label: "2019", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "2026", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Car: { label: "Car", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Train: { label: "Train", colors: { light: ["#059669"], dark: ["#10b981"] } },
  Bicycle: { label: "Bicycle", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  Bus: { label: "Bus", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Walk: { label: "Walk", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function LoadingStateSlopeChart() {
  return (
    <SlopeChart data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <SlopeChart.Tooltip />
      <SlopeChart.Lines />
    </SlopeChart>
  );
}
