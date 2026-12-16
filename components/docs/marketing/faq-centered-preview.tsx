"use client";

import { FaqCentered, RECTO_TOPICS } from "@/registry/default/marketing/blocks/faq-centered";
import { support } from "./preview-links";

const contactTopics: Record<string, string> = {
  Reviewers: "Using Recto",
  Versions: "Documents",
  Data: "Security and data",
  Billing: "Billing",
};

const topics = RECTO_TOPICS.map((topic) => ({
  ...topic,
  link: topic.link && {
    ...topic.link,
    href: `${support.href}?topic=${encodeURIComponent(contactTopics[topic.label])}`,
  },
}));

export function FaqCenteredPreview() {
  return <FaqCentered topics={topics} />;
}
