import type { Metadata } from "next";

import { CreativeStudio } from "@/components/examples/creative-studio";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Creative Studio",
  description: "A design studio's site, with its work as objects you can turn and open, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/creative-studio"),
  },
};

export default function CreativeStudioPage() {
  return <CreativeStudio />;
}
