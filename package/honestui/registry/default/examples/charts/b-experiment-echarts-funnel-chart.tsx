"use client";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";

// Scenario: The same signup steps with the current form and a shorter one
const STAGES = ["Opened", "Started", "Verified", "Joined"];
const groups = [
  { name: "Current form", counts: [5040, 2870, 1960, 1310], ring: "border-[#a1a1aa]", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
  { name: "Shorter form", counts: [5020, 3510, 2560, 1720], ring: "border-[#2f6bff]", colors: { light: ["#2f6bff"], dark: ["#4c86ff"] } },
];

const rate = (counts: number[]) => (counts[3] / counts[0]) * 100;
const UPLIFT = (rate(groups[1].counts) / rate(groups[0].counts) - 1) * 100;

export function ExperimentFunnelChart() {
  return (
    <div className="grid h-full w-full grid-cols-2 gap-x-6 p-4 sm:gap-x-12">
      {groups.map(({ name, counts, ring, colors }, index) => {
        const config: ChartConfig = { people: { label: "People", colors } };
        return (
          <section key={name} className="flex min-w-0 flex-col">
            <h3 className="text-muted-foreground flex items-center gap-2 text-sm">
              <span aria-hidden className={`size-3 rounded-full border-2 ${ring}`} />
              <span className="truncate">{name}</span>
            </h3>
            <span className="text-primary mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              {rate(counts).toFixed(1)}%
            </span>
            <span className={index === 1 ? "text-emerald-600 dark:text-emerald-500" : "text-muted-foreground"}>
              {index === 1 ? `+${UPLIFT.toFixed(0)}% joined` : "joined"}
            </span>
            <FunnelChart
              data={STAGES.map((stage, step) => ({ stage, people: counts[step] }))}
              config={config}
              nameKey="stage"
              dataKey="people"
              className="mt-3 min-h-40 w-full flex-1"
            >
              <FunnelChart.Tooltip valueFormatter={(value) => value.toLocaleString("en-US")} />
              <FunnelChart.Funnel radius={6} showDropOff={false} />
            </FunnelChart>
            <ul className="text-muted-foreground grid grid-cols-4 px-2 text-center text-[10px]">
              {STAGES.map((stage) => (
                <li key={stage} className="max-sm:nth-2:invisible max-sm:nth-3:invisible">{stage}</li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
