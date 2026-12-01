"use client";

import { CategoryBar, type ChartConfig } from "@/registry/default/charts/category-bar";

// Scenario: Where one month's income went
const spending = [
  { key: "home", label: "Home", amount: 1840, dot: "from-[#7c3aed] to-[#a855f7]" },
  { key: "savings", label: "Savings", amount: 900, dot: "from-[#4f46e5] to-[#6366f1]" },
  { key: "food", label: "Food", amount: 720, dot: "from-[#0284c7] to-[#38bdf8]" },
  { key: "fun", label: "Fun", amount: 430, dot: "from-[#059669] to-[#34d399]" },
  { key: "travel", label: "Travel", amount: 310, dot: "from-[#65a30d] to-[#a3e635]" },
];

const chartConfig = {
  home: { label: "Home", colors: { light: ["#7c3aed", "#a855f7"], dark: ["#7c3aed", "#a855f7"] } },
  savings: { label: "Savings", colors: { light: ["#4f46e5", "#6366f1"], dark: ["#4f46e5", "#6366f1"] } },
  food: { label: "Food", colors: { light: ["#0284c7", "#38bdf8"], dark: ["#0284c7", "#38bdf8"] } },
  fun: { label: "Fun", colors: { light: ["#059669", "#34d399"], dark: ["#059669", "#34d399"] } },
  travel: { label: "Travel", colors: { light: ["#65a30d", "#a3e635"], dark: ["#65a30d", "#a3e635"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const TOTAL = spending.reduce((sum, { amount }) => sum + amount, 0);

export function PaycheckCategoryBar() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8 p-4">
      <div className="flex flex-col items-center gap-1">
        <span className="text-muted-foreground text-xs">October</span>
        <span className="text-primary text-4xl font-semibold tracking-tight tabular-nums">{usd(TOTAL)}</span>
      </div>
      <CategoryBar
        data={spending}
        config={chartConfig}
        nameKey="key"
        valueKey="amount"
        height={14}
        gap={4}
        valueFormatter={usd}
        className="w-full [&_li]:rounded-full"
      />
      <ul className="flex w-full flex-col">
        {spending.map(({ key, label, amount, dot }) => (
          <li key={key} className="flex items-center gap-3 py-1.5 text-sm">
            <span aria-hidden className={`size-3 rounded-full bg-linear-to-br ${dot}`} />
            <span className="text-muted-foreground">{label}</span>
            <span aria-hidden className="border-border mx-1 flex-1 border-b border-dotted" />
            <span className="text-primary font-medium tabular-nums">{usd(amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
