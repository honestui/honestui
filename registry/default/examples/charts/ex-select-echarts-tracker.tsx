"use client";

import { useState } from "react";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";

// Scenario: Nightly backup runs, with the chosen run explained below
const problems: Record<number, { status: string; note: string }> = {
  6: { status: "late", note: "Finished 40 minutes late because the disk was busy." },
  15: { status: "failed", note: "Stopped after a network timeout. It ran again at 03:20." },
  22: { status: "late", note: "Finished 15 minutes late during a system update." },
};

const runs = Array.from({ length: 30 }, (_, index) => ({
  night: `Nov ${index + 1}`,
  minutes: 18 + ((index * 5) % 9) + (problems[index]?.status === "late" ? 25 : 0),
  status: problems[index]?.status ?? "complete",
  note: problems[index]?.note ?? "Finished on time.",
}));

const chartConfig = {
  complete: { label: "Complete", colors: { light: ["#059669"], dark: ["#34d399"] } },
  late: { label: "Late", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
  failed: { label: "Failed", colors: { light: ["#dc2626"], dark: ["#f87171"] } },
} satisfies ChartConfig;

export function ExampleTrackerSelect() {
  const [index, setIndex] = useState(15);
  const run = runs[index];
  const label = chartConfig[run.status as keyof typeof chartConfig].label;

  return (
    <div className="bg-background grid w-full max-w-lg gap-4 rounded-lg border p-4 text-xs">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-foreground text-sm font-medium">Nightly backups</span>
        <span className="text-muted-foreground">27 of 30 on time</span>
      </div>
      <Tracker
        data={runs}
        config={chartConfig}
        statusKey="status"
        labelKey="night"
        valueKey="minutes"
        valueFormatter={(value) => `${value} min`}
        detailFormatter={(datum) => datum.note}
        onBlockClick={(block) => setIndex(block.index)} // [!code highlight]
        showLegend
      />
      <p className="text-muted-foreground border-t pt-3" aria-live="polite">
        <span className="text-foreground font-medium">
          {run.night}: {label}.
        </span>{" "}
        {run.note}
      </p>
    </div>
  );
}
