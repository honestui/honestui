import type { Metadata } from "next";

import { InventoryOrders } from "@/components/examples/inventory-orders";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Inventory and Orders",
  description: "Orders, stock, and deliveries for a small shop in one linked view, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/inventory-orders"),
  },
};

export default function InventoryOrdersPage() {
  return <InventoryOrders />;
}
