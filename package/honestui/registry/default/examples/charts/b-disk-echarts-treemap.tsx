"use client";

import { Treemap, type ChartConfig, type TreemapNode } from "@/registry/default/charts/treemap";

// Scenario: What fills a laptop's disk, with the space that can be cleared in color
const data: TreemapNode[] = [
  { name: "video", value: 61.8 },
  { name: "modules", value: 48.2 },
  { name: "apps", value: 41.9 },
  { name: "photos", value: 37.5 },
  { name: "simulators", value: 33.7 },
  { name: "build", value: 22.6 },
  { name: "caches", value: 18.3 },
  { name: "audio", value: 14.1 },
];

const keep = (light: string, dark: string) => ({ light: [light], dark: [dark] });
const clear = { light: ["#E43861"], dark: ["#E43861"] };

const chartConfig = {
  video: { label: "video", colors: keep("#18181b", "#e4e4e7") },
  modules: { label: "node_modules", colors: clear },
  apps: { label: "apps", colors: keep("#3f3f46", "#d4d4d8") },
  photos: { label: "photos", colors: keep("#52525b", "#a1a1aa") },
  simulators: { label: "simulators", colors: clear },
  build: { label: "build", colors: clear },
  caches: { label: "caches", colors: clear },
  audio: { label: "audio", colors: keep("#71717a", "#71717a") },
} satisfies ChartConfig;

const CLEARABLE = new Set(["modules", "simulators", "build", "caches"]);
const sum = (rows: TreemapNode[]) => Math.round(rows.reduce((total, { value }) => total + (value ?? 0), 0));
const gb = (value: number) => `${value} GB`;

export function DiskTreemap() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {sum(data)}
          <span className="text-muted-foreground ml-1 text-base font-light">GB</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm font-medium text-rose-700 dark:text-rose-400">
          <span aria-hidden className="size-2.5 rounded-[3px] bg-[#E43861]" />
          {sum(data.filter(({ name }) => CLEARABLE.has(name)))} GB can be cleared
        </span>
      </div>
      <Treemap data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <Treemap.Tooltip valueFormatter={gb} />
        <Treemap.Tiles radius={3} gap={2} showValues={false} />
      </Treemap>
    </div>
  );
}
