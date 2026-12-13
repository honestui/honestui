"use client";

import { CategoryBar, type ChartConfig } from "@/registry/default/charts/category-bar";

// Scenario: Storage on a device, as one tall bar in shades of a single color
const storage = [
  { key: "video", label: "Video", gb: 148, swatch: "bg-[#0a0a0a] dark:bg-[#ffffff]" },
  { key: "photos", label: "Photos", gb: 96, swatch: "bg-[#404040] dark:bg-[#bebebe]" },
  { key: "apps", label: "Apps", gb: 74, swatch: "bg-[#737373] dark:bg-[#8a8a8a]" },
  { key: "files", label: "Files", gb: 41, swatch: "bg-[#a3a3a3] dark:bg-[#636363]" },
  { key: "free", label: "Free", gb: 153, swatch: "bg-[#e5e5e5] dark:bg-[#2b2b2b]" },
];

const chartConfig = {
  video: { label: "Video", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
  photos: { label: "Photos", colors: { light: ["#404040"], dark: ["#bebebe"] } },
  apps: { label: "Apps", colors: { light: ["#737373"], dark: ["#8a8a8a"] } },
  files: { label: "Files", colors: { light: ["#a3a3a3"], dark: ["#636363"] } },
  free: { label: "Free", colors: { light: ["#e5e5e5"], dark: ["#2b2b2b"] } },
} satisfies ChartConfig;

const TOTAL = storage.reduce((sum, { gb }) => sum + gb, 0);
const FREE = storage[storage.length - 1].gb;

export function PlanCategoryBar() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-6 p-4">
      <div className="flex items-end justify-between gap-4">
        <span className="text-primary text-4xl leading-none font-semibold tracking-tight sm:text-5xl">
          {TOTAL - FREE}
          <span className="text-muted-foreground ml-1 text-lg font-light">GB</span>
        </span>
        <span className="text-muted-foreground text-xs">of {TOTAL} GB used</span>
      </div>
      <CategoryBar
        data={storage}
        config={chartConfig}
        nameKey="key"
        valueKey="gb"
        height={72}
        gap={3}
        valueFormatter={(value) => `${value} GB`}
        className="overflow-hidden rounded-xl"
      />
      <dl className="grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-5">
        {storage.map(({ key, label, gb, swatch }) => (
          <div key={key} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground flex items-center gap-1.5 text-xs">
              <span aria-hidden className={`size-2 rounded-[2px] ${swatch}`} />
              {label}
            </dt>
            <dd className="text-primary text-base font-semibold tracking-tight tabular-nums">{gb}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
