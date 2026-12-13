import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Preferences } from "@/components/dashboard/preferences";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader title="Settings" description="Personalize this dashboard on your device." report={null} showRange={false} />
      <Preferences />
    </div>
  );
}
