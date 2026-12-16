import type { Metadata } from "next";

import { FileManager } from "@/components/examples/file-manager";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "File Manager",
  description: "Browse a studio’s files, preview images, and organize folders in grid or list view.",
  alternates: { canonical: absoluteUrl("/examples/file-manager") },
};

export default function FileManagerPage() {
  return <FileManager />;
}
