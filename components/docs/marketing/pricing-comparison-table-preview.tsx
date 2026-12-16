"use client";

import {
  PricingComparisonTable,
  COMPARISON_PLANS,
} from "@/registry/default/marketing/blocks/pricing-comparison-table";
import { demo, start } from "./preview-links";

const plans = COMPARISON_PLANS.map((plan) => ({
  ...plan,
  action: { ...plan.action, href: plan.action.href === "#sales" ? demo.href : start.href },
}));

export function PricingComparisonTablePreview() {
  return <PricingComparisonTable plans={plans} />;
}
