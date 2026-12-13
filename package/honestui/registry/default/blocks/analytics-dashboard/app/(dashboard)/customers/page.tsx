import type { Metadata } from "next";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { CustomerFigures } from "@/components/dashboard/breakdown";
import { CustomersSection } from "@/components/dashboard/customers-section";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <DashboardHeader title="Customers" description="Review account health and recurring revenue across the directory." report="customers" showRange={false} />
      <CustomerFigures />
      <CustomersSection />
    </div>
  );
}
