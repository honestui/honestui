import type { Metadata } from "next";

import { WorkspaceSettings } from "@/components/examples/workspace-settings";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Workspace Settings",
  description: "Workspace settings for members, roles, security, API keys, and activity, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/workspace-settings"),
  },
};

export default function WorkspaceSettingsPage() {
  return <WorkspaceSettings />;
}
