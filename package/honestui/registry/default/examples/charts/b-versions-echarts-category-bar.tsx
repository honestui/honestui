"use client";

import { CategoryBar, type ChartConfig } from "@/registry/default/charts/category-bar";

// Scenario: How much of an app's audience has updated, by platform
const platforms = [
  { name: "macOS", current: 82, previous: 13, older: 5 },
  { name: "iOS", current: 71, previous: 21, older: 8 },
  { name: "Windows", current: 58, previous: 24, older: 18 },
  { name: "Android", current: 46, previous: 33, older: 21 },
];

const chartConfig = {
  current: { label: "Version 5.2", colors: { light: ["#4338ca"], dark: ["#a5b4fc"] } },
  previous: { label: "Version 5.1", colors: { light: ["#a5b4fc"], dark: ["#4f46e5"] } },
  older: { label: "Older", colors: { light: ["#e0e7ff"], dark: ["#312e81"] } },
} satisfies ChartConfig;

const LEGEND = [
  { label: "5.2", swatch: "bg-[#4338ca] dark:bg-[#a5b4fc]" },
  { label: "5.1", swatch: "bg-[#a5b4fc] dark:bg-[#4f46e5]" },
  { label: "Older", swatch: "bg-[#e0e7ff] dark:bg-[#312e81]" },
];

export function VersionsCategoryBar() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-6 p-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">On version 5.2</span>
        <span className="text-muted-foreground flex gap-4 text-xs">
          {LEGEND.map(({ label, swatch }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span aria-hidden className={`size-2.5 rounded-[3px] ${swatch}`} />
              {label}
            </span>
          ))}
        </span>
      </div>
      <div className="grid my-auto gap-x-10 gap-y-8 sm:grid-cols-2 sm:gap-y-14">
        {platforms.map(({ name, ...versions }) => (
          <div key={name} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <span className="text-muted-foreground text-sm">{name}</span>
              <span className="text-primary text-3xl font-semibold tracking-tight tabular-nums">
                {versions.current}
                <span className="text-muted-foreground ml-0.5 text-base font-light">%</span>
              </span>
            </div>
            <CategoryBar
              data={Object.entries(versions).map(([version, share]) => ({ version, share }))}
              config={chartConfig}
              nameKey="version"
              valueKey="share"
              height={6}
              gap={3}
              valueFormatter={(value) => `${value}%`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
