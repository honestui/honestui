"use client";

import { ContributionGraph, type ChartConfig } from "@/registry/default/charts/contribution-graph";

// Scenario: A year of reading minutes, with the totals and streaks worked out from the days
const DAY = 86_400_000;
const END = Date.UTC(2026, 10, 30);
const days = Array.from({ length: 365 }, (_, index) => {
  const time = END - (364 - index) * DAY;
  const weekend = [0, 6].includes(new Date(time).getUTCDay());
  const rhythm = Math.sin(index * 0.71) + Math.cos(index * 0.23) + Math.sin(index * 2.9) * 0.6 + (weekend ? 0.7 : 0.1);
  const streaking = index > 352 || (index > 208 && index < 246);
  const minutes = streaking ? 24 + Math.abs(rhythm) * 14 : rhythm < -0.35 ? 0 : 8 + rhythm * 20;
  return { date: new Date(time).toISOString().slice(0, 10), minutes: Math.max(0, Math.round(minutes)) };
});

const streaks = days.reduce(
  ({ longest, current }, day) => {
    const next = day.minutes > 0 ? current + 1 : 0;
    return { longest: Math.max(longest, next), current: next };
  },
  { longest: 0, current: 0 },
);
const total = days.reduce((sum, day) => sum + day.minutes, 0);

const chartConfig = {
  minutes: {
    label: "Minutes",
    colors: { light: ["#fed7aa", "#fb923c", "#ea580c", "#7c2d12"], dark: ["#431407", "#9a3412", "#ea580c", "#fdba74"] },
  },
} satisfies ChartConfig;

const STATS = [
  { label: "Streak", value: streaks.current },
  { label: "Longest", value: streaks.longest },
];

export function ReadingContributionGraph() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col justify-center gap-10 p-4">
      <div className="flex items-start justify-between gap-5">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">A year of reading</span>
          <span className="text-primary text-4xl leading-none font-semibold tracking-tight sm:text-5xl">
            {Math.round(total / 60)}
            <span className="text-muted-foreground ml-1.5 text-lg font-light">hours</span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-5 text-right">
          {STATS.map(({ label, value }) => (
            <div key={label}>
              <p className="text-muted-foreground text-[10px] tracking-wide uppercase">{label}</p>
              <p className="text-primary text-lg font-semibold tabular-nums">{value} d</p>
            </div>
          ))}
        </div>
      </div>
      <div className="no-scrollbar min-w-0 overflow-x-auto">
        <ContributionGraph
          data={days}
          config={chartConfig}
          dateKey="date"
          valueKey="minutes"
          className="h-36 w-full min-w-[34rem]"
        >
          <ContributionGraph.Months />
          <ContributionGraph.Tooltip variant="frosted-glass" valueFormatter={(value) => `${value} min`} />
          <ContributionGraph.Cells thresholds={[1, 20, 35, 50]} radius={3} gap={3} />
        </ContributionGraph>
      </div>
    </div>
  );
}
