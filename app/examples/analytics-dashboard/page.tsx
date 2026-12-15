import type { Metadata } from "next";

import { AnalyticsDashboard } from "@/components/examples/analytics-dashboard";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Analytics Dashboard",
  description: "Explore subscription revenue, churn, and transactions with Honest UI components.",
  alternates: {
    canonical: absoluteUrl("/examples/analytics-dashboard"),
  },
};

export default function AnalyticsDashboardPage() {
  return <AnalyticsDashboard />;
}
