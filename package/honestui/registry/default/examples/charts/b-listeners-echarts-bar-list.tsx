"use client";

import { BarList, type ChartConfig } from "@/registry/default/charts/bar-list";

// Scenario: Podcast plays by episode in one month
const episodes = [
  { name: "The harbor that moved", plays: 18420 },
  { name: "Counting birds at night", plays: 14760 },
  { name: "A map with no roads", plays: 11230 },
  { name: "Salt, part two", plays: 8940 },
  { name: "Salt, part one", plays: 7650 },
];

const chartConfig = {
  plays: {
    label: "Plays",
    colors: { light: ["#fb923c", "#ec4899", "#8b5cf6"], dark: ["#fb923c", "#f472b6", "#a78bfa"] },
  },
} satisfies ChartConfig;

const TOTAL = episodes.reduce((sum, { plays }) => sum + plays, 0);

export function ListenersBarList() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-8 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">Field Notes</span>
          <span className="text-muted-foreground max-w-[26ch] text-xs leading-relaxed">
            The five most played episodes in November
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {TOTAL.toLocaleString("en-US")}
          </span>
          <span className="text-muted-foreground text-xs">Plays</span>
        </div>
      </div>
      <BarList
        data={episodes}
        config={chartConfig}
        nameKey="name"
        valueKey="plays"
        variant="track"
        className="gap-2"
      />
    </div>
  );
}
