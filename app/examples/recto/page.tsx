import type { Metadata } from "next";

import { RectoLandingPage } from "@/components/examples/recto";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Software Landing Page",
  description:
    "A complete software landing page built from ten installable Honest UI Marketing blocks.",
  alternates: {
    canonical: absoluteUrl("/examples/recto"),
  },
};

export default function RectoPage() {
  return <RectoLandingPage />;
}
