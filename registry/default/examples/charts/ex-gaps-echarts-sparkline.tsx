"use client";

import { Sparkline, type ChartConfig } from "@/registry/default/charts/sparkline";

// Scenario: A sensor that went offline for three hours
const data = [21.2, 21.6, 22.1, 22.4, null, null, null, 23.6, 23.1, 22.7, 22.2, 21.8].map((celsius, index) => ({
  hour: `${String(index + 8).padStart(2, "0")}:00`,
  celsius,
}));

const chartConfig = {
  celsius: { label: "Temperature", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const rows = [
  { name: "Gap shown", connect: false },
  { name: "Gap joined", connect: true },
];

export function ExampleSparklineGaps() {
  return (
    <div className="grid w-full max-w-md gap-5 text-xs">
      {rows.map((row) => (
        <div key={row.name} className="flex items-center gap-6">
          <span className="text-muted-foreground w-16">{row.name}</span>
          <Sparkline
            data={data}
            config={chartConfig}
            dataKey="celsius"
            xDataKey="hour"
            connectNulls={row.connect} // [!code highlight]
            className="h-12 flex-1"
          >
            <Sparkline.Dot points="last" />
            <Sparkline.Tooltip valueFormatter={(value) => `${value}°C`} />
          </Sparkline>
        </div>
      ))}
    </div>
  );
}
