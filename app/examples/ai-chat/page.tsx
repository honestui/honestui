import type { Metadata } from "next";

import { AIChat } from "@/components/examples/ai-chat";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "AI Chat",
  description:
    "Explore a creative assistant with sample conversations, visual references, and a working prompt bar.",
  alternates: { canonical: absoluteUrl("/examples/ai-chat") },
};

export default function AIChatPage() {
  return <AIChat />;
}
