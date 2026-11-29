import type { Metadata } from "next";

import { AnalyticsDashboard } from "@/components/examples/analytics-dashboard";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Analytics Dashboard",
  description: "A store analytics dashboard built with Honest UI charts and product components.",
  alternates: {
    canonical: absoluteUrl("/examples/analytics-dashboard"),
  },
};

export default function AnalyticsDashboardPage() {
  return <AnalyticsDashboard />;
}
