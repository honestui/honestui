"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";
import { useState } from "react";

// Scenario: How many of ten teammates are free in each hour, to find a meeting time
const HOURS = ["09", "10", "11", "12", "13", "14", "15", "16"];
const free: Record<string, number[]> = {
  Mon: [2, 4, 5, 3, 6, 7, 5, 4],
  Tue: [5, 7, 8, 4, 7, 9, 8, 6],
  Wed: [4, 6, 6, 3, 5, 6, 4, 3],
  Thu: [6, 9, 10, 5, 8, 8, 7, 5],
  Fri: [7, 8, 7, 4, 4, 3, 2, 1],
};

const DAY_NAMES: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
};

const data = Object.entries(free).flatMap(([day, counts]) =>
  counts.map((people, index) => ({ day, hour: HOURS[index], people })),
);
const BEST = data.reduce((top, slot) => (slot.people > top.people ? slot : top));

const chartConfig = {
  people: { label: "Free", colors: { light: ["#f7fee7", "#bef264", "#4d7c0f"], dark: ["#1a2e05", "#4d7c0f", "#d9f99d"] } },
} satisfies ChartConfig;

export function MeetingHeatmap() {
  const [slot, setSlot] = useState(BEST);

  return (
    <div className="flex h-full w-full flex-col p-4">
      <div aria-live="polite" className="mb-4 flex items-center justify-between gap-4">
        <span className="text-primary text-xl font-semibold tracking-tight sm:text-3xl">
          {DAY_NAMES[slot.day]} at {slot.hour}:00
        </span>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-lime-100 px-3 py-1 text-xs font-medium text-lime-900 tabular-nums dark:bg-lime-950 dark:text-lime-200">
          <span aria-hidden className="size-1.5 rounded-full bg-lime-500" />
          {slot.people} of 10 free
        </span>
      </div>
      <Heatmap
        data={data}
        config={chartConfig}
        xDataKey="hour"
        yDataKey="day"
        valueDataKey="people"
        min={0}
        max={10}
        className="min-h-44 w-full flex-1"
        onCellClick={(cell) => setSlot(cell.datum)}
      >
        <Heatmap.XAxis />
        <Heatmap.YAxis />
        <Heatmap.Tooltip valueFormatter={(value) => `${value} of 10`} />
        <Heatmap.Cells radius={8} gap={4} isClickable />
      </Heatmap>
    </div>
  );
}
