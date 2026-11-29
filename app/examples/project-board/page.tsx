import type { Metadata } from "next";

import { ProjectBoard } from "@/components/examples/project-board";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Project Board",
  description: "A project as a board and a timeline, with tasks that know what they wait for, built with Honest UI.",
  alternates: {
    canonical: absoluteUrl("/examples/project-board"),
  },
};

export default function ProjectBoardPage() {
  return <ProjectBoard />;
}
