export interface HonestUiExample {
  name: string;
  description: string;
  previewHref: string;
  previewImage: string;
  previewImageDark: string;
  previewImageAlt: string;
}

/** The last part of its address, which also marks its card in the gallery. */
export function exampleId(example: HonestUiExample) {
  return example.previewHref.slice(example.previewHref.lastIndexOf("/") + 1);
}

export const HONEST_UI_EXAMPLES: HonestUiExample[] = [
  {
    name: "Software Landing Page",
    description: "Ten marketing blocks, composed into one complete page",
    previewHref: "/examples/recto",
    previewImage: "/examples/recto.png",
    previewImageDark: "/examples/recto-dark.png",
    previewImageAlt:
      "Landing page for a document approval product with a centered headline and a wide product preview",
  },
  {
    name: "Analytics Dashboard",
    description: "Store performance with linked charts, filters, and comparisons",
    previewHref: "/examples/analytics-dashboard",
    previewImage: "/examples/analytics-dashboard.png",
    previewImageDark: "/examples/analytics-dashboard-dark.png",
    previewImageAlt:
      "Analytics dashboard with four headline metrics and a revenue chart peaking at an autumn launch",
  },
  {
    name: "Coding Agent Session",
    description: "An agent fixing a bug, with its diff, terminal, and tests",
    previewHref: "/examples/coding-agent-session",
    previewImage: "/examples/coding-agent-session.png",
    previewImageDark: "/examples/coding-agent-session-dark.png",
    previewImageAlt:
      "Coding agent session with a conversation on the left and a code diff on the right",
  },
  {
    name: "Workspace Settings",
    description: "Members, roles, security, and keys, with changes reviewed first",
    previewHref: "/examples/workspace-settings",
    previewImage: "/examples/workspace-settings.png",
    previewImageDark: "/examples/workspace-settings-dark.png",
    previewImageAlt:
      "Workspace settings with a member list, their roles, and a bar of unsaved changes",
  },
  {
    name: "Data Import",
    description: "A file matched, checked row by row, imported, and undone",
    previewHref: "/examples/data-import",
    previewImage: "/examples/data-import.png",
    previewImageDark: "/examples/data-import-dark.png",
    previewImageAlt:
      "Import review with a mark for every row in the file, a table of customers, and one row open for a fix",
  },
  {
    name: "Inventory and Orders",
    description: "Orders, stock, and deliveries for a shop, all from one count",
    previewHref: "/examples/inventory-orders",
    previewImage: "/examples/inventory-orders.png",
    previewImageDark: "/examples/inventory-orders-dark.png",
    previewImageAlt:
      "An order of stoneware standing on a shelf, with two tumblers outlined because they have not arrived",
  },
  {
    name: "Project Board",
    description: "A board and a timeline for one project, with tasks that wait",
    previewHref: "/examples/project-board",
    previewImage: "/examples/project-board-preview-2x.webp",
    previewImageDark: "/examples/project-board-preview-2x-dark.webp",
    previewImageAlt:
      "A four-column project board with task covers showing gallery lighting, a floor plan, an invitation, a poster, and paint samples",
  },
  {
    name: "Voice Assistant",
    description: "A spoken assistant that lights up your day as it talks",
    previewHref: "/examples/voice-assistant",
    previewImage: "/examples/voice-assistant.png",
    previewImageDark: "/examples/voice-assistant-dark.png",
    previewImageAlt:
      "A glowing orb speaking a sentence about the day, with the event it is naming lit up in a schedule beside it",
  },
  {
    name: "Agent Observability",
    description: "A day of agent runs, with a replay of any one of them",
    previewHref: "/examples/agent-observability",
    previewImage: "/examples/agent-observability.png",
    previewImageDark: "/examples/agent-observability-dark.png",
    previewImageAlt:
      "Every run of a refund agent plotted across a day, with a band of failures starting at the line where a new version went live",
  },
  {
    name: "Creative Studio",
    description: "A design studio's site, with work you can turn and open",
    previewHref: "/examples/creative-studio",
    previewImage: "/examples/creative-studio.png",
    previewImageDark: "/examples/creative-studio-dark.png",
    previewImageAlt:
      "A studio home page with a large headline over a bar of soap, a tea tin, and a novel standing on one floor",
  },
  {
    name: "Signup and Onboarding",
    description: "A signup that builds your booking page as you answer",
    previewHref: "/examples/signup-onboarding",
    previewImage: "/examples/signup-onboarding-preview-fullbleed.webp",
    previewImageDark: "/examples/signup-onboarding-preview-fullbleed-dark.webp",
    previewImageAlt:
      "Six business types with photo covers next to a live preview of a ceramics studio’s booking page",
  },
];
