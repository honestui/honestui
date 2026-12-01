"use client";

import { useState } from "react";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";
import { Button } from "@/registry/default/ui/button";

// Scenario: An onboarding report that explains the chosen step
const data = [
  { stage: "Signed up", people: 2400, note: "Everyone who confirmed an email address." },
  { stage: "Added profile", people: 1850, note: "550 people left here. Most closed the photo upload." },
  { stage: "Invited team", people: 940, note: "910 people left here, the largest loss in the flow." },
  { stage: "Active", people: 780, note: "160 people did not return within seven days." },
];

const chartConfig = {
  people: { label: "People", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleSelectFunnelChart() {
  const [selected, setSelected] = useState(2);

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 text-xs">
      <FunnelChart
        data={data}
        config={chartConfig}
        nameKey="stage"
        dataKey="people"
        className="min-h-48 flex-1"
        onStageClick={(stage) => setSelected(stage.index)} // [!code highlight]
      >
        <FunnelChart.Axis />
        <FunnelChart.Labels />
        <FunnelChart.Tooltip />
        <FunnelChart.Funnel isClickable /> {/* [!code highlight] */}
      </FunnelChart>
      <div className="flex flex-wrap justify-center gap-2">
        {data.map((row, index) => (
          <Button
            key={row.stage}
            size="sm"
            variant={index === selected ? "default" : "outline"}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {row.stage}
          </Button>
        ))}
      </div>
      <p className="text-muted-foreground text-center" aria-live="polite">
        {data[selected].note}
      </p>
    </div>
  );
}
