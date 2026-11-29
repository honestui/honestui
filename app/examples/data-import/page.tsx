import type { Metadata } from "next";

import { DataImport } from "@/components/examples/data-import";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Data Import",
  description: "Import customers from a file: match columns, fix rows, and undo, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/data-import"),
  },
};

export default function DataImportPage() {
  return <DataImport />;
}
