import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { RevenueFigures } from "@/components/dashboard/breakdown";
import { RevenueSection } from "@/components/dashboard/revenue-section";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { QuickInsight } from "@/components/dashboard/quick-insight";

export const metadata: Metadata = { title: "Revenue" };

export default function RevenuePage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader title="Revenue" description="Track recurring revenue and the movements behind it."  />
      <RevenueFigures />
      <RevenueSection />
<div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
      <RecentActivity />
      <QuickInsight />
</div>
    </div>
  );
}
