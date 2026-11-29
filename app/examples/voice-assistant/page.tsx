import type { Metadata } from "next";

import { VoiceAssistant } from "@/components/examples/voice-assistant";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Voice Assistant",
  description: "A voice assistant that runs your day, and shows what it is talking about as it talks, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/voice-assistant"),
  },
};

export default function VoiceAssistantPage() {
  return <VoiceAssistant />;
}
