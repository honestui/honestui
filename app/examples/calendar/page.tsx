import type { Metadata } from "next";

import { CalendarApp } from "@/components/examples/calendar";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Calendar",
  description: "Plan a week, move meetings, and coordinate personal and team calendars.",
  alternates: { canonical: absoluteUrl("/examples/calendar") },
};

export default function CalendarAppPage() {
  return <CalendarApp />;
}
