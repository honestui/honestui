"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";

// Scenario: Average room temperature, with a draggable range beside the grid
const rooms = ["Lobby", "Studio", "Library", "Kitchen", "Server room"];
const hours = ["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
const readings = [
  [17, 19, 21, 22, 21, 19],
  [18, 20, 22, 23, 22, 20],
  [18, 19, 20, 21, 21, 20],
  [19, 22, 26, 24, 27, 21],
  [23, 24, 25, 26, 25, 24],
];

const data = rooms.flatMap((room, r) => hours.map((hour, h) => ({ room, hour, celsius: readings[r][h] })));

const chartConfig = {
  celsius: {
    label: "Temperature",
    colors: { light: ["#0369a1", "#e2e8f0", "#c2410c"], dark: ["#38bdf8", "#334155", "#fb923c"] },
  },
} satisfies ChartConfig;

const degrees = (value: number) => `${Math.round(value)}°C`;

export function ExampleLegendHeatmap() {
  return (
    <Heatmap
      data={data}
      config={chartConfig}
      xDataKey="hour"
      yDataKey="room"
      valueDataKey="celsius"
      className="h-full w-full p-4"
      ariaLabel="Room temperature through the day. The kitchen is hottest, at 27 degrees at 18:00."
    >
      <Heatmap.XAxis />
      <Heatmap.YAxis />
      <Heatmap.Legend orient="vertical" align="right" calculable realtime minLabel="Cool" maxLabel="Warm" valueFormatter={degrees} /> {/* [!code highlight] */}
      <Heatmap.Tooltip valueFormatter={degrees} />
      <Heatmap.Cells />
    </Heatmap>
  );
}
