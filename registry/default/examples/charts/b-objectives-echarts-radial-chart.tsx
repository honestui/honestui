"use client";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

// Scenario: Four quarterly objectives as nested rings
const objectives = [
  { key: "activation", label: "Activation", progress: 82, swatch: "bg-[#7c3aed] dark:bg-[#a78bfa]" },
  { key: "speed", label: "Load time", progress: 71, swatch: "bg-[#4f46e5] dark:bg-[#818cf8]" },
  { key: "hiring", label: "Hiring", progress: 50, swatch: "bg-[#0284c7] dark:bg-[#38bdf8]" },
  { key: "churn", label: "Churn", progress: 34, swatch: "bg-[#059669] dark:bg-[#34d399]" },
];

const chartConfig = {
  progress: { label: "Progress" },
  activation: { label: "Activation", colors: { light: ["#7c3aed", "#c084fc"], dark: ["#a78bfa", "#c4b5fd"] } },
  speed: { label: "Load time", colors: { light: ["#4f46e5", "#818cf8"], dark: ["#818cf8", "#a5b4fc"] } },
  hiring: { label: "Hiring", colors: { light: ["#0284c7", "#38bdf8"], dark: ["#38bdf8", "#7dd3fc"] } },
  churn: { label: "Churn", colors: { light: ["#059669", "#34d399"], dark: ["#34d399", "#6ee7b7"] } },
} satisfies ChartConfig;

const AVERAGE = Math.round(objectives.reduce((sum, row) => sum + row.progress, 0) / objectives.length);

export function ObjectivesRadialChart() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-4 sm:flex-row sm:gap-10">
      <div className="aspect-square w-52 shrink-0 sm:w-[42%] sm:max-w-72">
        <RadialChart
          data={objectives}
          dataKey="progress"
          nameKey="key"
          config={chartConfig}
          max={100}
          innerRadius="38%"
          className="h-full w-full"
        >
          <RadialChart.Bar />
          <RadialChart.Center value={`${AVERAGE}%`} label="Quarter 4" valueFormatter={(value) => `${value}%`} />
        </RadialChart>
      </div>
      <div className="flex w-full min-w-0 flex-col justify-center sm:flex-1">
        {objectives.map(({ key, label, progress, swatch }) => (
          <div key={key} className="flex items-center gap-2 py-1.5 sm:py-2">
            <span aria-hidden className={`size-2.5 shrink-0 rounded-[3px] ${swatch}`} />
            <span className="text-muted-foreground text-xs">{label}</span>
            <span className="text-primary ml-auto text-xs font-semibold tabular-nums">{progress}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
