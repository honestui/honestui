import type { Metadata } from "next";

import { CodingAgentSession } from "@/components/examples/coding-agent-session";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Coding Agent Session",
  description: "A coding agent session with its diff, terminal, and tests, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/coding-agent-session"),
  },
};

export default function CodingAgentSessionPage() {
  return <CodingAgentSession />;
}
