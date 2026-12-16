"use client";

import { PricingThreePlans, RECTO_PLANS } from "@/registry/default/marketing/blocks/pricing-three-plans";
import { demo, start } from "./preview-links";

const plans = RECTO_PLANS.map((plan) => ({
  ...plan,
  action: { ...plan.action, href: plan.action.href === "#sales" ? demo.href : start.href },
}));

export function PricingThreePlansPreview(props: { id?: string; className?: string }) {
  return <PricingThreePlans plans={plans} {...props} />;
}
