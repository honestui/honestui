export interface HonestUiExample {
  name: string;
  description: string;
  previewHref: string;
  previewImageAlt: string;
}

// The live iframe and its screenshot must always use the same layout and scale.
export const EXAMPLE_VIEWPORTS = {
  desktop: { width: 1360, height: 850 },
  phone: { width: 390, height: 490 },
} as const;

export const SHOWCASE_PHONE = "(max-width: 767px)";

/** The last part of its address, which also marks its card in the gallery. */
export function exampleId(example: HonestUiExample) {
  return example.previewHref.slice(example.previewHref.lastIndexOf("/") + 1);
}

/** The gallery and the homepage use the same pre-encoded captures of each running app. */
export function exampleScreenshot(id: string, theme: "light" | "dark", size: "1x" | "2x" | "phone") {
  const suffix = size === "2x" ? "" : `-${size}`;
  return `/landing/${id}${suffix}${theme === "dark" ? "-dark" : ""}.webp`;
}

export const HONEST_UI_EXAMPLES: HonestUiExample[] = [
  {
    name: "Software Landing Page",
    description: "An interactive document review workflow built with ten marketing blocks",
    previewHref: "/examples/recto",
    previewImageAlt:
      "Recto landing page with controls for drafting, reviewing, and signing off on documents",
  },
  {
    name: "Analytics Dashboard",
    description: "Subscription revenue, MRR movements, and transactions",
    previewHref: "/examples/analytics-dashboard",
    previewImageAlt:
      "Relay analytics with a November date range, recurring revenue, and subscription metrics",
  },
  {
    name: "AI Chat",
    description: "Explore art directions, compare moodboards, and copy a color palette",
    previewHref: "/examples/ai-chat",
    previewImageAlt:
      "Mira chat with three visual references for Casa da Vila, five color swatches, and a prompt bar",
  },
  {
    name: "Calendar",
    description: "Plan a week, move meetings, and set aside time for focused work",
    previewHref: "/examples/calendar",
    previewImageAlt:
      "Calendar for the week of December 14 with color-coded studio sessions, meetings, and personal events",
  },
  {
    name: "Mail",
    description: "Read a thread, compare attachments, and draft a reply",
    previewHref: "/examples/mail",
    previewImageAlt:
      "Inbox with a conversation about two cover photographs for the winter issue",
  },
  {
    name: "File Manager",
    description: "Organize a studio’s files, preview images, and sample colors",
    previewHref: "/examples/file-manager",
    previewImageAlt:
      "Shelf file browser with three pinned folders and a grid of photographs and artwork",
  },
];
