"use client";

import { ContributionGraph, type ChartConfig } from "@/registry/default/charts/contribution-graph";

// Scenario: Bird sightings recorded each day, three years one above the other
const DAY = 86_400_000;
function sightings(year: number, strength: number) {
  const start = Date.UTC(year, 0, 1);
  const length = (Date.UTC(year + 1, 0, 1) - start) / DAY;
  return Array.from({ length }, (_, index) => {
    // Migration peaks in spring and again in autumn.
    const spring = Math.exp(-(((index - 122) / 24) ** 2));
    const autumn = Math.exp(-(((index - 272) / 30) ** 2)) * 0.8;
    const noise = 0.5 + 0.5 * Math.abs(Math.sin(index * 1.93 + year));
    const count = Math.round((3 + (spring + autumn) * 46) * noise * strength);
    return { date: new Date(start + index * DAY).toISOString().slice(0, 10), birds: index % 9 === 4 ? 0 : count };
  });
}

const years = [
  { year: 2025, days: sightings(2025, 1.08) },
  { year: 2024, days: sightings(2024, 0.91) },
  { year: 2023, days: sightings(2023, 0.82) },
];

const chartConfig = {
  birds: {
    label: "Birds",
    colors: { light: ["#bae6fd", "#38bdf8", "#0284c7", "#0c4a6e"], dark: ["#082f49", "#075985", "#0284c7", "#7dd3fc"] },
  },
} satisfies ChartConfig;

export function BirdsContributionGraph() {
  return (
    <div className="flex w-full flex-col gap-5 p-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-medium tracking-tight sm:text-lg">Marsh Point</span>
        <span className="text-muted-foreground text-xs">Birds counted each day</span>
      </div>
      {years.map(({ year, days }) => (
        <div key={year} className="grid items-center gap-x-6 gap-y-1 sm:grid-cols-[5rem_minmax(0,1fr)]">
          <div className="flex items-baseline justify-between sm:flex-col sm:gap-0.5">
            <span className="text-muted-foreground text-xs tabular-nums">{year}</span>
            <span className="text-primary text-xl font-semibold tracking-tight tabular-nums">
              {days.reduce((sum, day) => sum + day.birds, 0).toLocaleString("en-US")}
            </span>
          </div>
          <div className="no-scrollbar min-w-0 overflow-x-auto">
            <ContributionGraph
              data={days}
              config={chartConfig}
              dateKey="date"
              valueKey="birds"
              range={year}
              className="h-22 w-full min-w-[28rem]"
            >
              <ContributionGraph.Tooltip valueFormatter={(value) => `${value} birds`} />
              {/* Fixed levels keep a color meaning the same count in every year. */}
              <ContributionGraph.Cells thresholds={[1, 10, 20, 35]} radius={2} gap={2} />
            </ContributionGraph>
          </div>
        </div>
      ))}
    </div>
  );
}
