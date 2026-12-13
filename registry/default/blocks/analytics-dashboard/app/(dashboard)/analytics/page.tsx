import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { AcquisitionFigures } from "@/components/dashboard/breakdown";
import { AcquisitionSection } from "@/components/dashboard/acquisition-section";
import { ConversionFunnel } from "@/components/dashboard/conversion-funnel";
import { RetentionSection } from "@/components/dashboard/retention-section";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader title="Analytics" description="Follow sessions from acquisition to conversion." report="acquisition" />
      <AcquisitionFigures />
<div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
      <AcquisitionSection />
      <ConversionFunnel />
</div>
      <RetentionSection />
    </div>
  );
}
