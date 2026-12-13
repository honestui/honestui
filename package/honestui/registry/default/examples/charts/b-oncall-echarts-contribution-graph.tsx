"use client";

import { ContributionGraph, type ChartConfig } from "@/registry/default/charts/contribution-graph";

// Scenario: Alerts sent to the on-call engineer over six months, as dots
const DAY = 86_400_000;
const START = Date.UTC(2026, 5, 1);
const incidents: Record<number, number> = { 17: 9, 18: 6, 64: 12, 65: 7, 66: 4, 121: 8, 150: 11, 151: 5 };
const days = Array.from({ length: 183 }, (_, index) => {
  const date = new Date(START + index * DAY);
  const usual = Math.sin(index * 1.37) + Math.cos(index * 0.61) + (date.getUTCDay() === 2 ? 1.3 : -0.4);
  return {
    date: date.toISOString().slice(0, 10),
    alerts: incidents[index] ?? Math.max(0, Math.round(usual)),
  };
});

const total = days.reduce((sum, day) => sum + day.alerts, 0);
const quiet = days.filter((day) => day.alerts === 0).length;

const chartConfig = {
  alerts: { label: "Alerts", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function OncallContributionGraph() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <ContributionGraph
        data={days}
        config={chartConfig}
        dateKey="date"
        valueKey="alerts"
        range={[days[0].date, days[days.length - 1].date]}
        weekStart={1}
        className="min-h-44 w-full flex-1"
      >
        <ContributionGraph.Months />
        <ContributionGraph.Tooltip />
        <ContributionGraph.Cells thresholds={[1, 3, 5, 8]} maxSize={24} radius={99} gap={5} />
      </ContributionGraph>
      <div className="mt-5 flex items-end justify-between gap-4">
        <p className="text-primary text-base font-semibold tracking-tight sm:text-lg">
          {quiet} quiet days
          <span className="text-muted-foreground"> and {total} alerts</span>
        </p>
        <div aria-hidden className="text-muted-foreground flex items-center gap-1.5 text-xs">
          Fewer
          {["opacity-10", "opacity-30", "opacity-60", "opacity-100"].map((level) => (
            <span key={level} className={`bg-primary size-2.5 rounded-full ${level}`} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
