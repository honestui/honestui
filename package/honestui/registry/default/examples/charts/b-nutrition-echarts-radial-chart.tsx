"use client";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

// Scenario: Three nutrients, each a ring of its own
const nutrients = [
  { key: "protein", label: "Protein", eaten: 84, goal: 120, colors: ["#fb7185", "#e11d48"] },
  { key: "carbs", label: "Carbs", eaten: 168, goal: 240, colors: ["#fcd34d", "#f59e0b"] },
  { key: "fat", label: "Fat", eaten: 52, goal: 70, colors: ["#7dd3fc", "#0284c7"] },
];

export function NutritionRadialChart() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-4 p-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-semibold tracking-tight sm:text-xl">Today</span>
        <span className="text-muted-foreground text-xs">Grams of goal</span>
      </div>
      <div className="my-auto grid grid-cols-3 gap-3 sm:gap-8">
        {nutrients.map(({ key, label, eaten, goal, colors }) => {
          const config: ChartConfig = { [key]: { label, colors: { light: colors, dark: colors } } };
          return (
            <div key={key} className="flex min-w-0 flex-col items-center gap-3">
              <div className="relative aspect-square w-full max-w-44">
                <RadialChart
                  data={[{ name: key, eaten }]}
                  dataKey="eaten"
                  nameKey="name"
                  config={config}
                  max={goal}
                  innerRadius="84%"
                  className="h-full w-full"
                  ariaLabel={`${label}: ${eaten} of ${goal} grams`}
                >
                  <RadialChart.Bar />
                </RadialChart>
                <div className="pointer-events-none absolute inset-[15%] flex flex-col items-center justify-center rounded-full bg-black/4 dark:bg-white/5">
                  <span className="text-primary text-xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
                    {eaten}
                  </span>
                  <span className="text-muted-foreground mt-1 text-[10px] sm:text-xs">of {goal}</span>
                </div>
              </div>
              <span className="text-primary text-xs font-medium sm:text-sm">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
