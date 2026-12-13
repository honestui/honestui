"use client";

import {
  AnimatedTabs,
  AnimatedTabsList,
  AnimatedTabsPanel,
  AnimatedTabsTab,
} from "@/registry/default/animated/animated-tabs";

const periods = [
  { label: "Week", range: "Dec 7 – 13", change: "+12.4%", values: [418, 556, 504, 702, 648, 788, 912] },
  { label: "Month", range: "November", change: "+7.2%", values: [1230, 1520, 1448, 1592, 1725, 1415, 1640, 1780, 1865, 2070] },
  { label: "Year", range: "Jan – Dec", change: "+21.5%", values: [9520, 10821, 12039, 11220, 10409, 12440, 13070, 14280, 16200, 14090, 16285, 18060] },
];

export default function AnimatedTabsDemo() {
  return (
    <AnimatedTabs
      defaultValue="Week"
      className="w-full max-w-sm gap-4 rounded-[var(--hui-radius-4)] border border-border bg-card p-4 shadow-[var(--hui-shadow-feather)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-medium">Visitors</span>
        <AnimatedTabsList aria-label="Reporting period">
          {periods.map(({ label }) => (
            <AnimatedTabsTab key={label} value={label}>{label}</AnimatedTabsTab>
          ))}
        </AnimatedTabsList>
      </div>
      {periods.map(({ label, range, change, values }) => (
        <AnimatedTabsPanel key={label} value={label}>
          <div className="flex items-baseline gap-2 tabular-nums">
            <strong className="text-3xl font-medium tracking-tight">{values.reduce((sum, n) => sum + n, 0).toLocaleString("en-US")}</strong>
            <span className="text-xs font-medium text-[var(--hui-color-foreground-success-primary)]">
              {change}<span className="sr-only"> from the previous {label.toLowerCase()}</span>
            </span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">{range}</div>
          <div aria-hidden="true" className="mt-5 flex h-24 items-end gap-1.5 border-b border-border">
            {values.map((value, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-[4px] bg-[var(--hui-color-foreground-accent-primary)] opacity-45 last:opacity-100"
                style={{ height: (value / Math.max(...values)) * 100 + "%" }}
              />
            ))}
          </div>
        </AnimatedTabsPanel>
      ))}
    </AnimatedTabs>
  );
}
