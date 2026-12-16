import type { Metadata } from "next";

import { MailApp } from "@/components/examples/mail";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mail",
  description: "Read a conversation, preview attachments, and draft a reply in an interactive inbox.",
  alternates: { canonical: absoluteUrl("/examples/mail") },
};

export default function MailAppPage() {
  return <MailApp />;
}
