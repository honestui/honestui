"use client";

import { useState } from "react";

import { NumberTicker } from "@/registry/default/animated/number-ticker";

const plans = [
  { name: "Team", monthly: 24, yearly: 19 },
  { name: "Business", monthly: 120, yearly: 96 },
];

export default function NumberTickerPricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={yearly}
          onChange={(event) => setYearly(event.target.checked)}
          className="size-4 accent-foreground"
        />
        Pay yearly and save 20%
      </label>
      <div className="grid w-full grid-cols-2 gap-4">
        {plans.map((plan) => (
          <div key={plan.name} className="rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
            <p className="text-[13px] text-muted-foreground">{plan.name}</p>
            <p className="mt-2 flex items-baseline gap-1">
              <NumberTicker
                value={yearly ? plan.yearly : plan.monthly}
                prefix="$"
                duration={0.5}
                className="text-3xl font-semibold tracking-[-0.035em] text-foreground"
              />
              <span className="text-xs text-muted-foreground">per seat</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
