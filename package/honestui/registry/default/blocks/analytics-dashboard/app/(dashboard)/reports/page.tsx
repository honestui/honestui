import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ReportList } from "@/components/dashboard/report-export";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader title="Reports" description="Download CSV files for the selected period or the full dataset." report={null} />
      <ReportList />
    </div>
  );
}
