import type { Metadata } from "next";

import { AgentObservability } from "@/components/examples/agent-observability";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Agent Observability",
  description: "A day of agent runs, what failed, and a replay of any one of them, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/agent-observability"),
  },
};

export default function AgentObservabilityPage() {
  return <AgentObservability />;
}
