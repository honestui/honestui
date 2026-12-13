"use client";

import { RadarChart, type ChartConfig } from "@/registry/default/charts/radar-chart";

// Scenario: A midfielder's percentiles on a round target
const skills = [
  { skill: "Passing", player: 91 },
  { skill: "Chances", player: 84 },
  { skill: "Dribbling", player: 67 },
  { skill: "Pressing", player: 73 },
  { skill: "Tackling", player: 38 },
  { skill: "Aerial", player: 42 },
  { skill: "Shooting", player: 58 },
  { skill: "Carrying", player: 79 },
];

const chartConfig = {
  player: { label: "Percentile", colors: { light: ["#E43861"], dark: ["#E43861"] } },
} satisfies ChartConfig;

export function ScoutingRadarChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-[10px] tracking-wide uppercase">Scouting</span>
          <span className="text-primary text-base leading-tight font-semibold tracking-tight sm:text-xl">
            Central midfielder, 24
          </span>
        </div>
        <span className="text-muted-foreground shrink-0 text-[10px] sm:text-xs">Percentile of 148 players</span>
      </div>
      <RadarChart data={skills} nameKey="skill" config={chartConfig} max={100} className="mt-2 min-h-64 w-full flex-1">
        <RadarChart.Grid shape="circle" variant="filled" rings={5} spokes={false} />
        <RadarChart.Axis
          tickFormatter={(name, index) => `${name}\n${skills[index]?.player ?? ""}`}
        />
        <RadarChart.Tooltip />
        <RadarChart.Radar dataKey="player" strokeWidth={2} dot="colored-border" fillOpacity={0.16} />
      </RadarChart>
    </div>
  );
}
