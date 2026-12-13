"use client";

import { useState } from "react";

import { AnimatedTabs, AnimatedTabsList, AnimatedTabsTab } from "@/registry/default/animated/animated-tabs";

const prices = { monthly: "$24", yearly: "$19" };

export default function AnimatedTabsBilling() {
  const [period, setPeriod] = useState<"monthly" | "yearly">("yearly");

  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-5 rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-6">
      <AnimatedTabs value={period} onValueChange={(value) => setPeriod(value as "monthly" | "yearly")}>
        <AnimatedTabsList
          aria-label="Billing period"
          className="rounded-full"
          indicatorClassName="rounded-full bg-foreground ring-0 dark:bg-foreground"
        >
          <AnimatedTabsTab value="monthly" className="rounded-full data-active:text-background">
            Monthly
          </AnimatedTabsTab>
          <AnimatedTabsTab value="yearly" className="rounded-full data-active:text-background">
            Yearly
          </AnimatedTabsTab>
        </AnimatedTabsList>
      </AnimatedTabs>
      <div className="text-center" aria-live="polite">
        <p className="text-3xl font-semibold tracking-[-0.035em] text-foreground tabular-nums">
          {prices[period]}
          <span className="text-sm font-normal text-muted-foreground"> / month</span>
        </p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {period === "yearly" ? "Billed $228 once a year" : "Billed every month"}
        </p>
      </div>
    </div>
  );
}
